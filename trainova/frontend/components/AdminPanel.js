import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';
import AdminDashboard from './admin/AdminDashboard';
import UsersManagement from './admin/UsersManagement';
import BlogsManagement from './admin/BlogsManagement';
import ProjectsManagement from './admin/ProjectsManagement';
import QuizzesManagement from './admin/QuizzesManagement';
import CommentsManagement from './admin/CommentsManagement';
import SystemSettings from './admin/SystemSettings';
import EmailNotifications from './admin/EmailNotifications';
import AnalyticsDashboard from './admin/AnalyticsDashboard';
import LoadingOverlay from './ui/LoadingOverlay';

export default function AdminPanel() {
  const { user, userProfile, session } = useAuth();
  const token = session?.access_token;
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBlogs: 0,
    totalQuizzes: 0,
    totalProjects: 0,
    pendingBlogs: 0,
    pendingProjects: 0,
    pendingComments: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && userProfile && userProfile.role === 'admin') {
      fetchAdminStats();
    }
  }, [user, userProfile]);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get API URL with fallback
      
      console.log('Token for admin stats:', token ? 'Present' : 'Missing');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log('Admin stats response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        setStats(data.data?.stats || data.stats || data);
      } else {
        console.error('Failed to fetch admin stats:', response.status);
        setError('Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      setError('Network error - please check your connection');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !userProfile || userProfile.role !== 'admin') {
    return null;
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z' },
    { id: 'analytics', label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
    { id: 'users', label: 'Users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z' },
    { id: 'blogs', label: 'Blogs', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 5.477 5.754 5 7.5 5s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 19 16.5 19c-1.746 0-3.332-.477-4.5-1.253' },
    { id: 'quizzes', label: 'Quizzes', icon: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'projects', label: 'Projects', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: 'comments', label: 'Comments', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
    { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-5 5v-5zM4.5 19.5L9 15H4l5.5 4.5zM19 4h-5l5-5v5zM4.5 4.5L9 9H4L9.5 4.5z' },
    { id: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' }
  ];

  const renderTabContent = () => {
    console.log('Rendering tab content for:', activeTab);
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard stats={stats} />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'users':
        return <UsersManagement />;
      case 'blogs':
        return <BlogsManagement />;
      case 'quizzes':
        return <QuizzesManagement />;
      case 'projects':
        return <ProjectsManagement />;
      case 'comments':
        return <CommentsManagement />;
      case 'notifications':
        return <EmailNotifications />;
      case 'settings':
        return <SystemSettings />;
      default:
        return <AdminDashboard stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your educational platform</p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-8">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  console.log('Tab clicked:', tab.id);
                  setActiveTab(tab.id);
                }}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                  </svg>
                  <span>{tab.label}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <LoadingOverlay
          isVisible={activeTab === 'dashboard' && loading}
          message="Loading admin dashboard..."
          color="primary"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            {activeTab === 'dashboard' && error ? (
              <div className="p-6 text-center">
                <div className="text-red-600 dark:text-red-400 mb-4">
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <p className="text-lg font-medium text-gray-900 dark:text-gray-200">{error}</p>
                </div>
                <button
                  onClick={fetchAdminStats}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  Retry
                </button>
              </div>
            ) : (
              renderTabContent()
            )}
          </div>
        </LoadingOverlay>
      </div>
    </div>
  );
}

// All management components are now imported from separate files
