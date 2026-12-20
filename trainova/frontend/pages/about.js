import Head from 'next/head';
import Link from 'next/link';

export default function About() {
  return (
    <>
      <Head>
        <title>About Us - TrainovaCampus Educational Platform</title>
        <meta name="description" content="Learn about TrainovaCampus, Ghana's premier educational platform dedicated to empowering students in Colleges of Education, Nursing Training Colleges, SHS, and JHS with comprehensive learning resources." />
        <meta name="keywords" content="About TrainovaCampus, Ghana education, student platform, educational mission, academic excellence" />
        <meta property="og:title" content="About Us - TrainovaCampus Educational Platform" />
        <meta property="og:description" content="Discover our mission to empower Ghanaian students with quality educational resources and exam preparation materials." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://trainovacampus.com/about" />
      </Head>

      <div className="bg-white dark:bg-secondary-900 min-h-screen">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary-600/20 to-secondary-800/80 dark:from-primary-600/20 dark:to-secondary-800/80 border-b border-gray-200 dark:border-secondary-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                About TrainovaCampus
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Empowering Ghanaian students with comprehensive educational resources, 
                exam preparation, and academic excellence tools since 2024.
              </p>
            </div>
          </div>
        </div>

        {/* AdSense Placeholder - Header Banner */}
        <div className="adsense-slot max-w-7xl mx-auto px-4 py-4">
          <div className="h-24 bg-gray-100 dark:bg-secondary-800/30 border border-gray-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
            [Advertisement Space - Header Banner]
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Our Mission */}
              <section className="mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our Mission</h2>
                <div className="prose prose-lg text-gray-700 dark:text-gray-300 space-y-4">
                  <p>
                    TrainovaCampus is dedicated to transforming the educational landscape in Ghana by providing 
                    accessible, high-quality learning resources tailored specifically for Ghanaian students. 
                    Our platform serves students across various educational levels, from Junior High School (JHS) 
                    to university level, with specialized focus on nursing, teacher training, and professional development.
                  </p>
                  <p>
                    We believe that every student deserves access to excellent educational materials, regardless 
                    of their geographical location or economic background. Through our comprehensive platform, 
                    we aim to bridge the educational gap and empower students to achieve academic excellence.
                  </p>
                  <p>
                    Our mission is to create a supportive learning ecosystem where students can access exam 
                    preparation materials, educational blogs, interactive quizzes, and collaborative project 
                    resources that align with the Ghanaian curriculum and professional standards.
                  </p>
                </div>
              </section>

              {/* AdSense Placeholder - Mid Content */}
              <div className="adsense-slot my-8">
                <div className="h-64 bg-gray-100 dark:bg-secondary-800/30 border border-gray-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
                  [Advertisement Space - Mid Content Rectangle]
                </div>
              </div>

              {/* What We Offer */}
              <section className="mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">What We Offer</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-100 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">📝 Educational Blogs</h3>
                    <p className="text-gray-700  dark:text-gray-300">
                      Comprehensive articles covering various subjects, study tips, career guidance, 
                      and educational insights written by experienced educators and professionals.
                    </p>
                  </div>
                  <div className="bg-gray-100 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">🧠 Interactive Quizzes</h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      Practice tests and quizzes for WASSCE, BECE, GTLE, NMC licensing exams, 
                      and other professional certifications with instant feedback and explanations.
                    </p>
                  </div>
                  <div className="bg-gray-100 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">📚 Project Repository</h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      Access to research projects, case studies, and academic papers that can serve 
                      as references or inspiration for your own academic work.
                    </p>
                  </div>
                  <div className="bg-gray-100  dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">🎓 Scholarship Information</h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      Up-to-date information about scholarships, grants, and funding opportunities 
                      available to Ghanaian students both locally and internationally.
                    </p>
                  </div>
                </div>
              </section>

              {/* Our Story */}
              <section className="mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our Story</h2>
                <div className="prose prose-lg text-gray-700 dark:text-gray-300 space-y-4">
                  <p>
                    TrainovaCampus was founded in 2024 with a vision to democratize quality education in Ghana. 
                    Our founders, passionate educators and technology enthusiasts, recognized the need for 
                    a centralized platform that could serve the diverse educational needs of Ghanaian students.
                  </p>
                  <p>
                    Starting with a focus on exam preparation materials, we have expanded our offerings to 
                    include comprehensive educational content, interactive learning tools, and community 
                    features that connect students across the country. Our platform now serves thousands 
                    of students preparing for various examinations and pursuing academic excellence.
                  </p>
                  <p>
                    We continue to evolve and improve our platform based on user feedback and the changing 
                    needs of the Ghanaian educational system. Our commitment to quality, accessibility, 
                    and student success remains at the core of everything we do.
                  </p>
                </div>
              </section>

              {/* Team & Values */}
              <section className="mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our Values</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-primary-600 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Excellence</h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      We strive for the highest quality in all our educational content and user experience.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-green-600 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Accessibility</h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      Education should be accessible to all students, regardless of their background or location.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-blue-600 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Innovation</h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      We continuously innovate to provide cutting-edge educational technology and methods.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* AdSense Placeholder - Sidebar */}
              <div className="adsense-slot mb-8">
                <div className="h-96 bg-gray-100 dark:bg-secondary-800/30 border border-gray-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
                  [Advertisement Space - Sidebar Skyscraper]
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-gray-100 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Platform Statistics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Active Students</span>
                    <span className="text-primary-600 dark:text-primary-400 font-semibold">5,000+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Educational Resources</span>
                    <span className="text-primary-600 dark:text-primary-400 font-semibold">1,200+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Practice Quizzes</span>
                    <span className="text-primary-600 dark:text-primary-400 font-semibold">500+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Success Stories</span>
                    <span className="text-primary-600 dark:text-primary-400 font-semibold">800+</span>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="bg-gray-100 dark:bg-secondary-800/60 border border-gray-300 dark:border-secondary-600 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white-900 dark:text-white mb-4">Get in Touch</h3>
                <div className="space-y-3">
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    Have questions about our platform or want to contribute educational content?
                  </p>
                  <Link href="/contact" className="inline-block w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white rounded-md text-center font-medium transition-colors">
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AdSense Placeholder - Footer Banner */}
        <div className="adsense-slot max-w-7xl mx-auto px-4 pb-8">
          <div className="h-24 bg-gray-100 dark:bg-secondary-800/30 border border-gray-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-gray-500 dark:text-secondary-400 text-sm">
            [Advertisement Space - Footer Banner]
          </div>
        </div>
      </div>
    </>
  );
}
