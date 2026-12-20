import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import Link from 'next/link';
import Head from 'next/head';
import BlogSidebar from '../../components/BlogSidebar';

export default function BlogDetail() {
  const router = useRouter();
  const { slug } = router.query;
  const { user, userProfile, session } = useAuth();
  const token = session?.access_token;
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);

  // Load blog by slug
  useEffect(() => {
    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  // After blog is loaded, fetch comments and related using blog.id
  useEffect(() => {
    if (blog?.id) {
      fetchComments();
      fetchRelatedBlogs();
    }
  }, [blog?.id]);

  const fetchBlog = async () => {
    try {
      setError(null);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      console.log('Fetching blog from:', `${apiUrl}/api/blogs/${slug}`);
      
      const response = await fetch(`${apiUrl}/api/blogs/${slug}`);
      console.log('Blog response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Blog data:', data);
        // Handle API shapes: { blog: {...} } or direct {...}
        const normalized = data?.blog ? data.blog : data;
        setBlog(normalized);
      } else {
        console.error('Blog not found, status:', response.status);
        setError('Blog not found');
      }
    } catch (error) {
      console.error('Error fetching blog:', error);
      setError('Failed to load blog');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/comments/blog/${blog?.id}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.data || data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const fetchRelatedBlogs = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs/related/${blog?.id}`);
      if (response.ok) {
        const data = await response.json();
        // Backend returns { success: true, relatedBlogs: [...] }
        const blogs = data.relatedBlogs || [];
        setRelatedBlogs(blogs.slice(0, 3));
      }
    } catch (error) {
      console.error('Error fetching related blogs:', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;

    try {
      setSubmittingComment(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/comments/blog/${blog.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: commentText,
          parent_id: null
        })
      });

      if (response.ok) {
        const newComment = await response.json();
        const comment = newComment.data?.comment || newComment.comment || newComment;
        setComments(prev => [comment, ...prev]);
        setCommentText('');
        setShowCommentForm(false);
      }
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const shareBlog = (platform) => {
    const url = window.location.href;
    const title = blog.title;
    const text = blog.excerpt || 'Check out this article!';

    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
        break;
      default:
        return;
    }

    window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading blog post...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Error: {error}</h1>
          <p className="text-gray-400 mb-6">Failed to load the blog post you're looking for.</p>
          <Link href="/blogs" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
            Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Blog Not Found</h1>
          <p className="text-gray-400 mb-6">The blog post you're looking for doesn't exist.</p>
          <Link href="/blogs" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
            Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  // Debug: Log blog data
  console.log('Rendering blog:', blog);
  console.log('Blog content:', blog.content);
  console.log('Blog title:', blog.title);

  return (
    <>
      <Head>
        <title>{blog.title} - TrainovaCampus Educational Platform</title>
        <meta name="description" content={blog.excerpt || (blog.content ? blog.content.substring(0, 160) : '')} />
        <meta name="keywords" content={`${blog.category || 'education'}, Ghana education, ${blog.title}, student resources, learning materials, study guides, ${blog.tags?.join(', ') || ''}`} />
        <meta property="og:title" content={`${blog.title} - TrainovaCampus`} />
        <meta property="og:description" content={blog.excerpt || (blog.content ? blog.content.substring(0, 160) : '')} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={blog.featured_image} />
        <meta property="og:url" content={`https://trainovacampus.com/blogs/${slug}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`https://trainovacampus.com/blogs/${slug}`} />
        {blog.category && <meta name="article:section" content={blog.category} />}
        {blog.author && <meta name="article:author" content={`${blog.author.first_name} ${blog.author.last_name}`} />}
        {blog.published_at && <meta name="article:published_time" content={blog.published_at} />}
        {blog.updated_at && <meta name="article:modified_time" content={blog.updated_at} />}
        <meta name="article:publisher" content="TrainovaCampus Educational Platform" />
      </Head>

      <div className="min-h-screen bg-secondary-900 py-8">
        {/* AdSense Placeholder - Header Banner */}
        <div className="adsense-slot max-w-7xl mx-auto px-4 py-4">
          <div className="h-24 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
            [Advertisement Space - Header Banner]
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main Content */}
            <div className="flex-1 max-w-4xl">
          
          {/* Breadcrumb */}
          <nav className="flex mb-8" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li className="inline-flex items-center">
                <Link href="/" className="text-gray-300 hover:text-primary-300">
                  Home
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                  </svg>
                  <Link href="/blogs" className="text-gray-300 hover:text-primary-300">
                    Blogs
                  </Link>
                </div>
              </li>
              <li aria-current="page">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                  </svg>
                  <span className="text-gray-400">{blog.title}</span>
                </div>
              </li>
            </ol>
          </nav>

          {/* Blog Header */}
          <article className="bg-secondary-800/60 border border-secondary-700 rounded-lg overflow-hidden mb-8">
            {blog.featured_image && (
              <div className="w-full h-64 md:h-96">
                <img
                  src={blog.featured_image}
                  alt={blog.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <div className="p-8">
              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-400">
                {blog.category && (
                  <span className="px-3 py-1 rounded-full bg-primary-500/10 text-primary-300 font-medium">
                    {blog.category}
                  </span>
                )}
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formatDate(blog.created_at)}
                </span>
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  {blog.view_count || 0} views
                </span>
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {comments.length} comments
                </span>
              </div>

              {/* Title + Admin Edit */}
              <div className="flex items-start justify-between gap-4 mb-6">
                <h1 className="text-4xl font-bold text-white leading-tight">
                  {blog.title}
                </h1>
                {userProfile?.role === 'admin' && (
                  <Link
                    href={`/admin?tab=blogs&edit=${blog.id}`}
                    className="shrink-0 inline-flex items-center px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    title="Edit this blog"
                  >
                    Edit
                  </Link>
                )}
              </div>

              {/* Author */}
              <div className="flex items-center mb-6 p-4 bg-secondary-800/60 border border-secondary-700 rounded-lg">
                <div className="w-12 h-12 bg-secondary-700 rounded-full flex items-center justify-center mr-4">
                  <span className="text-lg font-medium text-gray-200">
                    {blog.author?.first_name?.[0]}{blog.author?.last_name?.[0]}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-white">
                    {blog.author?.first_name} {blog.author?.last_name}
                  </p>
                  <p className="text-sm text-gray-400">
                    {blog.author?.institution} • {blog.author?.education_level}
                  </p>
                </div>
              </div>

              {/* Tags */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-200 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {blog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-secondary-700 text-gray-200 rounded-full text-sm"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Content */}
              <div className="max-w-none text-gray-200 leading-relaxed">
                {blog.content ? (
                  <div dangerouslySetInnerHTML={{ __html: blog.content }} />
                ) : (
                  <div className="text-gray-400 italic">
                    No content available for this blog post.
                  </div>
                )}
                
                {/* AdSense Placeholder - In-Article Ad */}
                <div className="adsense-slot my-8">
                  <div className="h-32 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
                    [Advertisement Space - In-Article Rectangle]
                  </div>
                </div>
              </div>

              {/* Social Sharing */}
              <div className="mt-8 pt-6 border-t border-secondary-700">
                <h3 className="text-lg font-semibold text-white mb-4">Share this article</h3>
                <div className="flex space-x-3">
                  <button
                    onClick={() => shareBlog('facebook')}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => shareBlog('twitter')}
                    className="p-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.665 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => shareBlog('linkedin')}
                    className="p-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => shareBlog('whatsapp')}
                    className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Comments Section */}
          <div className="bg-secondary-800/60 border border-secondary-700 rounded-lg p-8 mb-8">
            <h3 className="text-2xl font-bold text-white mb-6">
              Comments ({comments.length})
            </h3>

            {/* Comment Form */}
            {user ? (
              <div className="mb-8">
                {!showCommentForm ? (
                  <button
                    onClick={() => setShowCommentForm(true)}
                    className="w-full p-4 border-2 border-dashed border-secondary-600 rounded-lg text-gray-300 hover:border-secondary-500 hover:text-gray-200 transition-colors"
                  >
                    Write a comment...
                  </button>
                ) : (
                  <form onSubmit={handleCommentSubmit} className="space-y-4">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows="4"
                      className="w-full px-4 py-3 border border-secondary-700 rounded-lg bg-secondary-800 text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-primary-600 focus:border-transparent resize-none"
                      required
                    />
                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => setShowCommentForm(false)}
                        className="px-4 py-2 text-gray-300 hover:text-gray-100 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingComment || !commentText.trim()}
                        className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {submittingComment ? 'Posting...' : 'Post Comment'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="mb-8 p-4 bg-secondary-800/60 border border-secondary-700 rounded-lg text-center">
                <p className="text-gray-300 mb-3">Please log in to leave a comment.</p>
                <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium">
                  Log in to comment
                </Link>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-6">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="border-b border-secondary-700 pb-6 last:border-b-0">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-secondary-700 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium text-gray-200">
                          {comment.profiles?.first_name?.[0]}{comment.profiles?.last_name?.[0]}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-medium text-white">
                            {comment.profiles?.first_name} {comment.profiles?.last_name}
                          </span>
                          <span className="text-sm text-gray-400">
                            {formatDate(comment.created_at)}
                          </span>
                        </div>
                        <p className="text-gray-200">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-8">No comments yet. Be the first to share your thoughts!</p>
              )}
            </div>
          </div>

          {/* Related Blogs */}
          {relatedBlogs.length > 0 && (
            <div className="bg-secondary-800/60 border border-secondary-700 rounded-lg p-8">
              <h3 className="text-2xl font-bold text-white mb-6">Related Articles</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedBlogs.map((relatedBlog) => (
                  <article key={relatedBlog.id} className="group">
                    {relatedBlog.featured_image && (
                      <div className="aspect-w-16 aspect-h-9 mb-4">
                        <img
                          src={relatedBlog.featured_image}
                          alt={relatedBlog.title}
                          className="w-full h-32 object-cover rounded-lg group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                    )}
                    <h4 className="font-semibold text-white mb-2 group-hover:text-primary-300 transition-colors">
                      <Link href={`/blogs/${relatedBlog.slug}`}>
                        {relatedBlog.title}
                      </Link>
                    </h4>
                    <p className="text-sm text-gray-300 mb-2">
                      {relatedBlog.excerpt?.substring(0, 100)}...
                    </p>
                    <span className="text-xs text-gray-400">
                      {formatDate(relatedBlog.created_at)}
                    </span>
                  </article>
                ))}
              </div>
            </div>
          )}
          {/* AdSense Placeholder - Footer Banner */}
          <div className="adsense-slot mt-12">
            <div className="h-24 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
              [Advertisement Space - Footer Banner]
            </div>
          </div>
            </div>

            {/* Sidebar */}
            <div className="lg:w-80 flex-shrink-0">
              <BlogSidebar />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
 