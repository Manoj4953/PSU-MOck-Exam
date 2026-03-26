import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { store, Test, Attempt } from '../store';

export default function AttemptTest() {
  const navigate = useNavigate();
  const { testId } = useParams<{ testId: string }>();
  
  const [test, setTest] = useState<Test | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (testId) {
      const foundTest = store.getTests().find(t => t.id === testId);
      if (foundTest) {
        setTest(foundTest);
        setTimeLeft(foundTest.duration * 60);
        
        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
        }, 1000);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [testId]);

  useEffect(() => {
    if (timeLeft === 0 && !isSubmitting) {
      submitTest();
    }
  }, [timeLeft]);

  const handleAnswerChange = (questionId: string, option: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const submitTest = () => {
    if (!test || isSubmitting) return;
    setIsSubmitting(true);
    setShowSubmitModal(false);
    if (timerRef.current) clearInterval(timerRef.current);

    let score = 0;
    test.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    const attemptId = crypto.randomUUID();
    const attempt: Attempt = {
      id: attemptId,
      testId: test.id,
      score,
      totalQuestions: test.questions.length,
      answers,
      submittedAt: Date.now()
    };
    
    // If there's an existing attempt, delete it first
    const existingAttempt = store.getAttempts().find(a => a.testId === test.id);
    if (existingAttempt) {
      store.deleteAttempt(existingAttempt.id);
    }
    
    store.saveAttempt(attempt);
    navigate(`/result/${attemptId}`);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!test) return <div className="min-h-screen flex items-center justify-center">Test not found.</div>;
  if (test.questions.length === 0) return <div className="min-h-screen flex items-center justify-center">No questions found for this test.</div>;

  const currentQuestion = test.questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Exit Modal */}
      {showExitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Exit Test?</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to exit? Your progress will be lost.</p>
            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowExitModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">Cancel</button>
              <button onClick={() => navigate('/student')} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Exit</button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Submit Test?</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to submit your test? You cannot change your answers after submitting.</p>
            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowSubmitModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">Cancel</button>
              <button onClick={submitTest} disabled={isSubmitting} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50">
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center flex-1 min-w-0 pr-2 sm:pr-4">
              <button
                onClick={() => setShowExitModal(true)}
                className="flex items-center text-gray-500 hover:text-gray-700 mr-2 sm:mr-4 font-medium"
                title="Exit Test"
              >
                <ArrowLeft className="w-5 h-5 sm:mr-1" />
                <span className="hidden sm:inline">Exit</span>
              </button>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{test.title}</h1>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className={`flex items-center font-mono text-base sm:text-lg font-bold ${timeLeft !== null && timeLeft < 300 ? 'text-red-600' : 'text-gray-700'}`}>
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
              </div>
              <button
                onClick={() => setShowSubmitModal(true)}
                disabled={isSubmitting}
                className="inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSubmitting ? '...' : <span className="hidden sm:inline">Submit Test</span>}
                {!isSubmitting && <span className="sm:hidden">Submit</span>}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-8">
        <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 sm:mb-6 border-b pb-4">
            <span className="text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Question {currentQuestionIndex + 1} of {test.questions.length}
            </span>
            <span className="text-xs sm:text-sm font-medium text-indigo-600">
              {Object.keys(answers).length} Answered
            </span>
          </div>

          <div className="flex items-start mb-6">
            <p className="text-base sm:text-lg text-gray-900 font-medium pt-1">{currentQuestion.text}</p>
          </div>

          <div className="space-y-3">
            {['A', 'B', 'C', 'D'].map((opt) => (
              <label
                key={opt}
                className={`flex items-center p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                  answers[currentQuestion.id] === opt 
                    ? 'border-indigo-500 bg-indigo-50' 
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  value={opt}
                  checked={answers[currentQuestion.id] === opt}
                  onChange={() => handleAnswerChange(currentQuestion.id, opt)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                <span className="ml-3 font-medium text-gray-700 w-6">{opt}.</span>
                <span className="text-sm sm:text-base text-gray-600">{currentQuestion.options[opt as keyof typeof currentQuestion.options]}</span>
              </label>
            ))}
          </div>
        </div>
        
        <div className="flex justify-between items-center pt-6 sm:pt-8">
          <button
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="flex items-center px-4 py-2 sm:px-6 sm:py-3 border border-gray-300 rounded-md shadow-sm text-sm sm:text-base font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5 sm:mr-2" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {currentQuestionIndex === test.questions.length - 1 ? (
            <button
              onClick={() => setShowSubmitModal(true)}
              disabled={isSubmitting}
              className="px-4 py-2 sm:px-8 sm:py-3 border border-transparent rounded-md shadow-sm text-sm sm:text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Final Answers'}
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestionIndex(prev => Math.min(test.questions.length - 1, prev + 1))}
              className="flex items-center px-4 py-2 sm:px-6 sm:py-3 border border-transparent rounded-md shadow-sm text-sm sm:text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-5 h-5 sm:ml-2" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
