import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/router';
import FullScreenLoader from './ui/FullScreenLoader';
import LoadingSpinner from './ui/LoadingSpinner';
import ModeToggle from "../components/mode-toggle"

const Layout = ({ children }) => {
  const { user, userProfile, loading, logout, forceLogout, isAdmin, isContributor, authState } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      console.log('🔄 Layout: Starting logout...');
      await logout();
      setIsMobileMenuOpen(false);
      console.log('✅ Layout: Logout completed');
    } catch (error) {
      console.error('❌ Layout: Logout error:', error);
      // Force close mobile menu even if logout fails
      setIsMobileMenuOpen(false);
    }
  };

  const handleForceLogout = () => {
    console.log('🚨 Layout: Force logout triggered');
    forceLogout();
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Show a minimal loading state in the header while auth is initializing
  // This allows the page content to load while auth is being determined
  const showAuthLoading = loading && !user;

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-secondary-900 dark:text-gray-100">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 dark:bg-secondary-800 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo and main nav */}
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                  🎓 TrainovaCampus
                </Link>
              </div>
              
              {/* Desktop Navigation */}
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link 
                  href="/" 
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    router.pathname === '/' 
                      ? 'border-primary-500 text-gray-900 dark:text-white' 
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:border-secondary-500'
                  }`}
                >
                  Home
                </Link>
                <Link 
                  href="/blogs" 
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    router.pathname.startsWith('/blogs') 
                      ? 'border-primary-500 text-gray-900 dark:text-white' 
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:border-secondary-500'
                  }`}
                >
                  Blogs
                </Link>
                <Link 
                  href="/quizzes" 
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    router.pathname.startsWith('/quizzes') 
                      ? 'border-primary-500 text-gray-900 dark:text-white' 
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:border-secondary-500'
                  }`}
                >
                  Quizzes
                </Link>
                <Link 
                  href="/projects" 
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    router.pathname.startsWith('/projects') 
                      ? 'border-primary-500 text-gray-900 dark:text-white' 
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:border-secondary-500'
                  }`}
                >
                  Projects
                </Link>
                <Link 
                  href={{ pathname: '/blogs', query: { category: 'Scholarships' } }}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    router.query?.category === 'Scholarships' && router.pathname.startsWith('/blogs')
                      ? 'border-primary-500 text-gray-900 dark:text-white' 
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:border-secondary-500'
                  }`}
                >
                  Scholarships
                </Link>
                {isAdmin() && (
                  <Link 
                    href="/admin" 
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      router.pathname.startsWith('/admin') 
                        ? 'border-primary-500 text-gray-900 dark:text-white' 
                        : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:border-secondary-500'
                    }`}
                  >
                    Admin
                  </Link>
                )}
              </div>
            </div>

            {/* Right side - Auth buttons or user menu */}
            <div className="hidden sm:ml-6 sm:flex sm:items-center">
              {showAuthLoading ? (
                <div className="flex items-center space-x-4">
                  <LoadingSpinner
                    size="xs"
                    color="primary-light"
                    variant="inline"
                    label="Loading..."
                    showLabel={true}
                  />
                </div>
              ) : user ? (
                <div className="ml-3 relative">
                  <div className="flex items-center space-x-4">
                    <Link 
                      href="/dashboard" 
                      className="text-gray-700 hover:text-gray-900 dark:text-gray-200 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/profile" 
                      className="text-gray-700 hover:text-gray-900 dark:text-gray-200 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Profile
                    </Link>
                    <ModeToggle />
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500 dark:text-gray-300">
                        {userProfile?.first_name || user.email?.split('@')[0]} {userProfile?.last_name || ''}
                      </span>
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={handleLogout}
                          disabled={authState.isLoggingOut}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out ${
                            authState.isLoggingOut
                              ? 'bg-gray-500 cursor-not-allowed text-white'
                              : 'bg-primary-600 hover:bg-primary-700 text-white'
                          }`}
                        >
                          {authState.isLoggingOut ? 'Logging out...' : 'Logout'}
                        </button>
                        {authState.isLoggingOut && (
                          <button
                            onClick={handleForceLogout}
                            className="px-3 py-1 rounded-md text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition duration-150 ease-in-out"
                          >
                            Force Logout
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link 
                    href="/login" 
                    className="text-gray-700 hover:text-gray-900 dark:text-gray-200 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Login
                  </Link>
                  <Link 
                    href="/register" 
                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out"
                  >
                    Sign Up
                  </Link>
                  <ModeToggle />
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center sm:hidden">
              <button
                onClick={toggleMobileMenu}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
              >
                <span className="sr-only">Open main menu</span>
                {isMobileMenuOpen ? (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden bg-white border-t border-gray-200 dark:bg-secondary-800 dark:border-secondary-700">
            <div className="pt-2 pb-3 space-y-1">
              <Link 
                href="/" 
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  router.pathname === '/' 
                    ? 'bg-gray-100 border-primary-500 text-gray-900 dark:bg-secondary-700 dark:text-white' 
                    : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-secondary-700 dark:hover:border-secondary-600 dark:hover:text-white'
                }`}
                onClick={closeMobileMenu}
              >
                Home
              </Link>
              <Link 
                href="/blogs" 
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  router.pathname.startsWith('/blogs') 
                    ? 'bg-gray-100 border-primary-500 text-gray-900 dark:bg-secondary-700 dark:text-white' 
                    : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-secondary-700 dark:hover:border-secondary-600 dark:hover:text-white'
                }`}
                onClick={closeMobileMenu}
              >
                Blogs
              </Link>
              <Link 
                href="/quizzes" 
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  router.pathname.startsWith('/quizzes') 
                    ? 'bg-gray-100 border-primary-500 text-gray-900 dark:bg-secondary-700 dark:text-white' 
                    : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-secondary-700 dark:hover:border-secondary-600 dark:hover:text-white'
                }`}
                onClick={closeMobileMenu}
              >
                Quizzes
              </Link>
              <Link 
                href="/projects" 
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  router.pathname.startsWith('/projects') 
                    ? 'bg-gray-100 border-primary-500 text-gray-900 dark:bg-secondary-700 dark:text-white' 
                    : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-secondary-700 dark:hover:border-secondary-600 dark:hover:text-white'
                }`}
                onClick={closeMobileMenu}
              >
                Projects
              </Link>
              <Link 
                href={{ pathname: '/blogs', query: { category: 'Scholarships' } }} 
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  router.query?.category === 'Scholarships' && router.pathname.startsWith('/blogs')
                    ? 'bg-gray-100 border-primary-500 text-gray-900 dark:bg-secondary-700 dark:text-white' 
                    : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-secondary-700 dark:hover:border-secondary-600 dark:hover:text-white'
                }`}
                onClick={closeMobileMenu}
              >
                Scholarships
              </Link>
              {isAdmin() && (
                <Link 
                  href="/admin" 
                  className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    router.pathname.startsWith('/admin') 
                      ? 'bg-gray-100 border-primary-500 text-gray-900 dark:bg-secondary-700 dark:text-white' 
                      : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-secondary-700 dark:hover:border-secondary-600 dark:hover:text-white'
                  }`}
                  onClick={closeMobileMenu}
                >
                  Admin
                </Link>
              )}
            </div>
            
            {/* Mobile auth section */}
            <div className="pt-4 pb-3 border-t border-secondary-700">
              {showAuthLoading ? (
                <div className="px-4 py-2">
                  <LoadingSpinner
                    size="xs"
                    color="primary-light"
                    variant="inline"
                    label="Loading..."
                    showLabel={true}
                  />
                </div>
              ) : user ? (
                <div className="space-y-2">
                  <div className="px-4 py-2">
                    <p className="text-base font-medium text-gray-900 dark:text-gray-100">
                      {userProfile?.first_name || user.email?.split('@')[0]} {userProfile?.last_name || ''}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                  </div>
                  <div className="space-y-1">
                    <Link 
                      href="/dashboard" 
                      className="block px-4 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-secondary-700"
                      onClick={closeMobileMenu}
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/profile" 
                      className="block px-4 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-secondary-700"
                      onClick={closeMobileMenu}
                    >
                      Profile
                    </Link>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-4 py-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Theme:</span>
                        <ModeToggle />
                      </div>
                      <button
                        onClick={handleLogout}
                        disabled={authState.isLoggingOut}
                        className={`block w-full text-left px-4 py-2 text-base font-medium rounded-md ${
                          authState.isLoggingOut
                            ? 'bg-gray-500 cursor-not-allowed text-white'
                            : 'text-white bg-primary-600 hover:bg-primary-700'
                        }`}
                      >
                        {authState.isLoggingOut ? 'Logging out...' : 'Logout'}
                      </button>
                      {authState.isLoggingOut && (
                        <button
                          onClick={handleForceLogout}
                          className="block w-full text-left px-4 py-2 text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                        >
                          Force Logout
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <Link 
                    href="/login" 
                    className="block px-4 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-secondary-700"
                    onClick={closeMobileMenu}
                  >
                    Login
                  </Link>
                  <Link 
                    href="/register" 
                    className="block px-4 py-2 text-base font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md"
                    onClick={closeMobileMenu}
                  >
                    Sign Up
                  </Link>
                  <ModeToggle />
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 text-gray-700 border-t border-gray-200 dark:bg-secondary-900 dark:text-gray-200 dark:border-secondary-800">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-lg font-semibold mb-4">🎓 TrainovaCampus</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Empowering Ghanaian students with comprehensive educational resources, 
                exam preparation, and project materials for academic success.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Facebook</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Twitter</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Instagram</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C9.51 2.013 9.865 2 12.315 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 3.807.058h.468c2.456 0 2.784-.011 3.807-.058.975-.045 1.504-.207 1.857-.344.467-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.054.058-1.37.058-3.807v-.468c0-2.456-.011-2.784-.058-3.807-.045-.975-.207-1.504-.344-1.857a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase mb-4">
                Resources
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/blogs" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    Blog Posts
                  </Link>
                </li>
                <li>
                  <Link href="/quizzes" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    Practice Quizzes
                  </Link>
                </li>
                <li>
                  <Link href="/projects" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    Project Repository
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase mb-4">
                Support
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/contact" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-secondary-800">
            <p className="text-gray-500 dark:text-gray-400 text-sm text-center">
              © 2024 TrainovaCampus. All rights reserved. Empowering Ghanaian students for academic excellence.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
