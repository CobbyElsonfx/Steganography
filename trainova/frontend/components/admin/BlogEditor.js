import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { FontSize } from '@tiptap/extension-font-size';

export default function BlogEditor({ blog = null, onSave, onCancel }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: blog?.title || '',
    excerpt: blog?.excerpt || '',
    category: blog?.category || '',
    featured_image: blog?.featured_image || '',
    tags: Array.isArray(blog?.tags) ? blog.tags.join(', ') : (blog?.tags || ''),
    status: blog?.status || 'draft',
    is_trending: blog?.is_trending || false
  });
  
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [previewContent, setPreviewContent] = useState('');

  const categories = [
    'Education', 'Technology', 'Science', 'Mathematics', 'Literature', 'History',
    'Geography', 'Economics', 'Politics', 'Health', 'Sports', 'Entertainment', 'Other'
  ];

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6]
        },
        bulletList: {
          keepMarks: true,
          keepAttributes: false
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false
        }
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg shadow-md'
        }
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 hover:text-blue-800 underline',
          target: '_blank',
          rel: 'noopener noreferrer'
        }
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph']
      }),
      Underline,
      TextStyle,
      FontSize
    ],
    content: blog?.content || '',
    editorProps: {
      attributes: {
        class: 'max-w-none focus:outline-none min-h-[400px] p-6 border border-gray-300 rounded-lg bg-white text-gray-900'
      }
    },
    onUpdate: ({ editor }) => {
      setPreviewContent(editor.getHTML());
    },
    immediatelyRender: false
  });

  // Update preview when editor content changes
  useEffect(() => {
    if (editor) {
      setPreviewContent(editor.getHTML());
    }
  }, [editor]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageUploading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      // Create FormData for direct upload
      const formData = new FormData();
      formData.append('image', file);

      // Upload directly to our backend endpoint
      const uploadRes = await fetch(`${apiUrl}/api/admin/upload/image`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}` 
        },
        body: formData
      });

      if (!uploadRes.ok) {
        const errorData = await uploadRes.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const uploadResult = await uploadRes.json();
      
      // Set the image URL from Cloudinary response
      if (uploadResult.success && uploadResult.data?.url) {
        setImageUrl(uploadResult.data.url);
      } else {
        throw new Error('No image URL in upload response');
      }

    } catch (err) {
      console.error('Image upload error:', err);
      alert(`Failed to upload image: ${err.message}`);
    } finally {
      setImageUploading(false);
    }
  };

  const insertImage = () => {
    if (!imageUrl || !editor) return;
    
    const figure = `
      <figure class="my-6">
        <img src="${imageUrl}" alt="${imageCaption || 'Image'}" class="w-full h-auto rounded-lg shadow-lg" />
        ${imageCaption ? `<figcaption class="text-center text-sm text-gray-600 mt-2">${imageCaption}</figcaption>` : ''}
      </figure>
    `;
    
    editor.commands.insertContent(figure);
    setShowImageUpload(false);
    setImageUrl('');
    setImageCaption('');
  };

  const addLink = () => {
    const url = prompt('Enter URL:');
    if (url && editor) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const setFontSize = (size) => {
    if (editor) {
      editor.chain().focus().setFontSize(size).run();
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim()) return alert('Please enter a title');
    if (!editor?.getHTML()) return alert('Please enter content');

    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const url = blog ? `${apiUrl}/api/admin/blogs/${blog.id}` : `${apiUrl}/api/admin/blogs`;
      const method = blog ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...formData,
          content: editor.getHTML(),
          tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
        })
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to save blog');
      }
      const data = await response.json();
      onSave?.(data.blog || data);
    } catch (err) {
      alert(err.message || 'Failed to save blog');
    } finally {
      setLoading(false);
    }
  };

  if (!editor) return <div className="flex items-center justify-center p-8">Loading editor...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 bg-white rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{blog ? 'Edit Blog Post' : 'Create New Blog Post'}</h2>
        <div className="flex space-x-3">
          <button onClick={onCancel} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {loading ? 'Saving...' : 'Save Blog'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input 
              type="text" 
              value={formData.title} 
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              placeholder="Enter blog title..." 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content *</label>
            
            {/* Enhanced Rich Text Toolbar */}
            <div className="flex flex-wrap gap-1 mb-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              {/* Text Formatting */}
              <div className="flex items-center space-x-1 mr-4">
                <button 
                  onClick={() => editor.chain().focus().toggleBold().run()} 
                  className={`p-2 rounded ${editor.isActive('bold') ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Bold"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M12.6 18H6V2h4.5a4.5 4.5 0 0 1 3.5 1.5 4.5 4.5 0 0 1 1.5 3.5 4.5 4.5 0 0 1-1.5 3.5A4.5 4.5 0 0 1 12.6 18zm0-8a2.5 2.5 0 0 0 2-1 2.5 2.5 0 0 0 1-2 2.5 2.5 0 0 0-1-2 2.5 2.5 0 0 0-2-1H8v6h4.6z"/>
                  </svg>
                </button>
                <button 
                  onClick={() => editor.chain().focus().toggleItalic().run()} 
                  className={`p-2 rounded ${editor.isActive('italic') ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Italic"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4h-8z"/>
                  </svg>
                </button>
                <button 
                  onClick={() => editor.chain().focus().toggleUnderline().run()} 
                  className={`p-2 rounded ${editor.isActive('underline') ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Underline"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M16 9A6 6 0 1 1 4 9V1a1 1 0 112 0v8a4 4 0 108 0V1a1 1 0 112 0v8zM2 17h16v2H2v-2z"/>
                  </svg>
                </button>
              </div>

              {/* Headings */}
              <div className="flex items-center space-x-1 mr-4">
                <button 
                  onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} 
                  className={`px-3 py-1 text-sm rounded ${editor.isActive('heading', { level: 1 }) ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                >
                  H1
                </button>
                <button 
                  onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} 
                  className={`px-3 py-1 text-sm rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                >
                  H2
                </button>
                <button 
                  onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} 
                  className={`px-3 py-1 text-sm rounded ${editor.isActive('heading', { level: 3 }) ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                >
                  H3
                </button>
              </div>

              {/* Font Size */}
              <div className="flex items-center space-x-1 mr-4">
                <select 
                  onChange={(e) => setFontSize(e.target.value)}
                  className="px-2 py-1 text-sm border border-gray-300 rounded bg-white"
                >
                  <option value="">Size</option>
                  <option value="12px">12px</option>
                  <option value="14px">14px</option>
                  <option value="16px">16px</option>
                  <option value="18px">18px</option>
                  <option value="20px">20px</option>
                  <option value="24px">24px</option>
                  <option value="28px">28px</option>
                  <option value="32px">32px</option>
                </select>
              </div>

              {/* Lists */}
              <div className="flex items-center space-x-1 mr-4">
                <button 
                  onClick={() => editor.chain().focus().toggleBulletList().run()} 
                  className={`p-2 rounded ${editor.isActive('bulletList') ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Bullet List"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
                  </svg>
                </button>
                <button 
                  onClick={() => editor.chain().focus().toggleOrderedList().run()} 
                  className={`p-2 rounded ${editor.isActive('orderedList') ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Numbered List"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zM3 16a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z"/>
                  </svg>
                </button>
              </div>

              {/* Text Alignment */}
              <div className="flex items-center space-x-1 mr-4">
                <button 
                  onClick={() => editor.chain().focus().setTextAlign('left').run()} 
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'left' }) ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Align Left"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
                  </svg>
                </button>
                <button 
                  onClick={() => editor.chain().focus().setTextAlign('center').run()} 
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'center' }) ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Align Center"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm2 4a1 1 0 00-1 1v2a1 1 0 001 1h10a1 1 0 001-1V9a1 1 0 00-1-1H5zm-2 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
                  </svg>
                </button>
                <button 
                  onClick={() => editor.chain().focus().setTextAlign('right').run()} 
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'right' }) ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                  title="Align Right"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
                  </svg>
                </button>
              </div>

              {/* Quote */}
              <button 
                onClick={() => editor.chain().focus().toggleBlockquote().run()} 
                className={`p-2 rounded mr-4 ${editor.isActive('blockquote') ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'}`}
                title="Quote"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z"/>
                </svg>
              </button>

              {/* Link and Image */}
              <div className="flex items-center space-x-1 mr-4">
                <button 
                  onClick={addLink} 
                  className="p-2 rounded bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                  title="Add Link"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"/>
                  </svg>
                </button>
                <button 
                  onClick={() => setShowImageUpload(true)} 
                  className="p-2 rounded bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                  title="Insert Image"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>

              {/* Undo/Redo */}
              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => editor.chain().focus().undo().run()} 
                  disabled={!editor.can().undo()} 
                  className="p-2 rounded bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Undo"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.707 3.293a1 1 0 010 1.414L5.414 7H11a7 7 0 017 7v2a1 1 0 11-2 0v-2a5 5 0 00-5-5H5.414l2.293 2.293a1 1 0 11-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                </button>
                <button 
                  onClick={() => editor.chain().focus().redo().run()} 
                  disabled={!editor.can().redo()} 
                  className="p-2 rounded bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Redo"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.293 3.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 9H9a5 5 0 00-5 5v2a1 1 0 11-2 0v-2a7 7 0 017-7h5.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Image Upload Modal */}
            {showImageUpload && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
                  <h3 className="text-lg font-semibold mb-4">Insert Image</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                    </div>
                    {imageUrl && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Caption (optional)</label>
                          <input type="text" value={imageCaption} onChange={(e) => setImageCaption(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Image caption..." />
                        </div>
                        <div className="border rounded-lg p-2">
                          <img src={imageUrl} alt="Preview" className="w-full h-auto rounded" />
                        </div>
                      </>
                    )}
                    <div className="flex justify-end space-x-3">
                      <button onClick={() => setShowImageUpload(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Cancel</button>
                      <button onClick={insertImage} disabled={!imageUrl || imageUploading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">{imageUploading ? 'Uploading...' : 'Insert Image'}</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Rich Text Editor */}
            <EditorContent editor={editor} />
            <p className="text-sm text-gray-500 mt-2">Rich text editor with full formatting support. Use the toolbar above for formatting options.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Excerpt</label>
            <textarea 
              value={formData.excerpt} 
              onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))} 
              rows="3" 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              placeholder="Brief description of the blog post..." 
            />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select 
              value={formData.category} 
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Category</option>
              {categories.map(c => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Featured Image URL</label>
            <input 
              type="url" 
              value={formData.featured_image} 
              onChange={(e) => setFormData(prev => ({ ...prev, featured_image: e.target.value }))} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              placeholder="https://..." 
            />
            {formData.featured_image && (
              <div className="mt-2">
                <img src={formData.featured_image} alt="Featured" className="w-full h-32 object-cover rounded-lg" onError={(e) => e.currentTarget.style.display = 'none'} />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
            <input 
              type="text" 
              value={formData.tags} 
              onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              placeholder="tag1, tag2, tag3" 
            />
            <p className="text-sm text-gray-500 mt-1">Separate tags with commas</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select 
              value={formData.status} 
              onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))} 
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              id="is_trending"
              type="checkbox"
              checked={formData.is_trending}
              onChange={(e) => setFormData(prev => ({ ...prev, is_trending: e.target.checked }))}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
            <label htmlFor="is_trending" className="ml-2 block text-sm text-gray-700">Mark as Trending Story</label>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Content Preview</h3>
            <div className="border border-gray-300 rounded-lg p-4 bg-white text-gray-900 max-h-96 overflow-y-auto">
              <div className="max-w-none text-gray-900" dangerouslySetInnerHTML={{ __html: previewContent }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

