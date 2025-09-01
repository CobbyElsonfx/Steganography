import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../contexts/AuthContext';
import Head from 'next/head';
import Link from 'next/link';

export default function QuizResults() {
  const router = useRouter();
  const { id } = router.query;
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [results, setResults] = useState(null);
  const [userBestAttempt, setUserBestAttempt] = useState(null);

  useEffect(() => {
    if (id) {
      fetchResults();
    }
  }, [id]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}/results`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });

      if (response.ok) {
        const data = await response.json();
        setQuiz(data.quiz);
        setResults(data);
        setUserBestAttempt(data.userBestAttempt);
      } else {
        router.push('/quizzes');
      }
    } catch (error) {
      console.error('Error fetching results:', error);
      router.push('/quizzes');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!quiz || !results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Results Not Found</h1>
          <Link href="/quizzes" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{quiz.title} Results - Trainova</title>
        <meta name="description" content={`View results and leaderboard for ${quiz.title} quiz`} />
      </Head>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
                <p className="text-gray-600">{quiz.category} • {quiz.level}</p>
              </div>
              <Link
                href="/quizzes"
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Back to Quizzes
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* User's Best Performance */}
            {userBestAttempt && (
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Best Score</h2>
                  
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className={`text-4xl font-bold mb-2 ${
                        userBestAttempt.score >= quiz.passing_score ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {Math.round((userBestAttempt.correct_answers / userBestAttempt.total_questions) * 100)}%
                      </div>
                      <div className="text-gray-600">
                        {userBestAttempt.correct_answers} out of {userBestAttempt.total_questions} correct
                      </div>
                    </div>

                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time Taken:</span>
                        <span className="font-medium">{formatTime(userBestAttempt.time_taken)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Completed:</span>
                        <span className="font-medium">{formatDate(userBestAttempt.completed_at)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`font-medium ${
                          userBestAttempt.score >= quiz.passing_score ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {userBestAttempt.score >= quiz.passing_score ? 'Passed' : 'Failed'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Link
                        href={`/quizzes/${id}`}
                        className="w-full block text-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Retake Quiz
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Leaderboard */}
            <div className={userBestAttempt ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Leaderboard</h2>
                
                {results.leaderboard && results.leaderboard.length > 0 ? (
                  <div className="space-y-3">
                    {results.leaderboard.map((entry, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-4 rounded-lg ${
                          index === 0 ? 'bg-yellow-50 border border-yellow-200' :
                          index === 1 ? 'bg-gray-50 border border-gray-200' :
                          index === 2 ? 'bg-orange-50 border border-orange-200' :
                          'bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            index === 0 ? 'bg-yellow-500 text-white' :
                            index === 1 ? 'bg-gray-500 text-white' :
                            index === 2 ? 'bg-orange-500 text-white' :
                            'bg-gray-300 text-gray-700'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {entry.username || 'Anonymous'}
                            </div>
                            <div className="text-sm text-gray-600">
                              {formatDate(entry.completed_at)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-bold text-gray-900">
                            {Math.round((entry.correct_answers / entry.total_questions) * 100)}%
                          </div>
                          <div className="text-sm text-gray-600">
                            {formatTime(entry.time_taken)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-gray-500">No attempts yet</div>
                    <p className="text-sm text-gray-400 mt-2">Be the first to take this quiz!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quiz Stats */}
          <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quiz Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {results.pagination?.totalAttempts || 0}
                </div>
                <div className="text-sm text-gray-600">Total Attempts</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {quiz.passing_score}%
                </div>
                <div className="text-sm text-gray-600">Passing Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {quiz.total_questions}
                </div>
                <div className="text-sm text-gray-600">Questions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {quiz.category}
                </div>
                <div className="text-sm text-gray-600">Category</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 text-center space-x-4">
            <Link
              href={`/quizzes/${id}`}
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Take Quiz
            </Link>
            <Link
              href="/quizzes"
              className="inline-block border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Browse More Quizzes
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
