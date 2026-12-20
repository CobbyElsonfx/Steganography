import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
// Layout is handled by _app.js
import Head from 'next/head';
import Link from 'next/link';

export default function QuizTaking() {
  const router = useRouter();
  const { id } = router.query;
  const { user, session } = useAuth();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id && user) {
      fetchQuiz();
    } else if (id && !user) {
      // Redirect to login
      router.push(`/login?redirect=/quizzes/${id}&message=Please log in to take this quiz`);
    }
  }, [id, user, router]);

  useEffect(() => {
    if (timeLeft > 0 && !quizCompleted) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeLeft, quizCompleted]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔍 Fetching quiz:', {
        quizId: id,
        apiUrl: `${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}`,
        hasToken: !!session?.access_token,
        userId: user?.id
      });
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}`, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });

      console.log('📡 Quiz API Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Quiz data received:', data);
        setQuiz(data.quiz);
        setQuestions(data.quiz.questions || []);
        setTimeLeft(data.quiz.time_limit ? data.quiz.time_limit * 60 : null); // Convert minutes to seconds
        
        // Initialize answers object
        const initialAnswers = {};
        (data.quiz.questions || []).forEach(q => {
          initialAnswers[q.id] = '';
        });
        setAnswers(initialAnswers);
        setLoading(false);
      } else if (response.status === 403) {
        // Handle retake restriction
        const errorData = await response.json().catch(() => ({}));
        console.log('🚫 Access denied:', errorData);
        setError(errorData.error || 'You cannot retake this quiz.');
        setLoading(false);
      } else if (response.status === 404) {
        const errorData = await response.json().catch(() => ({}));
        console.log('❌ Quiz not found:', errorData);
        setError(errorData.error || 'Quiz not found. The quiz may have been deleted or is no longer available.');
        setLoading(false);
      } else if (response.status === 401) {
        console.log('🔐 Authentication failed');
        setError('Authentication failed. Please log in again.');
        setLoading(false);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.log('❌ Unexpected error:', errorData);
        setError(errorData.error || 'Failed to load quiz.');
        setLoading(false);
      }
    } catch (error) {
      console.error('💥 Error fetching quiz:', error);
      setError('Failed to load quiz. Please check your connection and try again.');
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleQuestionChange = (questionIndex) => {
    setCurrentQuestion(questionIndex);
  };

  const handleSubmitQuiz = async () => {
    if (submitting) return;

    try {
      setSubmitting(true);
      setError(null);
      
      // Validate that all questions are answered
      const unansweredQuestions = questions.filter(q => !answers[q.id]);
      if (unansweredQuestions.length > 0) {
        setError(`Please answer all questions before submitting. You have ${unansweredQuestions.length} unanswered questions.`);
        setSubmitting(false);
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          answers: Object.entries(answers).map(([questionId, answerId]) => ({
            question_id: questionId,
            answer_id: answerId
          })),
          time_taken: quiz.time_limit ? (quiz.time_limit * 60) - timeLeft : null
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Quiz submission successful:', data);
        setResult(data.result);
        setQuizCompleted(true);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Quiz submission failed:', response.status, errorData);
        setError(errorData.error || 'Failed to submit quiz. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setError('Failed to submit quiz. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Alias for handleSubmitQuiz (in case button calls handleSubmit)
  const handleSubmit = handleSubmitQuiz;

  const formatTime = (seconds) => {
    if (!seconds || seconds <= 0) return '0:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (questionIndex) => {
    const question = questions[questionIndex];
    if (answers[question.id]) {
      return 'answered';
    }
    return 'unanswered';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-secondary-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Quiz Error</h1>
          <p className="text-gray-300 mb-6">{error}</p>
          {error.includes('retakes are disabled') && (
            <div className="bg-yellow-900/50 border border-yellow-700 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-200">Quiz Retakes Disabled</h3>
                  <div className="mt-2 text-sm text-yellow-300">
                    <p>Quiz retakes have been disabled by the administrator. You can only take each quiz once.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="space-y-3">
            <Link href="/quizzes" className="block w-full bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors">
              Back to Quizzes
            </Link>
            {!error.includes('retakes are disabled') && (
              <button 
                onClick={fetchQuiz} 
                className="block w-full border border-secondary-600 text-gray-300 px-6 py-3 rounded-lg hover:bg-secondary-800 transition-colors"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Quiz Not Found</h1>
          <Link href="/quizzes" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  if (quizCompleted && result) {
    return (
      <>
        <Head>
          <title>Quiz Completed - {quiz.title} - Trainova</title>
          <meta name="description" content={`Quiz completed: ${quiz.title}`} />
        </Head>
        
        <div className="min-h-screen bg-secondary-900 py-8">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-secondary-800 rounded-lg shadow-lg p-8 text-center border border-secondary-700">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-white mb-4">Quiz Completed!</h1>
                <p className="text-xl text-gray-300">Great job completing "{quiz.title}"</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-primary-600/20 border border-primary-600/30 rounded-lg p-6">
                  <div className="text-3xl font-bold text-primary-400 mb-2">{result.score}%</div>
                  <div className="text-primary-300 font-medium">Percentage</div>
                </div>
                <div className="bg-indigo-600/20 border border-indigo-600/30 rounded-lg p-6">
                  <div className="text-3xl font-bold text-indigo-400 mb-2">{result.correctAnswers}/{result.totalQuestions}</div>
                  <div className="text-indigo-300 font-medium">Score</div>
                </div>
                <div className="bg-green-600/20 border border-green-600/30 rounded-lg p-6">
                  <div className="text-3xl font-bold text-green-400 mb-2">{result.correctAnswers}</div>
                  <div className="text-green-300 font-medium">Correct</div>
                </div>
                <div className="bg-purple-600/20 border border-purple-600/30 rounded-lg p-6">
                  <div className="text-3xl font-bold text-purple-400 mb-2">{result.totalQuestions}</div>
                  <div className="text-purple-300 font-medium">Total</div>
                </div>
              </div>

              <div className="space-y-4">
                <Link
                  href={`/quizzes/results/${id}`}
                  className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  View Detailed Results
                </Link>
                <div className="mt-4">
                  <Link href="/quizzes" className="text-primary-400 hover:text-primary-300 font-medium">
                    Take Another Quiz
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Main quiz taking interface
  const currentQ = questions[currentQuestion];

  return (
    <>
      <Head>
        <title>{quiz.title} - Trainova Quiz</title>
        <meta name="description" content={quiz.description || `Take the ${quiz.title} quiz`} />
      </Head>

      <div className="min-h-screen bg-secondary-900 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Quiz Header */}
          <div className="bg-secondary-800 rounded-lg shadow-lg p-6 mb-6 border border-secondary-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{quiz.title}</h1>
                <p className="text-gray-300 mt-2">{quiz.description}</p>
                <div className="flex items-center space-x-4 mt-3 text-sm text-gray-400">
                  <span>Category: {quiz.category}</span>
                  {quiz.level && <span>Level: {quiz.level}</span>}
                  <span>Questions: {quiz.total_questions}</span>
                  <span>Passing Score: {quiz.passing_score}%</span>
                </div>
              </div>
              {timeLeft !== null && (
                <div className="text-right">
                  <div className="text-sm text-gray-400">Time Remaining</div>
                  <div className={`text-2xl font-bold ${timeLeft < 300 ? 'text-red-400' : 'text-primary-400'}`}>
                    {formatTime(timeLeft)}
                  </div>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-secondary-700 rounded-full h-2 mb-4">
              <div 
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0}%` }}
              ></div>
            </div>

            {/* Question Navigation */}
            <div className="flex flex-wrap gap-2 mb-6">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                    index === currentQuestion
                      ? 'bg-primary-600 text-white'
                      : getQuestionStatus(index) === 'answered'
                        ? 'bg-green-600/20 text-green-400 border border-green-600/30'
                        : 'bg-secondary-700 text-gray-400 border border-secondary-600 hover:bg-secondary-600'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Current Question */}
          {questions.length > 0 && currentQ && (
            <div className="bg-secondary-800 rounded-lg shadow-lg p-6 mb-6 border border-secondary-700">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-4">
                  Question {currentQuestion + 1} of {questions.length}
                </h2>
                <p className="text-gray-300 text-lg leading-relaxed">
                  {currentQ.question_text}
                </p>
              </div>

              {/* Answer Options */}
              <div className="space-y-3">
                {currentQ.options?.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                      answers[currentQ.id] === option.id
                        ? 'border-primary-500 bg-primary-600/20'
                        : 'border-secondary-600 hover:border-secondary-500 hover:bg-secondary-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQ.id}`}
                      value={option.id}
                      checked={answers[currentQ.id] === option.id}
                      onChange={() => handleAnswerChange(currentQ.id, option.id)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                      answers[currentQ.id] === option.id
                        ? 'border-primary-500 bg-primary-500'
                        : 'border-secondary-500'
                    }`}>
                      {answers[currentQ.id] === option.id && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                    <span className="text-gray-300">{option.text}</span>
                  </label>
                ))}
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center mt-8">
                <button
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                  className="px-6 py-2 border border-secondary-600 text-gray-300 rounded-lg hover:bg-secondary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                <span className="text-sm text-gray-400">
                  {Object.keys(answers).filter(key => answers[key]).length} of {questions.length} answered
                </span>

                {currentQuestion === questions.length - 1 ? (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={submitting || Object.keys(answers).filter(key => answers[key]).length !== questions.length}
                    className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quiz Instructions */}
          <div className="bg-primary-600/20 border border-primary-600/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-primary-300 mb-3">Quiz Instructions</h3>
            <ul className="text-primary-200 space-y-1">
              <li>• Answer all questions to complete the quiz</li>
              <li>• You can navigate between questions using the question numbers</li>
              <li>• You can change your answers before submitting</li>
              {timeLeft !== null && <li>• The quiz will auto-submit when time runs out</li>}
              <li>• Make sure to submit when you're ready</li>
              <li>• All answers are validated server-side for security</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
