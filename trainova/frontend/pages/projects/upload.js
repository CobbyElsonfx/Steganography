import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';

export default function ProjectUploadPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: '',
    institution: '',
    level: '',
    category: 'student_project',
    file_url: '',
    file_type: '',
    file_size: ''
  });

  useEffect(() => {
    // Optional: redirect unauthenticated users to login with redirect back
    if (user === null) {
      router.replace(`/login?redirect=${encodeURIComponent('/projects/upload')}`);
    }
  }, [user, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim() || !form.subject.trim() || !form.file_url.trim()) {
      setError('Please provide title, description, subject and a file URL.');
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          subject: form.subject.trim(),
          institution: form.institution || null,
          level: form.level || null,
          file_url: form.file_url.trim(),
          file_type: form.file_type || null,
          file_size: form.file_size ? parseInt(form.file_size, 10) : null
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload project');
      }

      // Go back to projects list
      router.push('/projects');
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-900 py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Upload Project</h1>
          <Link href="/projects" className="text-sm text-primary-400 hover:text-primary-300">Back to Projects</Link>
        </div>

        <div className="rounded-lg border border-secondary-700 bg-secondary-800 p-6">
          {error && (
            <div className="mb-4 rounded-md border border-red-700 bg-red-900/40 p-3 text-red-200 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Title</label>
              <input
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                placeholder="Enter project title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">Description</label>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                placeholder="Describe the project..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1">Subject</label>
                <input
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                  placeholder="e.g., Nursing, Biology, Education"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1">Institution</label>
                <input
                  name="institution"
                  type="text"
                  value={form.institution}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1">Level</label>
                <select
                  name="level"
                  value={form.level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                >
                  <option value="">Select level (optional)</option>
                  <option value="JHS">Junior High School</option>
                  <option value="SHS">Senior High School</option>
                  <option value="Nursing">Nursing Training</option>
                  <option value="College">College of Education</option>
                  <option value="University">University</option>
                  <option value="Health_Institution">Health Institution</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1">File URL</label>
                <input
                  name="file_url"
                  type="url"
                  value={form.file_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                  placeholder="https://... (PDF/DOC link)"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1">File Type (optional)</label>
                <input
                  name="file_type"
                  type="text"
                  value={form.file_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                  placeholder="pdf, docx, doc, txt"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1">File Size in bytes (optional)</label>
                <input
                  name="file_size"
                  type="number"
                  value={form.file_size}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-secondary-800 text-gray-100 placeholder-gray-400 border border-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-600"
                  placeholder="e.g., 1048576 for 1MB"
                  min="0"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-md bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50"
              >
                {submitting ? 'Uploading...' : 'Upload Project'}
              </button>
            </div>
          </form>

          <p className="mt-4 text-xs text-gray-400">
            Tip: Provide a direct file URL (e.g., Cloud storage link with public access or signed URL).
          </p>
        </div>
      </div>
    </div>
  );
}


