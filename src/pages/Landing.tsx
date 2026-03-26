import { BookOpen, GraduationCap, Users } from 'lucide-react';

export default function Landing({ setRole }: { setRole: (role: 'admin' | 'student') => void }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center">
          <div className="bg-indigo-600 p-3 rounded-xl">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          MockPrep AI
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Get started by choosing your role
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 space-y-4">
          <button
            onClick={() => setRole('student')}
            className="w-full flex items-center justify-center px-4 py-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <GraduationCap className="w-6 h-6 mr-3" />
            I am a Student
          </button>
          
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR</span>
            </div>
          </div>

          <button
            onClick={() => setRole('admin')}
            className="w-full flex items-center justify-center px-4 py-4 border border-gray-300 rounded-md shadow-sm text-lg font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Users className="w-6 h-6 mr-3 text-indigo-600" />
            I am a Teacher
          </button>
        </div>
      </div>
    </div>
  );
}
