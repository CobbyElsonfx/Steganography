import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';
import Head from 'next/head';
import BlogSidebar from '../components/BlogSidebar';

export default function Blogs() {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  
  // Constants for text
  const searchCriteriaMessage = 'Try adjusting your search criteria.';
  const noBlogsMessage = 'No blogs have been published yet.';

  // Generate dynamic page title and description
  const pageTitle = selectedCategory 
    ? `${selectedCategory} Articles - TrainovaCampus Educational Platform`
    : selectedTag
    ? `${selectedTag} Posts - TrainovaCampus Educational Platform`
    : searchTerm
    ? `Search: ${searchTerm} - TrainovaCampus Blog`
    : 'Educational Articles & Blog Posts - TrainovaCampus';

  const pageDescription = selectedCategory
    ? `Explore ${selectedCategory} articles and educational content for Ghanaian students. Find study guides, tips, and resources.`
    : selectedTag
    ? `Browse posts tagged with ${selectedTag}. Educational content for students in Ghana.`
    : searchTerm
    ? `Search results for "${searchTerm}" on TrainovaCampus educational platform.`
    : 'Discover educational articles, study guides, exam tips, and academic resources for Ghanaian students. Free educational blog posts covering WASSCE, BECE, nursing, and university topics.';

  useEffect(() => {
    fetchBlogs();
    fetchCategoriesAndTags();
  }, [currentPage, searchTerm, selectedCategory, selectedTag]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 12
      });

      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedTag) params.append('tag', selectedTag);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs?${params}`);
      if (response.ok) {
        const data = await response.json();
        console.log('Blogs data received:', data.blogs?.[0]); // Debug first blog
        setBlogs(data.blogs);
        setTotalPages(Math.ceil(data.total / 12));
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoriesAndTags = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs/categories-tags`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
        setTags(data.tags);
      }
    } catch (error) {
      console.error('Error fetching categories and tags:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedTag('');
    setCurrentPage(1);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content="Ghana education blogs, student articles, WASSCE tips, BECE guides, nursing education, university resources, study guides Ghana, exam preparation, educational content" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://trainovacampus.com/blogs${selectedCategory ? `?category=${selectedCategory}` : ''}${selectedTag ? `?tag=${selectedTag}` : ''}${searchTerm ? `?search=${searchTerm}` : ''}`} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`https://trainovacampus.com/blogs${selectedCategory ? `?category=${selectedCategory}` : ''}${selectedTag ? `?tag=${selectedTag}` : ''}${searchTerm ? `?search=${searchTerm}` : ''}`} />
        {selectedCategory && <meta name="article:section" content={selectedCategory} />}
        {selectedTag && <meta name="article:tag" content={selectedTag} />}
      </Head>
      
      <div className="min-h-screen bg-gray-50 dark:bg-secondary-900 py-8">
          {/* AdSense Placeholder - Header Banner */}
          <div className="adsense-slot max-w-7xl mx-auto px-4 py-4">
            <div className="h-24 bg-gray-100 dark:bg-secondary-800/30 border border-gray-200 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
              [Advertisement Space - Header Banner]
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Educational Blogs</h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Discover insightful articles, study tips, and educational content written by experienced educators and contributors.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="bg-white dark:bg-secondary-800/60 border border-gray-200 dark:border-secondary-700 rounded-lg p-6 mb-8">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <input
                      type="text"
                      placeholder="Search blogs..."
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
                      <option value="">All Categories</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      value={selectedTag}
                      onChange={(e) => setSelectedTag(e.target.value)}
                      className="w-full px-4 py-2 bg-white dark:bg-secondary-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
                    >
                      <option value="">All Tags</option>
                      {tags.map((tag) => (
                        <option key={tag} value={tag}>
                          {tag}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:bg-primary-500 dark:hover:bg-primary:600 transition-colors"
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

            {/* AdSense Placeholder - Mid Content */}
            <div className="adsense-slot mb-8">
              <div className="h-32 bg-gray-100 dark:bg-secondary-800/30 border border-secondary-200 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
                [Advertisement Space - Mid Content Rectangle]
              </div>
            </div>

            {/* Main Content with Sidebar */}
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Main Content */}
              <div className="flex-1">
                {/* Blog Grid */}
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                  </div>
                ) : blogs.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      {blogs.map((blog) => (
                        <article key={blog.id} className="bg-white dark:bg-secondary-800/60 border border-gray-200 dark:border-secondary-700 rounded-lg overflow-hidden">
                          {blog.featured_image ? (
                            <div className="aspect-w-16 aspect-h-9">
                              <img
                                src={blog.featured_image}
                                alt={blog.title}
                                className="w-full h-48 object-cover"
                                onError={(e) => {
                                  console.error('Image failed to load:', blog.featured_image);
                                  e.target.style.display = 'none';
                                  e.target.parentElement.style.display = 'none';
                                }}
                              />
                            </div>
                          ) : (
                            <div className="w-full h-48 bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                              <div className="text-white text-center">
                                <svg className="mx-auto h-12 w-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-sm font-medium">{blog.category || 'Article'}</p>
                              </div>
                            </div>
                          )}
                          <div className="p-6">
                            <div className="flex items-center space-x-2 mb-3">
                              {blog.category && (
                                <span className="px-3 py-1 bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-300 text-xs font-medium rounded-full">
                                  {blog.category}
                                </span>
                              )}
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {formatDate(blog.created_at)}
                              </span>
                            </div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 line-clamp-2">
                              <Link href={`/blogs/${blog.slug}`} className="hover:text-primary-300 transition-colors">
                                {blog.title}
                              </Link>
                            </h2>
                            <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
                              {truncateText(blog.excerpt || blog.content || 'No excerpt available')}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 bg-gray-200 dark:bg-secondary-700 rounded-full flex items-center justify-center">
                                  <span className="text-sm font-medium text-gray-900 dark:text-gray-300">
                                    {blog.author?.first_name?.[0]}{blog.author?.last_name?.[0]}
                                  </span>
                                </div>
                                <span className="text-sm text-gray-900 dark:text-gray-300">
                                  {blog.author?.first_name} {blog.author?.last_name}
                                </span>
                              </div>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                                <span className="flex items-center">
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                  {blog.view_count || 0}
                                </span>
                                <span className="flex items-center">
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9 8s9 3.582 9 8z" />
                                  </svg>
                                  {blog.comment_count || 0}
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>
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
                                ? 'bg-blue-600 text-white border-blue-600 dark:bg-primary-500 dark:border-primary-500 dark:text-white'
                                : 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No blogs found</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {searchTerm || selectedCategory || selectedTag 
                    ? searchCriteriaMessage
                    : noBlogsMessage
                  }
                </p>
              </div>
            )}
              </div>

              {/* Sidebar */}
              <div className="lg:w-80 flex-shrink-0">
                <BlogSidebar />
              </div>
            </div>

            {/* Call to Action */}
            {user && (
              <div className="mt-12 text-center">
                <div className="bg-white dark:bg-secondary-800/60 border border-gray-200 dark:border-secondary-700 rounded-lg p-8">
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Share Your Knowledge</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                    Contribute to the educational community by writing informative blogs and sharing valuable insights with students.
                  </p>
                  <Link
                    href="/blogs/create"
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-colors"
                  >
                    Write a Blog Post
                  </Link>
                </div>
              </div>
            )}

            {/* AdSense Placeholder - Footer Banner */}
            <div className="adsense-slot mt-12">
              <div className="h-24 bg-gray-100 dark:bg-secondary-800/30 border border-gray-200 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
                [Advertisement Space - Footer Banner]
              </div>
            </div>
          </div>
        </div>
    </>
  );
}
