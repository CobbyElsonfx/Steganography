import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';
import Head from 'next/head';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function Quizzes() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [levels, setLevels] = useState([]);

  useEffect(() => {
    fetchQuizzes();
    fetchCategoriesAndLevels();
  }, [currentPage, searchTerm, selectedCategory, selectedLevel]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 12
      });

      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedLevel) params.append('level', selectedLevel);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes?${params}`);
      if (response.ok) {
        const data = await response.json();
        setQuizzes(data.quizzes);
        setTotalPages(Math.ceil(data.total / 12));
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoriesAndLevels = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/categories-levels`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
        setLevels(data.levels);
      }
    } catch (error) {
      console.error('Error fetching categories and levels:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedLevel('');
    setCurrentPage(1);
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'jhs':
        return 'bg-blue-100 text-blue-800';
      case 'shs':
        return 'bg-purple-100 text-purple-800';
      case 'college':
        return 'bg-indigo-100 text-indigo-800';
      case 'nursing':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <Head>
        <title>Educational Quizzes - Trainova</title>
        <meta name="description" content="Test your knowledge with our interactive educational quizzes covering various subjects and levels." />
        <meta name="keywords" content="educational quizzes, online tests, Ghana education, study assessment" />
      </Head>
      
      <div className="min-h-screen bg-white dark:bg-secondary-900 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Educational Quizzes</h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Challenge yourself with interactive quizzes designed to test your knowledge and help you prepare for exams.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 rounded-lg p-6 mb-8">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <input
                      type="text"
                      placeholder="Search quizzes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 bg-white dark:bg-secondary-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-4 py-2 bg-white dark:bg-secondary-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
                    >
                      <option value="">All Subjects</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value)}
                      className="w-full px-4 py-2 bg-white dark:bg-secondary-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
                    >
                      <option value="">All Levels</option>
                      {levels.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Search
                    </button>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Quiz Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <LoadingSpinner
                  size="lg"
                  color="primary"
                  label="Loading quizzes..."
                />
              </div>
            ) : quizzes.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                  {quizzes.map((quiz) => (
                    <div key={quiz.id} className="bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 rounded-lg overflow-hidden">
                      <div className="p-6">
                        {/* Quiz Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                              {quiz.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                              {quiz.description}
                            </p>
                          </div>
                        </div>

                        {/* Quiz Meta */}
                        <div className="space-y-3 mb-6">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Subject:</span>
                            <span className="font-medium text-gray-700 dark:text-gray-200">{quiz.category}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Level:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(quiz.level)}`}>
                              {quiz.level}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Difficulty:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(quiz.difficulty)}`}>
                              {quiz.difficulty}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Questions:</span>
                            <span className="font-medium text-gray-700 dark:text-gray-200">{quiz.question_count || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Duration:</span>
                            <span className="font-medium text-gray-700 dark:text-gray-200">{formatDuration(quiz.time_limit || 0)}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Attempts:</span>
                            <span className="font-medium text-gray-700 dark:text-gray-200">{quiz.attempt_count || 0}</span>
                          </div>
                        </div>

                        {/* Quiz Actions */}
                        <div className="flex space-x-3">
                          <Link
                            href={`/quizzes/${quiz.id}`}
                            className="flex-1 bg-primary-600 text-white text-center py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium"
                          >
                            Take Quiz
                          </Link>
                          <Link
                            href={`/quizzes/${quiz.id}/results`}
                            className="px-4 py-2 border border-gray-300 dark:border-secondary-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                          >
                            Results
                          </Link>
                        </div>

                        {/* Quiz Stats */}
                        {quiz.average_score !== undefined && (
                          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-secondary-700">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-500 dark:text-gray-400">Average Score:</span>
                              <span className="font-medium text-gray-700 dark:text-gray-200">{quiz.average_score.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-secondary-700 rounded-full h-2 mt-2">
                              <div
                                className="bg-primary-600 h-2 rounded-full"
                                style={{ width: `${quiz.average_score}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center">
                    <nav className="flex items-center space-x-2">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-3 py-2 border rounded-lg ${
                              currentPage === pageNum
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No quizzes found</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {searchTerm || selectedCategory || selectedLevel 
                    ? 'Try adjusting your search criteria.'
                    : 'No quizzes have been created yet.'
                  }
                </p>
              </div>
            )}


            {/* Quiz Tips */}
            <div className="mt-12 bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 rounded-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">Quiz Taking Tips</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-200 dark:bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-primary-500 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Manage Your Time</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Read questions carefully and allocate time wisely for each question.</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-200 dark:bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-500 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Review Your Answers</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Take time to review your answers before submitting the quiz.</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-200 dark:bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-purple-500 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Learn from Results</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">Use quiz results to identify areas for improvement and study focus.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}
