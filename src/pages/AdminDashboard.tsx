import React, { useEffect, useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { collection, query, where, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit, Eye, EyeOff, LogOut, PlayCircle } from 'lucide-react';

interface Test {
  id: string;
  title: string;
  duration: number;
  isPublished: boolean;
  questionCount: number;
  createdAt: any;
}

export default function AdminDashboard() {
  const { user, profile, logout } = useAuth();
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [testToDelete, setTestToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'tests'), where('createdBy', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const testsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Test[];
      // Sort by createdAt descending
      testsData.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setTests(testsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tests');
    });

    return () => unsubscribe();
  }, [user]);

  const togglePublish = async (testId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'tests', testId), {
        isPublished: !currentStatus
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tests/${testId}`);
    }
  };

  const deleteTest = async (testId: string) => {
    try {
      await deleteDoc(doc(db, 'tests', testId));
      setTestToDelete(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tests/${testId}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-indigo-600">MockPrep AI Admin</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {profile?.name}</span>
              <button onClick={logout} className="text-gray-500 hover:text-gray-700">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {testToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-sm w-full">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Delete Test?</h3>
              <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this test? This action cannot be undone.</p>
              <div className="flex justify-end space-x-3">
                <button onClick={() => setTestToDelete(null)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">Cancel</button>
                <button onClick={() => deleteTest(testToDelete)} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Delete</button>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Your Tests</h2>
          <Link
            to="/admin/create-test"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Test
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading tests...</div>
        ) : tests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests created yet</h3>
            <p className="text-gray-500 mb-6">Upload a PDF to generate your first mock test.</p>
            <Link
              to="/admin/create-test"
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Test
            </Link>
          </div>
        ) : (
          <div className="bg-white shadow-sm rounded-lg overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {tests.map((test) => (
                <li key={test.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{test.title}</h3>
                      <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                        <span>{test.questionCount} Questions</span>
                        <span>•</span>
                        <span>{test.duration} Minutes</span>
                        <span>•</span>
                        <span className={test.isPublished ? "text-green-600 font-medium" : "text-amber-600 font-medium"}>
                          {test.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Link
                        to={`/attempt/${test.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                        title="Practice Test"
                      >
                        <PlayCircle className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => togglePublish(test.id, test.isPublished)}
                        className={`p-2 rounded-md ${test.isPublished ? 'text-amber-600 hover:bg-amber-50' : 'text-green-600 hover:bg-green-50'}`}
                        title={test.isPublished ? "Unpublish" : "Publish"}
                      >
                        {test.isPublished ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                      <Link
                        to={`/admin/edit-test/${test.id}`}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md"
                        title="Edit"
                      >
                        <Edit className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => setTestToDelete(test.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
