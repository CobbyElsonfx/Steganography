import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function QuizReview({ attemptId, onClose }) {
  const { session } = useAuth();
  const token = session?.access_token;
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [reviewData, setReviewData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (attemptId) {
      fetchReviewData();
    }
  }, [attemptId]);

  const fetchReviewData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quiz-attempts/${attemptId}/review`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setReviewData(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to load review data');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const generateExplanations = async () => {
    try {
      setGenerating(true);
      setError(null);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quiz-attempts/${attemptId}/explanations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Refresh the review data to show new explanations
        await fetchReviewData();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to generate explanations');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setGenerating(false);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-gray-900 dark:bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 dark:border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-400 dark:text-gray-600">Loading quiz review...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-gray-900 dark:bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-red-400 dark:text-red-500 text-6xl mb-4">⚠️</div>
            <h3 className="text-lg font-semibold text-gray-100 dark:text-gray-900 mb-2">Error</h3>
            <p className="text-gray-400 dark:text-gray-600 mb-4">{error}</p>
            <div className="space-x-3">
              <button
                onClick={fetchReviewData}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Retry
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!reviewData) {
    return null;
  }

  const { quizTitle, attemptScore, attemptCorrectAnswers, attemptTotalQuestions, passingScore, reviewQuestions } = reviewData;
  const hasExplanations = reviewQuestions && reviewQuestions.some(q => q.explanation && q.explanation !== 'No explanation available.');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 dark:bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{quizTitle}</h2>
              <p className="text-gray-600">Quiz Review</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Quiz Summary */}
        <div className="p-6 border-b border-gray-700 dark:border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`text-3xl font-bold ${attemptScore >= passingScore ? 'text-green-600' : 'text-red-600'}`}>
                {attemptScore}%
              </div>
              <div className="text-sm text-gray-600">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {attemptCorrectAnswers}/{attemptTotalQuestions}
              </div>
              <div className="text-sm text-gray-600">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {attemptScore >= passingScore ? 'Passed' : 'Failed'}
              </div>
              <div className="text-sm text-gray-600">Result</div>
            </div>
          </div>
        </div>

        {/* Explanations Section */}
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-100 dark:text-gray-900">Question Review</h3>
            {!hasExplanations && (
              <button
                onClick={generateExplanations}
                disabled={generating}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
                    Generating...
                  </>
                ) : (
                  'Generate Explanations'
                )}
              </button>
            )}
          </div>

          {!hasExplanations ? (
            <div className="text-center py-12">
              <div className="text-gray-500 dark:text-gray-400 text-6xl mb-4">📚</div>
              <h4 className="text-lg font-medium text-gray-100 dark:text-gray-900 mb-2">No explanations available</h4>
              <p className="text-gray-400 dark:text-gray-600 mb-4">
                Click "Generate Explanations" to get AI-powered explanations for each question.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviewQuestions.map((question, index) => (
                <div key={question.id} className="border border-gray-700 dark:border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-lg font-medium text-gray-100 dark:text-gray-900">
                      Question {index + 1}
                    </h4>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      question.is_correct 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {question.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-800 font-medium">{question.question_text}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h5 className="font-medium text-gray-300 dark:text-gray-700 mb-2">Your Answer:</h5>
                      <div className={`p-3 rounded-lg border-2 ${
                        question.is_correct 
                          ? 'border-green-200 bg-green-50' 
                          : 'border-red-200 bg-red-50'
                      }`}>
                        <p className={`font-medium ${
                          question.is_correct ? 'text-green-300 dark:text-green-800' : 'text-red-300 dark:text-red-800'
                        }`}>
                          {question.user_answer_text}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">Correct Answer:</h5>
                      <div className="p-3 rounded-lg border-2 border-green-200 bg-green-50">
                        <p className="font-medium text-green-800">
                          {question.correct_answer_text}
                        </p>
                      </div>
                    </div>
                  </div>

                  {question.explanation && question.explanation !== 'No explanation available.' && (
                    <div className="bg-blue-900 dark:bg-blue-50 border border-blue-700 dark:border-blue-200 rounded-lg p-4">
                      <h5 className="font-medium text-blue-900 mb-2">Explanation:</h5>
                      <p className="text-blue-800">{question.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
