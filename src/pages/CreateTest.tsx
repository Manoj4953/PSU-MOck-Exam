import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, Plus, Trash2, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { store, Test, Question } from '../store';

export default function CreateTest() {
  const navigate = useNavigate();
  const { testId } = useParams<{ testId: string }>();
  
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(30);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (testId) {
      const test = store.getTests().find(t => t.id === testId);
      if (test) {
        setTitle(test.title);
        setDuration(test.duration);
        setQuestions(test.questions);
      }
    }
  }, [testId]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file.');
      return;
    }

    setIsExtracting(true);
    setError('');

    try {
      const base64Data = await fileToBase64(file);
      
      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("Gemini API key is missing. Please set it in your environment variables.");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: file.type,
              }
            },
            {
              text: "Extract all multiple choice questions from this PDF. Return a JSON array of objects with the following structure: { question: string, options: { A: string, B: string, C: string, D: string }, correctAnswer: string (A, B, C, or D) }. If the correct answer is not explicitly stated, try to infer it or leave it as 'A' and the admin will fix it. Only return the JSON array."
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
        }
      });

      const extractedText = response.text || '[]';
      const parsedQuestions = JSON.parse(extractedText);
      
      const formattedQuestions: Question[] = parsedQuestions.map((q: any) => ({
        id: crypto.randomUUID(),
        text: q.question || '',
        options: {
          A: q.options?.A || '',
          B: q.options?.B || '',
          C: q.options?.C || '',
          D: q.options?.D || '',
        },
        correctAnswer: ['A', 'B', 'C', 'D'].includes(q.correctAnswer) ? q.correctAnswer : 'A'
      }));

      setQuestions(prev => [...prev, ...formattedQuestions]);
      if (!title) setTitle(file.name.replace('.pdf', ''));
    } catch (err: any) {
      console.error("Extraction error:", err);
      setError(err.message || 'Failed to extract questions from PDF. Please try again or add manually.');
    } finally {
      setIsExtracting(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleQuestionChange = (index: number, field: string, value: string) => {
    const newQuestions = [...questions];
    if (field.startsWith('options.')) {
      const optionKey = field.split('.')[1] as 'A' | 'B' | 'C' | 'D';
      newQuestions[index].options[optionKey] = value;
    } else {
      (newQuestions[index] as any)[field] = value;
    }
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([...questions, { id: crypto.randomUUID(), text: '', options: { A: '', B: '', C: '', D: '' }, correctAnswer: 'A' }]);
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const saveTest = () => {
    if (!title.trim()) {
      setError('Test title is required');
      return;
    }
    if (questions.length === 0) {
      setError('Add at least one question');
      return;
    }

    setIsSaving(true);
    
    try {
      const test: Test = {
        id: testId || crypto.randomUUID(),
        title,
        duration,
        isPublished: testId ? (store.getTests().find(t => t.id === testId)?.isPublished || false) : false,
        questionCount: questions.length,
        questions,
        createdAt: testId ? (store.getTests().find(t => t.id === testId)?.createdAt || Date.now()) : Date.now()
      };

      store.saveTest(test);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Failed to save test.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <button onClick={() => navigate('/admin')} className="text-gray-500 hover:text-gray-700 mr-4">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 truncate max-w-[150px] sm:max-w-xs">{testId ? 'Edit Test' : 'Create New Test'}</h1>
            </div>
            <button
              onClick={saveTest}
              disabled={isSaving}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-1 sm:mr-2" />}
              <span className="hidden sm:inline">Save Test</span>
              <span className="sm:hidden">Save</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Test Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="e.g., Biology Midterm Mock"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Duration (minutes)</label>
              <input
                type="number"
                min="1"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 30)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Generate Questions from PDF
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md relative">
              <div className="space-y-1 text-center">
                {isExtracting ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-3" />
                    <p className="text-sm text-gray-600">Extracting questions using AI...</p>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600 justify-center">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                        <span>Upload a file</span>
                        <input type="file" className="sr-only" accept=".pdf" onChange={handleFileUpload} />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PDF up to 10MB</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Questions ({questions.length})</h2>
            <button
              onClick={addQuestion}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Manual
            </button>
          </div>

          {questions.map((q, index) => (
            <div key={q.id} className="bg-white shadow-sm rounded-lg p-4 sm:p-6 relative border border-gray-100">
              <button
                onClick={() => removeQuestion(q.id)}
                className="absolute top-4 right-4 text-gray-400 hover:text-red-500 p-2"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              
              <div className="mb-4 pr-8">
                <label className="block text-sm font-medium text-gray-700 mb-1">Question {index + 1}</label>
                <textarea
                  value={q.text}
                  onChange={(e) => handleQuestionChange(index, 'text', e.target.value)}
                  rows={2}
                  className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>

              <div className="space-y-3">
                {['A', 'B', 'C', 'D'].map((opt) => (
                  <div key={opt} className="flex items-center">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctAnswer === opt}
                      onChange={() => handleQuestionChange(index, 'correctAnswer', opt)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 mr-3"
                    />
                    <span className="text-sm font-medium text-gray-700 w-6">{opt}.</span>
                    <input
                      type="text"
                      value={q.options[opt as keyof typeof q.options]}
                      onChange={(e) => handleQuestionChange(index, `options.${opt}`, e.target.value)}
                      className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
