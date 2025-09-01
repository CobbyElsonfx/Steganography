import Link from 'next/link';
import Head from 'next/head';

export default function Custom404() {
  return (
    <>
      <Head>
        <title>Page Not Found - Trainova</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
      </Head>

      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
          <div className="max-w-md mx-auto text-center">
            <div className="mb-8">
              <div className="text-6xl font-bold text-blue-600 mb-4">404</div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Page Not Found</h1>
              <p className="text-lg text-gray-600 mb-8">
                Oops! The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
              </p>
            </div>

            <div className="space-y-4">
              <Link
                href="/"
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Go to Homepage
              </Link>
              
              <div className="text-sm text-gray-500">
                Or try one of these pages:
              </div>
              
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/blogs"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Blogs
                </Link>
                <Link
                  href="/quizzes"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Quizzes
                </Link>
                <Link
                  href="/projects"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Projects
                </Link>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}
