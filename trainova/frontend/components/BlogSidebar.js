import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function BlogSidebar() {
  const [popularPosts, setPopularPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPopularPosts();
  }, []);

  const fetchPopularPosts = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs/popular?limit=8`);
      if (response.ok) {
        const data = await response.json();
        setPopularPosts(data.blogs || []);
      }
    } catch (error) {
      console.error('Error fetching popular posts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full lg:w-80 bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-80 bg-gray-800 rounded-lg p-6 border border-gray-700">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">🔥 Popular News</h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm">Trending stories you don't want to miss</p>
      </div>

      {/* Popular Posts List */}
      <div className="space-y-4">
        {popularPosts.map((post, index) => (
          <article key={post.id} className="group">
            <Link href={`/blogs/${post.slug}`} className="block">
              <div className="space-y-2">
                {/* Post Title */}
                <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 text-sm leading-tight">
                  {post.title}
                </h4>
                
                {/* Post Description/Excerpt */}
                {post.excerpt && (
                  <p className="text-gray-600 dark:text-gray-400 text-xs line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                )}
                
                {/* Post Meta */}
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    <span>{new Date(post.published_at || post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </span>
                  
                  {/* Category Badge */}
                  {post.category && (
                    <span className="px-2 py-1 bg-blue-900/50 text-blue-300 rounded-full text-xs">
                      {post.category}
                    </span>
                  )}
                </div>
              </div>
            </Link>
            
            {/* Divider (except for last item) */}
            {index < popularPosts.length - 1 && (
              <div className="pt-4">
                <div className="border-t border-gray-200 dark:border-gray-700"></div>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* View All Link */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <Link 
          href="/blogs" 
          className="block text-center text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 transition-colors text-sm font-medium"
        >
          View All Posts →
        </Link>
      </div>
    </div>
  );
}


