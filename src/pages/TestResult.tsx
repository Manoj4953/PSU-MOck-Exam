import React, { useEffect, useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, collection, getDocs, updateDoc, deleteDoc } from 'firebase/firestore';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, ArrowLeft, Award, Eye, RotateCcw } from 'lucide-react';

interface Question {
  id: string;
  text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
}

export default function TestResult() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { attemptId } = useParams<{ attemptId: string }>();
  
  const [test, setTest] = useState<any>(null);
  const [attempt, setAttempt] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isReattempting, setIsReattempting] = useState(false);

  useEffect(() => {
    if (attemptId) {
      loadResult();
    }
  }, [attemptId]);

  const loadResult = async () => {
    if (!attemptId || !user) return;
    try {
      const attemptDoc = await getDoc(doc(db, 'attempts', attemptId));
      if (!attemptDoc.exists()) {
        setError('Result not found');
        setLoading(false);
        return;
      }

      const attemptData = attemptDoc.data();
      setAttempt(attemptData);

      const testDoc = await getDoc(doc(db, 'tests', attemptData.testId));
      if (testDoc.exists()) {
        setTest(testDoc.data());
        
        const qSnapshot = await getDocs(collection(db, `tests/${attemptData.testId}/questions`));
        const qData = qSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Question));
        setQuestions(qData);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `attempts/${attemptId}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!attempt || !test) return;
    try {
      await updateDoc(doc(db, 'tests', attempt.testId), {
        isPublished: true
      });
      setTest({ ...test, isPublished: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tests/${attempt.testId}`);
    }
  };

  const handleReattempt = async () => {
    if (!attemptId || !attempt) return;
    setIsReattempting(true);
    try {
      await deleteDoc(doc(db, 'attempts', attemptId));
      navigate(`/attempt/${attempt.testId}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `attempts/${attemptId}`);
      setIsReattempting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading results...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  if (!test || !attempt) return null;

  const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);
  const dashboardPath = profile?.role === 'admin' ? '/admin' : '/student';

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link to={dashboardPath} className="text-gray-500 hover:text-gray-700 mr-4">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-gray-900 truncate pr-4">{test.title} - Results</h1>
            </div>
            <div className="flex items-center space-x-4">
              {profile?.role === 'admin' && !test.isPublished && (
                <button
                  onClick={handlePublish}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Publish Test
                </button>
              )}
              {profile?.role === 'admin' && test.isPublished && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  Published
                </span>
              )}
              <button
                onClick={handleReattempt}
                disabled={isReattempting}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                {isReattempting ? 'Loading...' : 'Reattempt Test'}
              </button>
              <Link
                to={dashboardPath}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        <div className="bg-white shadow-sm rounded-lg p-8 border border-gray-100 text-center">
          <Award className={`w-16 h-16 mx-auto mb-4 ${percentage >= 70 ? 'text-green-500' : percentage >= 40 ? 'text-amber-500' : 'text-red-500'}`} />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            You scored {attempt.score} out of {attempt.totalQuestions}
          </h2>
          <p className="text-lg text-gray-600 font-medium">
            {percentage}% - {percentage >= 70 ? 'Great job!' : percentage >= 40 ? 'Good effort!' : 'Keep practicing!'}
          </p>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900">Review Answers</h3>
          
          {questions.map((q, index) => {
            const studentAnswer = attempt.answers[q.id];
            const isCorrect = studentAnswer === q.correctAnswer;
            const isUnanswered = !studentAnswer;

            return (
              <div key={q.id} className={`bg-white shadow-sm rounded-lg p-6 border ${isCorrect ? 'border-green-200' : isUnanswered ? 'border-gray-200' : 'border-red-200'}`}>
                <div className="flex items-start mb-4">
                  <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4 ${isCorrect ? 'bg-green-100 text-green-700' : isUnanswered ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'}`}>
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-lg text-gray-900 font-medium pt-1">{q.text}</p>
                    {isUnanswered && <p className="text-sm text-gray-500 mt-1 italic">Not answered</p>}
                  </div>
                  <div className="ml-4">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : isUnanswered ? (
                      <div className="w-6 h-6 text-gray-300" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500" />
                    )}
                  </div>
                </div>

                <div className="ml-12 space-y-3">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const isSelected = studentAnswer === opt;
                    const isActualCorrect = q.correctAnswer === opt;
                    
                    let optionClass = 'border-gray-200 bg-white';
                    if (isActualCorrect) {
                      optionClass = 'border-green-500 bg-green-50 text-green-800';
                    } else if (isSelected && !isActualCorrect) {
                      optionClass = 'border-red-500 bg-red-50 text-red-800';
                    }

                    return (
                      <div
                        key={opt}
                        className={`flex items-center p-4 border rounded-lg ${optionClass}`}
                      >
                        <span className="ml-3 font-medium w-6">{opt}.</span>
                        <span>{q.options[opt as keyof typeof q.options]}</span>
                        
                        {isActualCorrect && <CheckCircle className="w-5 h-5 ml-auto text-green-500" />}
                        {isSelected && !isActualCorrect && <XCircle className="w-5 h-5 ml-auto text-red-500" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
