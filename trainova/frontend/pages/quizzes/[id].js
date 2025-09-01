import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
// Layout is handled by _app.js
import Head from 'next/head';
import Link from 'next/link';

export default function QuizTaking() {
  const router = useRouter();
  const { id } = router.query;
  const { user, token } = useAuth();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (id) {
      if (user && token) {
      fetchQuiz();
      } else {
        // Redirect to login if not authenticated
        router.push(`/login?redirect=/quizzes/${id}&message=Please log in to take this quiz`);
      }
    }
  }, [id, user, token]);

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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setQuiz(data.quiz);
        setQuestions(data.quiz.questions || []);
        setTimeLeft(data.quiz.time_limit ? data.quiz.time_limit * 60 : null); // Convert minutes to seconds
        
        // Initialize answers object
        const initialAnswers = {};
        (data.quiz.questions || []).forEach(q => {
          initialAnswers[q.id] = '';
        });
        setAnswers(initialAnswers);
      } else if (response.status === 403) {
        // Handle retake restriction
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.error || 'You cannot retake this quiz.');
        router.push('/quizzes');
      } else {
        router.push('/quizzes');
      }
    } catch (error) {
      console.error('Error fetching quiz:', error);
      router.push('/quizzes');
    } finally {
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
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
        setResult(data);
        setQuizCompleted(true);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Quiz submission failed:', response.status, errorData);
        alert(`Failed to submit quiz: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Alias for handleSubmitQuiz (in case button calls handleSubmit)
  const handleSubmit = handleSubmitQuiz;

  const formatTime = (seconds) => {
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
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );
  }

  if (!quiz) {
    return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Quiz Not Found</h1>
            <Link href="/quizzes" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Back to Quizzes
            </Link>
          </div>
        </div>
    );
  }

  if (quizCompleted && result) {
    return (
      <>
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Quiz Completed!</h1>
                <p className="text-xl text-gray-600">Great job completing "{quiz.title}"</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-blue-50 rounded-lg p-6">
                  <div className="text-3xl font-bold text-blue-600 mb-2">{result.score}%</div>
                  <div className="text-blue-800 font-medium">Percentage</div>
                </div>
                <div className="bg-indigo-50 rounded-lg p-6">
                  <div className="text-3xl font-bold text-indigo-600 mb-2">{result.correct_answers}/{result.total_questions}</div>
                  <div className="text-indigo-800 font-medium">Score</div>
                </div>
                <div className="bg-green-50 rounded-lg p-6">
                  <div className="text-3xl font-bold text-green-600 mb-2">{result.correct_answers}</div>
                  <div className="text-green-800 font-medium">Correct</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-6">
                  <div className="text-3xl font-bold text-purple-600 mb-2">{result.total_questions}</div>
                  <div className="text-purple-800 font-medium">Total</div>
                </div>
              </div>

              <div className="space-y-4">
                <Link
                  href={`/quizzes/results/${id}`}
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Detailed Results
                </Link>
                <div className="mt-4">
                  <Link href="/quizzes" className="text-blue-600 hover:text-blue-700 font-medium">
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

        <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Quiz Header */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
                <div>
                <h1 className="text-2xl font-bold text-gray-900">{quiz.title}</h1>
                <p className="text-gray-600 mt-2">{quiz.description}</p>
                <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                  <span>Category: {quiz.category}</span>
                  {quiz.level && <span>Level: {quiz.level}</span>}
                  <span>Questions: {quiz.total_questions}</span>
                  <span>Passing Score: {quiz.passing_score}%</span>
                  </div>
                </div>
              {timeLeft !== null && (
                <div className="text-right">
                  <div className="text-sm text-gray-600">Time Remaining</div>
                  <div className={`text-2xl font-bold ${timeLeft < 300 ? 'text-red-600' : 'text-blue-600'}`}>
                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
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
                            ? 'bg-blue-600 text-white'
                            : getQuestionStatus(index) === 'answered'
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}
                </div>
              </div>

          {/* Current Question */}
          {questions.length > 0 && currentQ && (
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                      <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Question {currentQuestion + 1} of {questions.length}
                </h2>
                <p className="text-gray-800 text-lg leading-relaxed">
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
                                ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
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
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {answers[currentQ.id] === option.id && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                    <span className="text-gray-800">{option.text}</span>
                          </label>
                        ))}
                      </div>

                      {/* Navigation Buttons */}
              <div className="flex justify-between items-center mt-8">
                        <button
                          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                          disabled={currentQuestion === 0}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          Previous
                        </button>
                        
                <span className="text-sm text-gray-600">
                  {Object.keys(answers).length} of {questions.length} answered
                </span>

                {currentQuestion === questions.length - 1 ? (
                            <button
                    onClick={handleSubmitQuiz}
                    disabled={submitting || Object.keys(answers).length !== questions.length}
                    className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                            >
                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                            </button>
                          ) : (
                            <button
                    onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                    Next
                            </button>
                          )}
                        </div>
                      </div>
                  )}

            {/* Quiz Instructions */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Quiz Instructions</h3>
            <ul className="text-blue-800 space-y-1">
              <li>• Answer all questions to complete the quiz</li>
                <li>• You can navigate between questions using the question numbers</li>
                <li>• You can change your answers before submitting</li>
              {timeLeft !== null && <li>• The quiz will auto-submit when time runs out</li>}
                <li>• Make sure to submit when you're ready</li>
              </ul>
            </div>
          </div>
        </div>
    </>
  );
}
