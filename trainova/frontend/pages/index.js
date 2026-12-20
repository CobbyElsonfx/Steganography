import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [trendingBlogs, setTrendingBlogs] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [featuredBlog, setFeaturedBlog] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  
  // Constants for text truncation
  const ellipsis = '...';
  const emptyString = '';

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    let isMounted = true;

    const fetchRecent = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/blogs?limit=6`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setRecentBlogs(data.blogs || []);
            if (!featuredBlog && (data.blogs || []).length > 0) {
              setFeaturedBlog(data.blogs[0]);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching recent blogs:', error);
      }
    };

    const fetchTags = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/blogs/categories-tags`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setTrendingTags((data.tags || []).slice(0, 10));
          }
        }
      } catch (error) {
        console.error('Error fetching tags:', error);
      }
    };

    const fetchTrending = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/blogs/trending?limit=6`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setTrendingBlogs(data.blogs || []);
          }
        }
      } catch (error) {
        console.error('Error fetching trending blogs:', error);
      }
    };

    const fetchSettingsAndFeatured = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/admin/settings`);
        if (res.ok) {
          const data = await res.json();
          const slug = data.settings?.homepage?.featuredBlogSlug;
          if (slug) {
            const blogRes = await fetch(`${apiUrl}/api/blogs/${slug}`);
            if (blogRes.ok) {
              const blogData = await blogRes.json();
              if (isMounted && blogData?.blog) {
                setFeaturedBlog(blogData.blog);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching featured blog:', error);
      }
    };

    const loadData = async () => {
      setIsLoadingData(true);
      try {
        // Fetch all data in parallel
        await Promise.all([
          fetchSettingsAndFeatured(),
          fetchRecent(),
          fetchTags(),
          fetchTrending()
        ]);
      } catch (error) {
        console.error('Error loading page data:', error);
      } finally {
        if (isMounted) {
          setIsLoadingData(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle OAuth redirect if there's a hash fragment
  useEffect(() => {
    const handleOAuthRedirect = async () => {
      const hash = window.location.hash;
      if (hash && hash.includes('access_token')) {
        try {
          // Parse the hash fragment
          const params = new URLSearchParams(hash.substring(1));
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');
          
          if (accessToken) {
            // Set the session manually
            const { error: setSessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken
            });
            
            if (!setSessionError) {
              // Clear the hash from URL
              window.history.replaceState(null, null, window.location.pathname);
              
              // Redirect to dashboard
              router.push('/dashboard');
              return;
            }
          }
        } catch (error) {
          console.error('OAuth redirect error:', error);
        }
      }
    };

    handleOAuthRedirect();
  }, [router]);

  const handleSearch = (e) => {
    e.preventDefault();
    const term = searchTerm.trim();
    if (!term) return;
    router.push(`/blogs?search=${encodeURIComponent(term)}`);
  };

  return (
    <div className="bg-white dark:bg-secondary-900">
      {/* Hero / Access-first */}
      <section className="relative overflow-hidden border-b border-gray-200 dark:border-secondary-800 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-secondary-900 dark:to-secondary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">Find, learn, and publish</h1>
          <p className="mt-3 text-lg text-gray-600 dark:text-gray-300 max-w-2xl">Search articles and access scholarships, quizzes, and projects in one place.</p>

          {/* Universal search */}
          <form onSubmit={handleSearch} className="mt-6">
            <div className="flex rounded-lg overflow-hidden border border-gray-300 dark:border-secondary-700 bg-white dark:bg-secondary-800">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search articles, topics, or scholarships"
                className="w-full px-4 py-3 bg-white dark:bg-secondary-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none"
              />
              <button type="submit" className="px-5 bg-primary-600 hover:bg-primary-700 text-white font-medium">Search</button>
        </div>
          </form>

          {/* Quick Access */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <Link href="/blogs" className="block text-center px-3 py-3 rounded-md bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700 border border-gray-300 dark:border-secondary-700 text-gray-900 dark:text-gray-100 text-sm">Blogs</Link>
            <Link href={{ pathname: '/blogs', query: { category: 'Scholarships' } }} className="block text-center px-3 py-3 rounded-md bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700 border border-gray-300 dark:border-secondary-700 text-gray-900 dark:text-gray-100 text-sm">Scholarships</Link>
            <Link href="/quizzes" className="block text-center px-3 py-3 rounded-md bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700 border border-gray-300 dark:border-secondary-700 text-gray-900 dark:text-gray-100 text-sm">Quizzes</Link>
            <Link href="/projects" className="block text-center px-3 py-3 rounded-md bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700 border border-gray-300 dark:border-secondary-700 text-gray-900 dark:text-gray-100 text-sm">Projects</Link>
            <Link href={{ pathname: '/blogs', query: { category: 'Categories' } }} className="block text-center px-3 py-3 rounded-md bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700 border border-gray-300 dark:border-secondary-700 text-gray-900 dark:text-gray-100 text-sm">Categories</Link>
            {user && (
              <Link href="/dashboard" className="block text-center px-3 py-3 rounded-md bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700 border border-gray-300 dark:border-secondary-700 text-gray-900 dark:text-gray-100 text-sm">My Dashboard</Link>
              )}
            </div>

          {/* Trending tags */}
          {isLoadingData ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="px-2 py-1 rounded bg-gray-200 dark:bg-secondary-800 border border-gray-300 dark:border-secondary-700 text-gray-500 dark:text-gray-400 text-xs animate-pulse">
                  Loading...
                </div>
              ))}
            </div>
          ) : trendingTags.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {trendingTags.map((tag) => (
                <Link key={tag} href={{ pathname: '/blogs', query: { tag } }} className="px-2 py-1 rounded bg-white dark:bg-secondary-800 border border-gray-300 dark:border-secondary-700 text-gray-700 dark:text-gray-200 text-xs hover:bg-gray-50 dark:hover:bg-secondary-700">#{tag}</Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      

      {/* Compelling CTA Section - Motivational Questions */}
      <section className="py-16 bg-gradient-to-r from-primary-600/20 to-gray-100 dark:to-secondary-800/80 border-y border-gray-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Ready to Achieve Your Goals?</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">Take the first step towards academic success with our comprehensive exam preparation</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* GTLE CTA */}
            <div className="bg-white/80 dark:bg-secondary-800/80 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary-600 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Do you want to pass your GTLE?</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Access comprehensive Teacher Licensure practice questions and study materials</p>
              <Link href={{ pathname: '/quizzes', query: { category: 'College of Education Licensure Exams (Teacher Licensure Examination – GTLE)' } }} className="inline-block w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium transition-colors">
                Start GTLE Practice
              </Link>
            </div>

            {/* WASSCE CTA */}
            <div className="bg-white/80 dark:bg-secondary-800/80 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-600 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">How to pass WASSCE?</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Discover proven strategies and practice with authentic WASSCE questions</p>
              <Link href={{ pathname: '/quizzes', query: { category: 'WASSCE (West African Senior School Certificate Examination)' } }} className="inline-block w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors">
                Explore WASSCE Prep
              </Link>
            </div>

            {/* NMC CTA */}
            <div className="bg-white/80 dark:bg-secondary-800/80 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors">
              <div className="w-16 h-16 mx-auto mb-4 bg-pink-600 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Ready for NMC Licensing?</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Master nursing concepts with our comprehensive Ghana NMC exam preparation</p>
              <Link href={{ pathname: '/quizzes', query: { category: 'Ghana Nursing and Midwifery Council (NMC) Licensing Exams' } }} className="inline-block w-full px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-md font-medium transition-colors">
                Begin NMC Prep
              </Link>
            </div>

            {/* BECE CTA */}
            <div className="bg-white/80 dark:bg-secondary-800/80 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-600 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Ace your BECE?</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Build confidence with our targeted Basic Education Certificate practice materials</p>
              <Link href={{ pathname: '/quizzes', query: { category: 'BECE (Basic Education Certificate Examination)' } }} className="inline-block w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors">
                Start BECE Practice
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured article with quick links */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {isLoadingData ? (
              <div className="block overflow-hidden rounded-lg border border-gray-300 dark:border-secondary-700 bg-white dark:bg-secondary-800 animate-pulse">
                <div className="w-full h-72 bg-gray-200 dark:bg-secondary-700"></div>
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                    <div className="h-4 w-16 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                  </div>
                  <div className="h-8 w-3/4 bg-gray-200 dark:bg-secondary-700 rounded mb-3"></div>
                  <div className="h-4 w-full bg-gray-200 dark:bg-secondary-700 rounded mb-2"></div>
                  <div className="h-4 w-2/3 bg-gray-200 dark:bg-secondary-700 rounded mb-4"></div>
                  <div className="h-8 w-32 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                </div>
              </div>
            ) : featuredBlog ? (
              <Link href={`/blogs/${featuredBlog.slug}`} className="block overflow-hidden rounded-lg border border-gray-300 dark:border-secondary-700 bg-white dark:bg-secondary-800 hover:bg-gray-50 dark:hover:bg-secondary-700/50 transition-colors">
                {featuredBlog.featured_image && (
                  <img
                    src={featuredBlog.featured_image}
                    alt={featuredBlog.title}
                    className="w-full h-72 object-cover"
                    onError={(e)=>{e.currentTarget.style.display='none'}}
                  />
                )}
                <div className="p-6">
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-2">
                    {featuredBlog.category && (
                      <span className="px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-300">{featuredBlog.category}</span>
                    )}
                    <span>{new Date(featuredBlog.published_at || featuredBlog.created_at).toLocaleDateString()}</span>
                </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-3 hover:text-primary-600 dark:hover:text-primary-300">{featuredBlog.title}</h2>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">{(featuredBlog.excerpt || featuredBlog.content || '').slice(0, 220)}{(featuredBlog.excerpt||featuredBlog.content||'').length>220?ellipsis:emptyString}</p>
                  <div className="inline-block px-5 py-2 rounded-md bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium">Read full story</div>
                </div>
              </Link>
            ) : (
              <div className="block overflow-hidden rounded-lg border border-gray-300 dark:border-secondary-700 bg-white dark:bg-secondary-800 p-6 text-center">
                <p className="text-gray-500 dark:text-gray-400">No featured article available</p>
              </div>
            )}
            </div>
          <aside>
            <div className="rounded-lg border border-gray-300 dark:border-secondary-700 bg-white dark:bg-secondary-800 p-4">
              <h3 className="text-gray-900 dark:text-white font-semibold mb-3">Quick links</h3>
              <div className="space-y-2">
                <Link href={{ pathname: '/quizzes', query: { category: 'Ghana Nursing and Midwifery Council (NMC) Licensing Exams' } }} className="block px-3 py-2 rounded-md bg-gray-100 dark:bg-secondary-700 hover:bg-gray-200 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm">NMC Licensing (Ghana)</Link>
                <Link href={{ pathname: '/quizzes', query: { category: 'WASSCE (West African Senior School Certificate Examination)' } }} className="block px-3 py-2 rounded-md bg-gray-100 dark:bg-secondary-700 hover:bg-gray-200 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm">WASSCE Quizzes</Link>
                <Link href={{ pathname: '/quizzes', query: { category: 'BECE (Basic Education Certificate Examination)' } }} className="block px-3 py-2 rounded-md bg-gray-100 dark:bg-secondary-700 hover:bg-gray-200 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm">BECE Quizzes</Link>
                <Link href={{ pathname: '/quizzes', query: { category: 'College of Education Licensure Exams (Teacher Licensure Examination – GTLE)' } }} className="block px-3 py-2 rounded-md bg-primary-600 hover:bg-primary-700 text-white text-sm">GTLE (Teacher Licensure)</Link>
                <Link href="/quizzes" className="block px-3 py-2 rounded-md bg-gray-100 dark:bg-secondary-700 hover:bg-gray-200 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm">Trending Quizzes</Link>
                <Link href="/projects" className="block px-3 py-2 rounded-md bg-gray-100 dark:bg-secondary-700 hover:bg-gray-200 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm">Project Repository</Link>
                <Link href={{ pathname: '/blogs', query: { category: 'Scholarships' } }} className="block px-3 py-2 rounded-md bg-gray-100 dark:bg-secondary-700 hover:bg-gray-200 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm">Scholarships & Funding</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Educational Quotes Section */}
      <section className="py-16 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-secondary-800 dark:to-secondary-900 border-y border-gray-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Words of Inspiration</h2>
            <p className="text-gray-600 dark:text-gray-300">Let these powerful quotes fuel your educational journey</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="relative p-8 bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg hover:bg-gray-50 dark:hover:bg-secondary-800/80 transition-colors">
              <svg className="absolute top-4 left-4 w-8 h-8 text-primary-500 dark:text-primary-400 opacity-50" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
              </svg>
              <blockquote className="text-gray-900 dark:text-white text-lg font-medium mb-4 pl-8">
                "Education is the most powerful weapon which you can use to change the world."
              </blockquote>
              <cite className="text-primary-600 dark:text-primary-300 text-sm font-medium pl-8">- Nelson Mandela</cite>
            </div>

            <div className="relative p-8 bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg hover:bg-gray-50 dark:hover:bg-secondary-800/80 transition-colors">
              <svg className="absolute top-4 left-4 w-8 h-8 text-primary-500 dark:text-primary-400 opacity-50" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
              </svg>
              <blockquote className="text-gray-900 dark:text-white text-lg font-medium mb-4 pl-8">
                "The beautiful thing about learning is that no one can take it away from you."
              </blockquote>
              <cite className="text-primary-600 dark:text-primary-300 text-sm font-medium pl-8">- B.B. King</cite>
            </div>

            <div className="relative p-8 bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg hover:bg-gray-50 dark:hover:bg-secondary-800/80 transition-colors">
              <svg className="absolute top-4 left-4 w-8 h-8 text-primary-500 dark:text-primary-400 opacity-50" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
              </svg>
              <blockquote className="text-gray-900 dark:text-white text-lg font-medium mb-4 pl-8">
                "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice."
              </blockquote>
              <cite className="text-primary-600 dark:text-primary-300 text-sm font-medium pl-8">- Pelé</cite>
            </div>
          </div>
        </div>
      </section>

      {/* Recent posts */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Articles</h2>
            <Link href="/blogs" className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">View all</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoadingData ? (
                [...Array(6)].map((_, i) => (
                  <div key={i} className="block bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 rounded-lg overflow-hidden animate-pulse">
                    <div className="w-full h-40 bg-gray-200 dark:bg-secondary-700"></div>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-4 w-16 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                        <div className="h-4 w-12 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                      </div>
                      <div className="h-5 w-3/4 bg-gray-200 dark:bg-secondary-700 rounded mb-2"></div>
                      <div className="h-4 w-full bg-gray-200 dark:bg-secondary-700 rounded mb-1"></div>
                      <div className="h-4 w-2/3 bg-gray-200 dark:bg-secondary-700 rounded mb-3"></div>
                      <div className="flex items-center justify-between">
                        <div className="h-3 w-20 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                        <div className="flex gap-4">
                          <div className="h-3 w-8 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                          <div className="h-3 w-8 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : recentBlogs.length > 0 ? (
                recentBlogs.map((blog) => (
                  <Link key={blog.id} href={`/blogs/${blog.slug}`} className="block bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 rounded-lg overflow-hidden hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors">
                      {blog.featured_image ? (
                      <img src={blog.featured_image} alt={blog.title} className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.style.display='none'}} />
                    ) : null}
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        {blog.category && (
                          <span className="px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-300 text-xs">{blog.category}</span>
                        )}
                        <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(blog.created_at).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 hover:text-primary-600 dark:hover:text-primary-300">{blog.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-3">{(blog.excerpt || blog.content || '').slice(0, 150)}{(blog.excerpt||blog.content||'').length>150?ellipsis:emptyString}</p>
                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>{blog.author?.first_name} {blog.author?.last_name}</span>
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>{blog.view_count||0}</span>
                          <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>{blog.comment_count||0}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-8">
                  <p>No recent articles available.</p>
                </div>
              )}
          </div>
        </div>
      </section>


      {/* Trending Stories - compact row above footer */}
      <section className="py-10 border-t border-gray-200 dark:border-secondary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Trending Stories</h2>
            <Link href="/blogs" className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">Explore blogs</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {isLoadingData ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-md bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 animate-pulse">
                  <div className="w-20 h-20 rounded bg-gray-200 dark:bg-secondary-700"></div>
                  <div className="min-w-0 flex-1">
                    <div className="h-4 w-3/4 bg-gray-200 dark:bg-secondary-700 rounded mb-2"></div>
                    <div className="h-3 w-full bg-gray-200 dark:bg-secondary-700 rounded mb-1"></div>
                    <div className="h-3 w-2/3 bg-gray-200 dark:bg-secondary-700 rounded mb-2"></div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-16 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                      <div className="h-3 w-12 bg-gray-200 dark:bg-secondary-700 rounded"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : trendingBlogs.length > 0 ? (
              trendingBlogs.map((blog) => (
                <Link key={blog.id} href={`/blogs/${blog.slug}`} className="flex items-center gap-3 p-3 rounded-md bg-white dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-700 hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors">
                  {blog.featured_image ? (
                    <img src={blog.featured_image} alt={blog.title} className="w-20 h-20 object-cover rounded" onError={(e)=>{e.currentTarget.style.display='none'}} />
                  ) : (
                    <div className="w-20 h-20 rounded bg-gray-200 dark:bg-secondary-700 flex items-center justify-center text-gray-500 dark:text-secondary-400 text-xs">No image</div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate hover:text-primary-600 dark:hover:text-primary-300">{blog.title}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2 mt-1">{(blog.excerpt || blog.content || '').slice(0, 120)}{(blog.excerpt||blog.content||'').length>120?ellipsis:emptyString}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                      {blog.category && <span className="px-1.5 py-0.5 rounded bg-primary-500/10 text-primary-600 dark:text-primary-300">{blog.category}</span>}
                      <span>{new Date(blog.published_at || blog.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-8">
                <p>No trending stories available.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Community & Social Media Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600/10 to-blue-600/10 border-y border-gray-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Join Our Learning Community</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">Connect with fellow students, get instant help, and stay updated with the latest educational content</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* WhatsApp Group */}
            <div className="bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors group">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.485 3.515"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Join WhatsApp Group</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Get instant study tips, exam updates, and connect with study partners</p>
              <a href="https://wa.me/message/YOUR_WHATSAPP_GROUP_LINK" target="_blank" rel="noopener noreferrer" className="inline-block w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors">
                Join WhatsApp
              </a>
            </div>

            {/* Telegram Group */}
            <div className="bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors group">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Telegram Channel</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Access exclusive content, past questions, and real-time study sessions</p>
              <a href="https://t.me/your_telegram_channel" target="_blank" rel="noopener noreferrer" className="inline-block w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md font-medium transition-colors">
                Join Telegram
              </a>
            </div>

            {/* Social Media Follow */}
            <div className="bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors group">
              <div className="w-16 h-16 mx-auto mb-4 bg-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Follow on Social Media</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Stay updated with educational tips, motivation, and success stories</p>
              <div className="flex gap-2">
                <a href="https://facebook.com/your_page" target="_blank" rel="noopener noreferrer" className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors">
                  Facebook
                </a>
                <a href="https://twitter.com/your_handle" target="_blank" rel="noopener noreferrer" className="flex-1 px-3 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-md text-sm font-medium transition-colors">
                  Twitter
                </a>
              </div>
            </div>

            {/* Study Groups */}
            <div className="bg-white/60 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors group">
              <div className="w-16 h-16 mx-auto mb-4 bg-orange-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Study Groups</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">Join subject-specific study groups and collaborative learning sessions</p>
              <Link href="/register" className="inline-block w-full px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-md font-medium transition-colors">
                Find Groups
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal CTA */}
      <div className="py-12 border-t border-gray-200 dark:border-secondary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ready to learn, share, and grow?</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Join thousands of students using Trainova every day.</p>
            <div className="mt-4 flex gap-3">
              {user ? (
                <Link href="/dashboard" className="px-4 py-2 rounded-md bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium">Open Dashboard</Link>
              ) : (
                <>
                  <Link href="/register" className="px-4 py-2 rounded-md bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium">Get Started</Link>
                  <Link href="/login" className="px-4 py-2 rounded-md bg-gray-200 dark:bg-secondary-700 hover:bg-gray-300 dark:hover:bg-secondary-600 text-gray-900 dark:text-gray-100 text-sm font-medium">Sign In</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="pb-6" />
    </div>
  );
}
