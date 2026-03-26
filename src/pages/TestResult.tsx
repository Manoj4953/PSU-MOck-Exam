import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Award } from 'lucide-react';
import { store, Test, Attempt } from '../store';

export default function TestResult() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [test, setTest] = useState<Test | null>(null);

  useEffect(() => {
    if (attemptId) {
      const foundAttempt = store.getAttempts().find(a => a.id === attemptId);
      if (foundAttempt) {
        setAttempt(foundAttempt);
        const foundTest = store.getTests().find(t => t.id === foundAttempt.testId);
        if (foundTest) setTest(foundTest);
      }
    }
  }, [attemptId]);

  if (!attempt || !test) {
    return <div className="min-h-screen flex items-center justify-center">Loading results...</div>;
  }

  const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link to="/student" className="text-gray-500 hover:text-gray-700 mr-4">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-gray-900 truncate">Test Results</h1>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="bg-white shadow-sm rounded-lg p-6 sm:p-8 mb-8 text-center border border-gray-100">
          <Award className={`w-16 h-16 mx-auto mb-4 ${percentage >= 70 ? 'text-green-500' : percentage >= 40 ? 'text-yellow-500' : 'text-red-500'}`} />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{test.title}</h2>
          <p className="text-gray-500 mb-6">Completed on {new Date(attempt.submittedAt).toLocaleDateString()}</p>
          
          <div className="flex justify-center items-center space-x-8">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Score</p>
              <p className="text-4xl font-extrabold text-indigo-600">{attempt.score}<span className="text-2xl text-gray-400">/{attempt.totalQuestions}</span></p>
            </div>
            <div className="w-px h-16 bg-gray-200"></div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Percentage</p>
              <p className={`text-4xl font-extrabold ${percentage >= 70 ? 'text-green-600' : percentage >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                {percentage}%
              </p>
            </div>
          </div>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Review</h3>
        
        <div className="space-y-6">
          {test.questions.map((q, index) => {
            const userAnswer = attempt.answers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;
            
            return (
              <div key={q.id} className={`bg-white shadow-sm rounded-lg p-6 border ${isCorrect ? 'border-green-200' : 'border-red-200'}`}>
                <div className="flex items-start mb-4">
                  <div className="flex-shrink-0 mt-1 mr-3">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500" />
                    )}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500 mb-1 block">Question {index + 1}</span>
                    <p className="text-lg text-gray-900 font-medium">{q.text}</p>
                  </div>
                </div>

                <div className="ml-9 space-y-3">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const isUserChoice = userAnswer === opt;
                    const isCorrectChoice = q.correctAnswer === opt;
                    
                    let optionClass = "border-gray-200 bg-gray-50";
                    if (isCorrectChoice) {
                      optionClass = "border-green-500 bg-green-50 text-green-800 font-medium";
                    } else if (isUserChoice && !isCorrect) {
                      optionClass = "border-red-500 bg-red-50 text-red-800";
                    }

                    return (
                      <div key={opt} className={`p-3 border rounded-lg flex items-center ${optionClass}`}>
                        <span className="font-medium w-6">{opt}.</span>
                        <span>{q.options[opt as keyof typeof q.options]}</span>
                        {isCorrectChoice && <CheckCircle className="w-5 h-5 ml-auto text-green-600" />}
                        {isUserChoice && !isCorrect && <XCircle className="w-5 h-5 ml-auto text-red-600" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-8 flex justify-center">
          <Link
            to="/student"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
