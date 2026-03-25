import React, { useEffect, useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Link, useNavigate } from 'react-router-dom';
import { PlayCircle, Clock, CheckCircle, LogOut, RotateCcw } from 'lucide-react';

interface Test {
  id: string;
  title: string;
  duration: number;
  questionCount: number;
}

interface Attempt {
  id: string;
  testId: string;
  score: number;
  totalQuestions: number;
  submittedAt: any;
}

export default function StudentDashboard() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReattempting, setIsReattempting] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const qTests = query(collection(db, 'tests'), where('isPublished', '==', true));
    const unsubTests = onSnapshot(qTests, (snapshot) => {
      setTests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Test)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'tests'));

    const qAttempts = query(collection(db, 'attempts'), where('userId', '==', user.uid));
    const unsubAttempts = onSnapshot(qAttempts, (snapshot) => {
      setAttempts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attempt)));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'attempts'));

    return () => {
      unsubTests();
      unsubAttempts();
    };
  }, [user]);

  const getAttemptForTest = (testId: string) => {
    return attempts.find(a => a.testId === testId);
  };

  const handleReattempt = async (attemptId: string, testId: string) => {
    setIsReattempting(testId);
    try {
      await deleteDoc(doc(db, 'attempts', attemptId));
      navigate(`/attempt/${testId}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `attempts/${attemptId}`);
      setIsReattempting(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-indigo-600">MockPrep AI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Student: {profile?.name}</span>
              <button onClick={logout} className="text-gray-500 hover:text-gray-700">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Available Practice Tests</h2>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading tests...</div>
        ) : tests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests available</h3>
            <p className="text-gray-500">Check back later for new practice exams.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => {
              const attempt = getAttemptForTest(test.id);
              
              return (
                <div key={test.id} className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-100 flex flex-col">
                  <div className="p-6 flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{test.title}</h3>
                    <div className="flex items-center text-sm text-gray-500 mb-4 space-x-4">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {test.duration} mins
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        {test.questionCount} Qs
                      </div>
                    </div>
                    
                    {attempt && (
                      <div className="mt-4 bg-green-50 border border-green-100 rounded-md p-3">
                        <p className="text-sm text-green-800 font-medium">
                          Previous Score: {attempt.score} / {attempt.totalQuestions}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                    {attempt ? (
                      <div className="flex space-x-3">
                        <Link
                          to={`/result/${attempt.id}`}
                          className="flex-1 flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                        >
                          View Results
                        </Link>
                        <button
                          onClick={() => handleReattempt(attempt.id, test.id)}
                          disabled={isReattempting === test.id}
                          className="flex-1 flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          {isReattempting === test.id ? 'Loading...' : 'Reattempt'}
                        </button>
                      </div>
                    ) : (
                      <Link
                        to={`/attempt/${test.id}`}
                        className="w-full flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                      >
                        <PlayCircle className="w-5 h-5 mr-2" />
                        Start Test
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
