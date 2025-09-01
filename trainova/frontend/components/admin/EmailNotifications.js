import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export default function EmailNotifications() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    enable_email_notifications: true,
    new_user_welcome: true,
    project_approval: true,
    project_rejection: true,
    comment_approval: true,
    comment_rejection: true,
    quiz_completion: true,
    blog_published: true,
    scholarship_alert: true,
    maintenance_notice: true
  });
  const [templates, setTemplates] = useState({
    welcome_email: {
      subject: 'Welcome to Trainova!',
      body: 'Dear {user_name},\n\nWelcome to Trainova! We\'re excited to have you join our educational community.\n\nBest regards,\nThe Trainova Team'
    },
    project_approval: {
      subject: 'Your Project Has Been Approved!',
      body: 'Dear {user_name},\n\nGreat news! Your project "{project_title}" has been approved and is now live on our platform.\n\nBest regards,\nThe Trainova Team'
    },
    project_rejection: {
      subject: 'Project Review Update',
      body: 'Dear {user_name},\n\nYour project "{project_title}" requires some modifications before it can be published.\n\nFeedback: {feedback}\n\nBest regards,\nThe Trainova Team'
    }
  });
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);

  useEffect(() => {
    fetchNotificationSettings();
  }, []);

  const fetchNotificationSettings = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/notifications/settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
        setTemplates(data.templates);
      }
    } catch (error) {
      console.error('Error fetching notification settings:', error);
    }
  };

  const handleSettingChange = async (setting, value) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/notifications/settings`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ [setting]: value })
      });

      if (response.ok) {
        setSettings(prev => ({ ...prev, [setting]: value }));
      }
    } catch (error) {
      console.error('Error updating notification setting:', error);
    }
  };

  const handleTemplateUpdate = async (templateName, updates) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/notifications/templates`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ [templateName]: updates })
      });

      if (response.ok) {
        setTemplates(prev => ({
          ...prev,
          [templateName]: { ...prev[templateName], ...updates }
        }));
      }
    } catch (error) {
      console.error('Error updating email template:', error);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail.trim()) {
      alert('Please enter a valid email address');
      return;
    }

    setSendingTest(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/notifications/test`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: testEmail })
      });

      if (response.ok) {
        alert('Test email sent successfully!');
        setTestEmail('');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to send test email');
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      alert('Failed to send test email');
    } finally {
      setSendingTest(false);
    }
  };

  const sendBulkNotification = async (type, recipients) => {
    if (!confirm(`Are you sure you want to send ${type} notifications to ${recipients} users?`)) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/notifications/bulk`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ type, recipients })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Successfully sent ${data.sent} notifications`);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to send bulk notifications');
      }
    } catch (error) {
      console.error('Error sending bulk notifications:', error);
      alert('Failed to send bulk notifications');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Email Notifications</h2>
        <div className="flex space-x-3">
          <button
            onClick={() => sendBulkNotification('maintenance', 'all')}
            disabled={loading}
            className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50"
          >
            Send Maintenance Notice
          </button>
          <button
            onClick={() => sendBulkNotification('scholarship', 'all')}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            Send Scholarship Alert
          </button>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(settings).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </label>
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => handleSettingChange(key, e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Email Templates */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Email Templates</h3>
        <div className="space-y-6">
          {Object.entries(templates).map(([templateName, template]) => (
            <div key={templateName} className="border border-gray-200 rounded-lg p-4">
              <h4 className="text-md font-medium text-gray-900 mb-3">
                {templateName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={template.subject}
                    onChange={(e) => handleTemplateUpdate(templateName, { subject: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Body</label>
                  <textarea
                    value={template.body}
                    onChange={(e) => handleTemplateUpdate(templateName, { body: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="text-xs text-gray-500">
                  Available variables: {'{user_name}'}, {'{project_title}'}, {'{feedback}'}, {'{quiz_score}'}, {'{blog_title}'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Test Email */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Test Email Configuration</h3>
        <div className="flex space-x-3">
          <input
            type="email"
            placeholder="Enter email address to test"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={sendTestEmail}
            disabled={sendingTest || !testEmail.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {sendingTest ? 'Sending...' : 'Send Test Email'}
          </button>
        </div>
      </div>

      {/* Notification Statistics */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-600">1,234</div>
            <div className="text-sm text-blue-600">Emails Sent Today</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">98.5%</div>
            <div className="text-sm text-green-600">Delivery Rate</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-purple-600">45.2%</div>
            <div className="text-sm text-purple-600">Open Rate</div>
          </div>
        </div>
      </div>
    </div>
  );
}
