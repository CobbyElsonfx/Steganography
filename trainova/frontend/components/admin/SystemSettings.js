import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export default function SystemSettings() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [settings, setSettings] = useState({
    siteName: 'Trainova',
    siteDescription: 'Student-Centered Learning & Resource Hub for Ghanaian students',
    contactEmail: '',
    maxFileSize: 10,
    allowedFileTypes: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'],
    enableComments: true,
    requireCommentApproval: true,
    enableRegistration: true,
    enableEmailNotifications: true,
    enableQuizRetakes: true,
    maintenanceMode: false,
    homepage: {
      featuredBlogSlug: ''
    }
  });
  const [newCategory, setNewCategory] = useState({ name: '', description: '', type: 'blog' });
  const [editingCategory, setEditingCategory] = useState(null);

  const categoryTypes = [
    { id: 'blog', name: 'Blog Categories' },
    { id: 'quiz', name: 'Quiz Categories' },
    { id: 'project', name: 'Project Categories' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [categoriesResponse, settingsResponse, blogsResponse] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/categories`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/settings`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs?limit=50`)
      ]);

      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        setCategories(categoriesData.categories);
      }

      if (settingsResponse.ok) {
        const settingsData = await settingsResponse.json();
        // Merge with default settings to ensure all properties exist
        setSettings(prevSettings => ({
          ...prevSettings,
          ...settingsData.settings,
          homepage: {
            featuredBlogSlug: settingsData.settings?.homepage?.featuredBlogSlug || ''
          }
        }));
      }

      if (blogsResponse.ok) {
        const blogsData = await blogsResponse.json();
        setFeaturedBlogs(blogsData.blogs || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/settings`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        alert('Settings saved successfully!');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/categories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newCategory)
      });

      if (response.ok) {
        setNewCategory({ name: '', description: '', type: 'blog' });
        fetchData();
      }
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  const handleUpdateCategory = async (categoryId, updatedData) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/categories/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        setEditingCategory(null);
        fetchData();
      }
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        fetchData();
      }
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* General Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">General Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
            <input
              type="text"
              value={settings.siteName || ''}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
            <input
              type="email"
              value={settings.contactEmail || ''}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Site Description</label>
            <textarea
              value={settings.siteDescription || ''}
              onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* File Upload Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">File Upload Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max File Size (MB)</label>
            <input
              type="number"
              value={settings.maxFileSize || 10}
              onChange={(e) => setSettings({ ...settings, maxFileSize: parseInt(e.target.value) || 10 })}
              min="1"
              max="100"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Allowed File Types</label>
            <input
              type="text"
              value={(settings.allowedFileTypes || []).join(', ')}
              onChange={(e) => setSettings({ ...settings, allowedFileTypes: e.target.value.split(',').map(t => t.trim()).filter(t => t.length > 0) })}
              placeholder="pdf, doc, docx, jpg, jpeg, png"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Feature Toggles */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Feature Toggles</h3>
        <div className="space-y-4">
          {[
            { key: 'enableComments', label: 'Enable Comments', description: 'Allow users to comment on posts' },
            { key: 'requireCommentApproval', label: 'Require Comment Approval', description: 'Comments must be approved before appearing' },
            { key: 'enableRegistration', label: 'Enable Registration', description: 'Allow new users to register' },
            { key: 'enableEmailNotifications', label: 'Enable Email Notifications', description: 'Send email notifications to users' },
            { key: 'enableQuizRetakes', label: 'Enable Quiz Retakes', description: 'Allow users to retake quizzes multiple times' },
            { key: 'maintenanceMode', label: 'Maintenance Mode', description: 'Put the site in maintenance mode' }
          ].map(({ key, label, description }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-900">{label}</label>
                <p className="text-sm text-gray-500">{description}</p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, [key]: !(settings[key] ?? false) })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  (settings[key] ?? false) ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    (settings[key] ?? false) ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Homepage Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Homepage</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Featured Blog</label>
            <div className="flex gap-2">
              <select
                value={settings.homepage?.featuredBlogSlug || ''}
                onChange={(e) => setSettings({ ...settings, homepage: { ...(settings.homepage || {}), featuredBlogSlug: e.target.value } })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a blog…</option>
                {featuredBlogs.map((b) => (
                  <option key={b.id} value={b.slug}>{b.title}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleSaveSettings}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save Featured'}
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-1">Choose the article to highlight as the top news on the homepage.</p>
          </div>
        </div>
      </div>

      {/* Categories Management */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Categories Management</h3>
        
        {/* Add New Category */}
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Add New Category</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Category name"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Description"
              value={newCategory.description}
              onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={newCategory.type}
              onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categoryTypes.map(type => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleAddCategory}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Add Category
          </button>
        </div>

        {/* Categories List */}
        <div className="space-y-4">
          {categoryTypes.map(type => {
            const typeCategories = categories.filter(cat => cat.type === type.id);
            return (
              <div key={type.id}>
                <h4 className="text-sm font-medium text-gray-900 mb-2">{type.name}</h4>
                <div className="space-y-2">
                  {typeCategories.map(category => (
                    <div key={category.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      {editingCategory === category.id ? (
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            defaultValue={category.name}
                            onBlur={(e) => handleUpdateCategory(category.id, { ...category, name: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                          <input
                            type="text"
                            defaultValue={category.description}
                            onBlur={(e) => handleUpdateCategory(category.id, { ...category, description: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                      ) : (
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{category.name}</div>
                          <div className="text-sm text-gray-500">{category.description}</div>
                        </div>
                      )}
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingCategory(editingCategory === category.id ? null : category.id)}
                          className="text-blue-600 hover:text-blue-900 text-sm"
                        >
                          {editingCategory === category.id ? 'Save' : 'Edit'}
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                  {typeCategories.length === 0 && (
                    <p className="text-sm text-gray-500 italic">No categories for this type</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
