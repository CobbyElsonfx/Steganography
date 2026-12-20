import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../contexts/AuthContext';
import Head from 'next/head';
import Link from 'next/link';
import QuizReview from '../../../components/QuizReview';

export default function QuizResults() {
  const router = useRouter();
  const { id } = router.query;
  const { user, session } = useAuth();
  const token = session?.access_token;
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [results, setResults] = useState(null);
  const [userBestAttempt, setUserBestAttempt] = useState(null);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    if (id) {
      fetchResults();
    }
  }, [id, router.query.page, user, session]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const page = router.query.page || 1;
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}/results?page=${page}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Quiz results data received:', data);
        console.log('Leaderboard data:', data.leaderboard);
        console.log('Pagination data:', data.pagination);
        console.log('User best attempt:', data.userBestAttempt);
        
        // Validate data structure
        if (data.quiz && data.leaderboard !== undefined && data.pagination) {
          setQuiz(data.quiz);
          setResults(data);
          setUserBestAttempt(data.userBestAttempt);
          
          // Debug: Log user best attempt data
          console.log('User best attempt data:', data.userBestAttempt);
          console.log('User authenticated:', !!user);
          console.log('Token available:', !!token);
          console.log('Session available:', !!session);
          console.log('Will show review button:', !!(data.userBestAttempt && user));
        } else {
          console.error('Invalid data structure received:', data);
          router.push('/quizzes');
        }
      } else {
        console.error('Failed to fetch results, status:', response.status);
        if (response.status === 404) {
          router.push('/quizzes');
        } else {
          // Show error message for other failures
          setResults({ 
            quiz: null, 
            leaderboard: [], 
            pagination: { totalAttempts: 0 },
            error: 'Failed to load quiz results'
          });
        }
      }
    } catch (error) {
      console.error('Error fetching results:', error);
      setResults({ 
        quiz: null, 
        leaderboard: [], 
        pagination: { totalAttempts: 0 },
        error: 'Network error occurred'
      });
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
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            {results?.error || 'Results Not Found'}
          </h1>
          <p className="text-gray-600 mb-6">
            {results?.error ? 
              'There was an issue loading the quiz results. Please try again later.' :
              'The quiz you\'re looking for doesn\'t exist or has been removed.'
            }
          </p>
          <div className="space-x-4">
            <button 
              onClick={() => fetchResults()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
            <Link href="/quizzes" className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors inline-block">
              Back to Quizzes
            </Link>
          </div>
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
                        {userBestAttempt.score}%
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
                        <span className="font-medium">{userBestAttempt.completed_at ? formatDate(userBestAttempt.completed_at) : 'N/A'}</span>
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

                    <div className="pt-4 space-y-2">
                      <button
                        onClick={() => setShowReview(true)}
                        className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Review Answers
                      </button>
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
                        key={entry.id || index}
                        className={`flex items-center justify-between p-4 rounded-lg transition-all hover:shadow-md ${
                          index === 0 ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200' :
                          index === 1 ? 'bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200' :
                          index === 2 ? 'bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200' :
                          'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                            index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white shadow-lg' :
                            index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600 text-white shadow-lg' :
                            index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg' :
                            'bg-gray-300 text-gray-700'
                          }`}>
                            {index < 3 ? (
                              <span className="text-lg">
                                {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                              </span>
                            ) : (
                              index + 1
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {entry.username || 'Anonymous User'}
                              {entry.first_name && entry.last_name && (
                                <span className="text-sm text-gray-600 ml-2">
                                  ({entry.first_name} {entry.last_name})
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-600">
                              {entry.completed_at ? formatDate(entry.completed_at) : 'Not completed'}
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-xl font-bold ${
                            (entry.score || 0) >= quiz.passing_score ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {entry.score || 0}%
                          </div>
                          <div className="text-sm text-gray-600">
                            {entry.correct_answers || 0}/{entry.total_questions || quiz.total_questions} correct
                          </div>
                          <div className="text-xs text-gray-500">
                            Time: {formatTime(entry.time_taken)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="text-lg font-medium text-gray-900 mb-2">No attempts yet</div>
                    <p className="text-gray-600 mb-4">Be the first to take this quiz and see your name on the leaderboard!</p>
                    <Link
                      href={`/quizzes/${id}`}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Take Quiz Now
                    </Link>
                  </div>
                )}
                
                {/* Pagination */}
                {results.pagination && results.pagination.totalPages > 1 && (
                  <div className="mt-6 flex justify-center">
                    <div className="flex space-x-2">
                      {results.pagination.hasPrevPage && (
                        <button 
                          onClick={() => {
                            const newPage = results.pagination.currentPage - 1;
                            router.push(`/quizzes/${id}/results?page=${newPage}`);
                          }}
                          className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
                        >
                          Previous
                        </button>
                      )}
                      
                      <span className="px-3 py-1 text-sm text-gray-600">
                        Page {results.pagination.currentPage} of {results.pagination.totalPages}
                      </span>
                      
                      {results.pagination.hasNextPage && (
                        <button 
                          onClick={() => {
                            const newPage = results.pagination.currentPage + 1;
                            router.push(`/quizzes/${id}/results?page=${newPage}`);
                          }}
                          className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
                        >
                          Next
                        </button>
                      )}
                    </div>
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
            {userBestAttempt && (
              <button
                onClick={() => setShowReview(true)}
                className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                Review Your Answers
              </button>
            )}
            {!user && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  <Link href="/login" className="underline hover:no-underline">
                    Sign in
                  </Link> to see your quiz attempts and review your answers.
                </p>
              </div>
            )}
            <Link
              href={`/quizzes/${id}`}
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {userBestAttempt ? 'Retake Quiz' : 'Take Quiz'}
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

      {/* Quiz Review Modal */}
      {showReview && userBestAttempt && (
        <QuizReview
          attemptId={userBestAttempt.id}
          onClose={() => setShowReview(false)}
        />
      )}
    </>
  );
}
