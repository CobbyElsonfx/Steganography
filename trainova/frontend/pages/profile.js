import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Head from 'next/head';

export default function Profile() {
  const { user, token, updateProfile, changePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    institution: '',
    education_level: ''
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  // Activity state
  const [activity, setActivity] = useState({
    quizAttempts: [],
    downloads: [],
    comments: []
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
        email: user.email || '',
        institution: user.institution || '',
        education_level: user.education_level || ''
      });
      fetchUserActivity();
    }
  }, [user]);

  const fetchUserActivity = async () => {
    try {
      const [quizzesRes, downloadsRes, commentsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/user/recent`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/user/recent`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/comments/user/my-comments`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (quizzesRes.ok) {
        const quizzesData = await quizzesRes.json();
        // Ensure data is an array and extract the correct property
        const quizAttempts = Array.isArray(quizzesData) ? quizzesData : 
                           (quizzesData?.data && Array.isArray(quizzesData.data)) ? quizzesData.data : 
                           (quizzesData?.quizAttempts && Array.isArray(quizzesData.quizAttempts)) ? quizzesData.quizAttempts : [];
        setActivity(prev => ({ ...prev, quizAttempts: quizAttempts.slice(0, 5) }));
      }

      if (downloadsRes.ok) {
        const downloadsData = await downloadsRes.json();
        // Ensure data is an array and extract the correct property
        const downloads = Array.isArray(downloadsData) ? downloadsData : 
                        (downloadsData?.data && Array.isArray(downloadsData.data)) ? downloadsData.data : 
                        (downloadsData?.downloads && Array.isArray(downloadsData.downloads)) ? downloadsData.downloads : [];
        setActivity(prev => ({ ...prev, downloads: downloads.slice(0, 5) }));
      }

      if (commentsRes.ok) {
        const commentsData = await commentsRes.json();
        // Ensure data is an array and extract the correct property
        const comments = Array.isArray(commentsData) ? commentsData : 
                       (commentsData?.data && Array.isArray(commentsData.data)) ? commentsData.data : 
                       (commentsData?.comments && Array.isArray(commentsData.comments)) ? commentsData.comments : [];
        setActivity(prev => ({ ...prev, comments: comments.slice(0, 5) }));
      }
    } catch (error) {
      console.error('Error fetching user activity:', error);
      // Set empty arrays on error to prevent further issues
      setActivity({
        quizAttempts: [],
        downloads: [],
        comments: []
      });
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const success = await updateProfile(profileForm);
      if (success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      setLoading(false);
      return;
    }

    try {
      const success = await changePassword(passwordForm.current_password, passwordForm.new_password);
      if (success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordForm({
          current_password: '',
          new_password: '',
          confirm_password: ''
        });
      } else {
        setMessage({ type: 'error', text: 'Failed to change password. Please check your current password.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-gray-300 mb-6">Please log in to access your profile.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'password', label: 'Password', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
    { id: 'activity', label: 'Activity', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab form={profileForm} setForm={setProfileForm} onSubmit={handleProfileSubmit} loading={loading} />;
      case 'password':
        return <PasswordTab form={passwordForm} setForm={setPasswordForm} onSubmit={handlePasswordSubmit} loading={loading} />;
      case 'activity':
        return <ActivityTab activity={activity} />;
      default:
        return <ProfileTab form={profileForm} setForm={setProfileForm} onSubmit={handleProfileSubmit} loading={loading} />;
    }
  };

  return (
    <>
      <Head>
        <title>Profile - TrainovaCampus</title>
        <meta name="description" content="Manage your TrainovaCampus account profile and settings" />
      </Head>

      <div className="min-h-screen bg-gray-900 py-8">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white">Profile Settings</h1>
              <p className="text-gray-300 mt-2">Manage your account information and preferences</p>
            </div>

            {/* Message Display */}
            {message.text && (
              <div className={`mb-6 p-4 rounded-lg ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {message.text}
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="bg-gray-800 rounded-lg shadow-lg mb-8 border border-gray-700">
              <nav className="flex space-x-8 px-6" aria-label="Tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'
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
            <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700">
              {renderTabContent()}
            </div>
          </div>
        </div>
    </>
  );
}

// Profile Tab Component
function ProfileTab({ form, setForm, onSubmit, loading }) {
  const handleChange = (e) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Personal Information</h2>
      
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="first_name" className="block text-sm font-medium text-gray-200 mb-2">
              First Name
            </label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
            />
          </div>

          <div>
            <label htmlFor="last_name" className="block text-sm font-medium text-gray-200 mb-2">
              Last Name
            </label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-200 mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
            />
          </div>

          <div>
            <label htmlFor="institution" className="block text-sm font-medium text-gray-200 mb-2">
              Institution
            </label>
            <input
              type="text"
              id="institution"
              name="institution"
              value={form.institution}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
            />
          </div>

          <div>
            <label htmlFor="education_level" className="block text-sm font-medium text-gray-200 mb-2">
              Education Level
            </label>
            <select
              id="education_level"
              name="education_level"
              value={form.education_level}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white text-gray-200"
            >
              <option value="">Select Level</option>
              <option value="JHS">Junior High School</option>
              <option value="SHS">Senior High School</option>
              <option value="College">College</option>
              <option value="Nursing">Nursing Training College</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

// Password Tab Component
function PasswordTab({ form, setForm, onSubmit, loading }) {
  const handleChange = (e) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Change Password</h2>
      
      <form onSubmit={onSubmit} className="space-y-6">
        <div>
          <label htmlFor="current_password" className="block text-sm font-medium text-gray-200 mb-2">
            Current Password
          </label>
          <input
            type="password"
            id="current_password"
            name="current_password"
            value={form.current_password}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
          />
        </div>

        <div>
          <label htmlFor="new_password" className="block text-sm font-medium text-gray-200 mb-2">
            New Password
          </label>
          <input
            type="password"
            id="new_password"
            name="new_password"
            value={form.new_password}
            onChange={handleChange}
            required
            minLength="6"
            className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
          />
        </div>

        <div>
          <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700 mb-2">
            Confirm New Password
          </label>
          <input
            type="password"
            id="confirm_password"
            name="confirm_password"
            value={form.confirm_password}
            onChange={handleChange}
            required
            minLength="6"
            className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white placeholder-gray-400"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Changing...' : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

// Activity Tab Component
function ActivityTab({ activity }) {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
      
      <div className="space-y-8">
        {/* Quiz Attempts */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Recent Quiz Attempts</h3>
          {activity.quizAttempts.length > 0 ? (
            <div className="space-y-3">
              {activity.quizAttempts.map((attempt) => (
                <div key={attempt.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg border border-gray-600">
                  <div>
                    <h4 className="font-medium text-white">{attempt.quiz_title}</h4>
                    <p className="text-sm text-gray-300">Score: {attempt.score}%</p>
                  </div>
                  <span className="text-sm text-gray-400">
                    {formatDate(attempt.completed_at)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">No quiz attempts yet.</p>
          )}
        </div>

        {/* Downloads */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Recent Downloads</h3>
          {activity.downloads.length > 0 ? (
            <div className="space-y-3">
              {activity.downloads.map((download) => (
                <div key={download.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg border border-gray-600">
                  <div>
                    <h4 className="font-medium text-white">{download.title}</h4>
                    <p className="text-sm text-gray-300">{download.subject}</p>
                  </div>
                  <span className="text-sm text-gray-400">
                    {formatDate(download.downloaded_at)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">No downloads yet.</p>
          )}
        </div>

        {/* Comments */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Recent Comments</h3>
          {activity.comments.length > 0 ? (
            <div className="space-y-3">
              {activity.comments.map((comment) => (
                <div key={comment.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg border border-gray-600">
                  <div>
                    <h4 className="font-medium text-white">{comment.blog_title}</h4>
                    <p className="text-sm text-gray-300">{comment.content.substring(0, 100)}...</p>
                  </div>
                  <span className="text-sm text-gray-400">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">No comments yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
