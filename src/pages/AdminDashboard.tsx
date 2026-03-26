import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, EyeOff, LogOut, PlayCircle, Clock, CheckCircle } from 'lucide-react';
import { store, Test } from '../store';

export default function AdminDashboard({ setRole }: { setRole: (role: null) => void }) {
  const [tests, setTests] = useState<Test[]>([]);
  const [testToDelete, setTestToDelete] = useState<string | null>(null);

  useEffect(() => {
    setTests(store.getTests().sort((a, b) => b.createdAt - a.createdAt));
  }, []);

  const togglePublish = (testId: string) => {
    const test = tests.find(t => t.id === testId);
    if (test) {
      const updatedTest = { ...test, isPublished: !test.isPublished };
      store.saveTest(updatedTest);
      setTests(store.getTests().sort((a, b) => b.createdAt - a.createdAt));
    }
  };

  const deleteTest = (testId: string) => {
    store.deleteTest(testId);
    setTests(store.getTests().sort((a, b) => b.createdAt - a.createdAt));
    setTestToDelete(null);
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
              <span className="text-sm text-gray-600 hidden sm:block">Teacher Dashboard</span>
              <button onClick={() => setRole(null)} className="text-gray-500 hover:text-gray-700">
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

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Your Tests</h2>
          <Link
            to="/admin/create-test"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto justify-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Test
          </Link>
        </div>

        {tests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 sm:p-12 text-center">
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
                <li key={test.id} className="p-4 sm:p-6 hover:bg-gray-50">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 truncate">{test.title}</h3>
                      <div className="mt-2 flex flex-wrap items-center text-sm text-gray-500 gap-4">
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {test.duration} mins
                        </span>
                        <span className="flex items-center">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          {test.questionCount} questions
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          test.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {test.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0 border-gray-100">
                      <Link
                        to={`/attempt/${test.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                        title="Practice Test"
                      >
                        <PlayCircle className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => togglePublish(test.id)}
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
