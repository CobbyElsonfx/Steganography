import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import QuizBuilder from './QuizBuilder';
import QuizImportModal from './QuizImportModal';
import LoadingOverlay from '../ui/LoadingOverlay';
import LoadingButton from '../ui/LoadingButton';
import Modal from '../ui/Modal';

export default function QuizzesManagement() {
  const { session } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalQuizzes: 0,
    hasNext: false,
    hasPrev: false
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showQuizBuilder, setShowQuizBuilder] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [quizStats, setQuizStats] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedQuizForImport, setSelectedQuizForImport] = useState(null);

  const categories = [
    { id: 'ntc', name: 'NTC' },
    { id: 'bece', name: 'BECE' },
    { id: 'wassce', name: 'WASSCE' },
    { id: 'nursing', name: 'Nursing Training' },
    { id: 'general', name: 'General' }
  ];

  const levels = [
    { id: 'beginner', name: 'Beginner' },
    { id: 'intermediate', name: 'Intermediate' },
    { id: 'advanced', name: 'Advanced' }
  ];

  useEffect(() => {
    if (session?.access_token) {
      fetchQuizzes();
    }
  }, [pagination.currentPage, searchTerm, categoryFilter, levelFilter, session?.access_token]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!session?.access_token) {
        throw new Error('No authentication token available');
      }
      
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 20,
        ...(searchTerm && { search: searchTerm }),
        ...(categoryFilter && { category: categoryFilter }),
        ...(levelFilter && { level: levelFilter })
      });

      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/quizzes?${params}`, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch quizzes');
      }

      const data = await response.json();
      
      if (data.success) {
        setQuizzes(data.quizzes || []);
        setPagination(data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalQuizzes: 0,
          hasNext: false,
          hasPrev: false
        });
      } else {
        throw new Error(data.error || 'Failed to fetch quizzes');
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (quizId, isActive) => {
    try {
      setActionLoading(quizId);
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/quizzes/${quizId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_active: isActive })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update quiz status');
      }

      const data = await response.json();
      if (data.success) {
        // Update the quiz in the local state
        setQuizzes(prevQuizzes => 
          prevQuizzes.map(quiz => 
            quiz.id === quizId ? { ...quiz, is_active: isActive } : quiz
          )
        );
      } else {
        throw new Error(data.error || 'Failed to update quiz status');
      }
    } catch (error) {
      console.error('Error updating quiz status:', error);
      alert(`Failed to update quiz status: ${error.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) return;

    try {
      setActionLoading(quizId);
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/quizzes/${quizId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete quiz');
      }

      const data = await response.json();
      if (data.success) {
        // Remove the quiz from local state
        setQuizzes(prevQuizzes => prevQuizzes.filter(quiz => quiz.id !== quizId));
        alert('Quiz deleted successfully!');
      } else {
        throw new Error(data.error || 'Failed to delete quiz');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      alert(`Failed to delete quiz: ${error.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateQuiz = () => {
    setSelectedQuiz(null);
    setShowQuizBuilder(true);
  };

  const handleEditQuiz = async (quiz) => {
    try {
      setActionLoading(quiz.id);
      
      // Fetch the complete quiz data including questions using the /full endpoint
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/quizzes/${quiz.id}/full`, {
        headers: { 
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch quiz details');
      }

      const data = await response.json();
      if (data.success) {
        setSelectedQuiz(data.quiz);
        setShowQuizBuilder(true);
      } else {
        throw new Error(data.error || 'Failed to fetch quiz details');
      }
    } catch (error) {
      console.error('Error fetching quiz for editing:', error);
      alert(`Failed to fetch quiz details: ${error.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleQuizSave = (savedQuiz) => {
    setShowQuizBuilder(false);
    setSelectedQuiz(null);
    fetchQuizzes();
  };

  const handleQuizCancel = () => {
    setShowQuizBuilder(false);
    setSelectedQuiz(null);
  };

  const handleViewStats = async (quizId) => {
    try {
      setActionLoading(quizId);
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/quizzes/${quizId}/stats`, {
        headers: { 
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch quiz statistics');
      }

      const data = await response.json();
      if (data.success) {
        setQuizStats(data.stats);
        setShowStatsModal(true);
      } else {
        throw new Error(data.error || 'Failed to fetch quiz statistics');
      }
    } catch (error) {
      console.error('Error fetching quiz stats:', error);
      alert(`Failed to fetch quiz statistics: ${error.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDuplicateQuiz = async (quiz) => {
    const newTitle = prompt(`Enter title for duplicated quiz:`, `${quiz.title} (Copy)`);
    if (!newTitle || newTitle.trim() === '') return;

    try {
      setActionLoading(quiz.id);
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/quizzes/${quiz.id}/duplicate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title: newTitle.trim() })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to duplicate quiz');
      }

      const data = await response.json();
      if (data.success) {
        alert('Quiz duplicated successfully!');
        fetchQuizzes();
      } else {
        throw new Error(data.error || 'Failed to duplicate quiz');
      }
    } catch (error) {
      console.error('Error duplicating quiz:', error);
      alert(`Failed to duplicate quiz: ${error.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleImportQuestions = (quiz) => {
    setSelectedQuizForImport(quiz);
    setShowImportModal(true);
  };

  const handleImportComplete = (result) => {
    alert(`Successfully imported ${result.imported_count} questions to "${selectedQuizForImport.title}"`);
    fetchQuizzes(); // Refresh the quizzes list
    setShowImportModal(false);
    setSelectedQuizForImport(null);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Quizzes Management</h2>
        <button
          onClick={handleCreateQuiz}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Create Quiz</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              placeholder="Search quizzes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Levels</option>
              {levels.map(level => (
                <option key={level.id} value={level.id}>{level.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('');
                setLevelFilter('');
                setPagination(prev => ({ ...prev, currentPage: 1 }));
              }}
              className="w-full px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading quizzes</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={fetchQuizzes}
                  className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quizzes Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <LoadingOverlay isVisible={loading} message="Loading quizzes...">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Questions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {quizzes.map((quiz) => (
                  <tr key={quiz.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{quiz.title}</div>
                        <div className="text-sm text-gray-500">{quiz.description}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {quiz.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {quiz.total_questions || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={quiz.is_active ? 'active' : 'inactive'}
                        onChange={(e) => handleStatusChange(quiz.id, e.target.value === 'active')}
                        disabled={actionLoading === quiz.id}
                        className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(quiz.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <LoadingButton
                          onClick={() => handleEditQuiz(quiz)}
                          loading={actionLoading === quiz.id}
                          loadingText="Loading..."
                          variant="outline"
                          size="sm"
                          className="text-blue-600 hover:text-blue-900 border-blue-300"
                        >
                          Edit
                        </LoadingButton>
                        <LoadingButton
                          onClick={() => handleImportQuestions(quiz)}
                          variant="outline"
                          size="sm"
                          className="text-purple-600 hover:text-purple-900 border-purple-300"
                        >
                          Import
                        </LoadingButton>
                        <LoadingButton
                          onClick={() => handleViewStats(quiz.id)}
                          loading={actionLoading === quiz.id}
                          loadingText="Loading..."
                          variant="outline"
                          size="sm"
                          className="text-green-600 hover:text-green-900 border-green-300"
                        >
                          Stats
                        </LoadingButton>
                        <LoadingButton
                          onClick={() => handleDuplicateQuiz(quiz)}
                          loading={actionLoading === quiz.id}
                          loadingText="Duplicating..."
                          variant="outline"
                          size="sm"
                          className="text-purple-600 hover:text-purple-900 border-purple-300"
                        >
                          Duplicate
                        </LoadingButton>
                        <LoadingButton
                          onClick={() => handleDeleteQuiz(quiz.id)}
                          loading={actionLoading === quiz.id}
                          loadingText="Deleting..."
                          variant="danger"
                          size="sm"
                        >
                          Delete
                        </LoadingButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: Math.max(1, prev.currentPage - 1) }))}
                  disabled={!pagination.hasPrev}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: Math.min(prev.totalPages, prev.currentPage + 1) }))}
                  disabled={!pagination.hasNext}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing page <span className="font-medium">{pagination.currentPage}</span> of{' '}
                    <span className="font-medium">{pagination.totalPages}</span>
                    {' '}({pagination.totalQuizzes} total quizzes)
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, currentPage: Math.max(1, prev.currentPage - 1) }))}
                      disabled={!pagination.hasPrev}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, currentPage: Math.min(prev.totalPages, prev.currentPage + 1) }))}
                      disabled={!pagination.hasNext}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </LoadingOverlay>
      </div>

      {/* Quiz Builder Modal */}
      {showQuizBuilder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <QuizBuilder
              quiz={selectedQuiz}
              onSave={handleQuizSave}
              onCancel={handleQuizCancel}
            />
          </div>
        </div>
      )}

      {/* Quiz Statistics Modal */}
      <Modal
        isOpen={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        title="Quiz Statistics"
        size="lg"
      >
        {quizStats && (
          <div className="space-y-6">
            {/* Quiz Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{quizStats.quiz.title}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Total Questions:</span>
                  <span className="ml-2 text-gray-900">{quizStats.quiz.total_questions}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Passing Score:</span>
                  <span className="ml-2 text-gray-900">{quizStats.quiz.passing_score}%</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Created:</span>
                  <span className="ml-2 text-gray-900">{new Date(quizStats.quiz.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Attempt Statistics */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-3">Attempt Statistics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Total Attempts:</span>
                    <span className="font-medium text-blue-900">{quizStats.attempts.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Completed:</span>
                    <span className="font-medium text-blue-900">{quizStats.attempts.completed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Passed:</span>
                    <span className="font-medium text-blue-900">{quizStats.attempts.passed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Pass Rate:</span>
                    <span className="font-medium text-blue-900">{quizStats.attempts.pass_rate}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-3">Performance Metrics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-700">Average Score:</span>
                    <span className="font-medium text-green-900">{quizStats.performance.average_score}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-700">Highest Score:</span>
                    <span className="font-medium text-green-900">{quizStats.performance.highest_score}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-700">Lowest Score:</span>
                    <span className="font-medium text-green-900">{quizStats.performance.lowest_score}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-700">Avg. Time:</span>
                    <span className="font-medium text-green-900">{Math.round(quizStats.performance.average_time / 60)} min</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Quiz Import Modal */}
      <QuizImportModal
        isOpen={showImportModal}
        onClose={() => {
          setShowImportModal(false);
          setSelectedQuizForImport(null);
        }}
        quizId={selectedQuizForImport?.id}
        quizTitle={selectedQuizForImport?.title}
        onImportComplete={handleImportComplete}
      />
    </div>
  );
}
