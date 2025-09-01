import Head from 'next/head';
import Link from 'next/link';

export default function Privacy() {
  return (
    <>
      <Head>
        <title>Privacy Policy - TrainovaCampus Educational Platform</title>
        <meta name="description" content="Read TrainovaCampus's Privacy Policy to understand how we collect, use, and protect your personal information on our educational platform." />
        <meta name="keywords" content="Privacy Policy, TrainovaCampus privacy, data protection, user privacy, Ghana education" />
        <meta property="og:title" content="Privacy Policy - TrainovaCampus Educational Platform" />
        <meta property="og:description" content="Learn about our commitment to protecting your privacy and personal information." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://trainovacampus.com/privacy" />
      </Head>

      <div className="bg-secondary-900 min-h-screen">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary-600/20 to-secondary-800/80 border-b border-secondary-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                Privacy Policy
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                Your privacy is important to us. This policy explains how we collect, use, and protect your personal information.
              </p>
              <p className="text-sm text-gray-400 mt-4">
                Last updated: December 2024
              </p>
            </div>
          </div>
        </div>

        {/* AdSense Placeholder - Header Banner */}
        <div className="adsense-slot max-w-7xl mx-auto px-4 py-4">
          <div className="h-24 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
            [Advertisement Space - Header Banner]
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Table of Contents Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-secondary-800/60 border border-secondary-600 rounded-lg p-6 sticky top-8">
                <h3 className="text-lg font-semibold text-white mb-4">Table of Contents</h3>
                <nav className="space-y-2">
                  <a href="#overview" className="block text-gray-300 hover:text-white text-sm">1. Overview</a>
                  <a href="#information-we-collect" className="block text-gray-300 hover:text-white text-sm">2. Information We Collect</a>
                  <a href="#how-we-use-information" className="block text-gray-300 hover:text-white text-sm">3. How We Use Information</a>
                  <a href="#information-sharing" className="block text-gray-300 hover:text-white text-sm">4. Information Sharing</a>
                  <a href="#data-security" className="block text-gray-300 hover:text-white text-sm">5. Data Security</a>
                  <a href="#cookies" className="block text-gray-300 hover:text-white text-sm">6. Cookies & Tracking</a>
                  <a href="#user-rights" className="block text-gray-300 hover:text-white text-sm">7. Your Rights</a>
                  <a href="#children-privacy" className="block text-gray-300 hover:text-white text-sm">8. Children's Privacy</a>
                  <a href="#international-transfers" className="block text-gray-300 hover:text-white text-sm">9. International Transfers</a>
                  <a href="#changes" className="block text-gray-300 hover:text-white text-sm">10. Policy Changes</a>
                  <a href="#contact" className="block text-gray-300 hover:text-white text-sm">11. Contact Us</a>
                </nav>

                {/* AdSense Placeholder - Sidebar */}
                <div className="adsense-slot mt-8">
                  <div className="h-64 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
                    [Advertisement Space - Sidebar]
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="prose prose-lg max-w-none">
                {/* Overview */}
                <section id="overview" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">1. Overview</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                                          TrainovaCampus ("we," "our," or "us") is committed to protecting your privacy and personal information. 
                    This Privacy Policy explains how we collect, use, disclose, and safeguard your information when 
                    you visit our educational platform website and use our services.
                    </p>
                    <p>
                      By accessing or using TrainovaCampus, you agree to the collection and use of information in accordance 
                      with this Privacy Policy. If you do not agree with our policies and practices, please do not use our services.
                    </p>
                    <p>
                      This policy applies to all users of our platform, including students, educators, and visitors from Ghana and internationally.
                    </p>
                  </div>
                </section>

                {/* Information We Collect */}
                <section id="information-we-collect" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">2. Information We Collect</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">2.1 Personal Information</h3>
                      <p className="mb-3">We collect personal information that you voluntarily provide to us when you:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Register for an account (name, email address, username)</li>
                        <li>Complete your profile (educational background, institution)</li>
                        <li>Contact us for support or inquiries</li>
                        <li>Subscribe to our newsletters or notifications</li>
                        <li>Participate in surveys or feedback forms</li>
                        <li>Upload content or projects to our platform</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">2.2 Usage Information</h3>
                      <p className="mb-3">We automatically collect certain information when you use our platform:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>IP address and device information</li>
                        <li>Browser type and version</li>
                        <li>Pages visited and time spent on our platform</li>
                        <li>Quiz performance and learning progress</li>
                        <li>Search queries and content interactions</li>
                        <li>Referring website or application</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">2.3 Educational Data</h3>
                      <p className="mb-3">To provide personalized educational experiences, we collect:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Quiz scores and assessment results</li>
                        <li>Learning preferences and study patterns</li>
                        <li>Course progress and completion status</li>
                        <li>Comments and discussions on educational content</li>
                        <li>Project submissions and academic work</li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* AdSense Placeholder - Mid Content */}
                <div className="adsense-slot my-8">
                  <div className="h-64 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
                    [Advertisement Space - Mid Content Rectangle]
                  </div>
                </div>

                {/* How We Use Information */}
                <section id="how-we-use-information" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">3. How We Use Your Information</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>We use the information we collect for the following purposes:</p>
                    <ul className="list-disc ml-6 space-y-2">
                      <li><strong>Educational Services:</strong> To provide access to educational content, quizzes, and learning resources</li>
                      <li><strong>Personalization:</strong> To customize your learning experience and recommend relevant content</li>
                      <li><strong>Account Management:</strong> To create and manage your user account and profile</li>
                      <li><strong>Communication:</strong> To send you updates, notifications, and respond to your inquiries</li>
                      <li><strong>Platform Improvement:</strong> To analyze usage patterns and improve our services</li>
                      <li><strong>Security:</strong> To protect against fraud, unauthorized access, and maintain platform security</li>
                      <li><strong>Legal Compliance:</strong> To comply with applicable laws and regulations</li>
                      <li><strong>Marketing:</strong> To send you information about new features and educational opportunities (with your consent)</li>
                    </ul>
                  </div>
                </section>

                {/* Information Sharing */}
                <section id="information-sharing" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">4. Information Sharing and Disclosure</h2>
                  <div className="text-gray-300 space-y-6">
                    <p>We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:</p>
                    
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">4.1 Service Providers</h3>
                      <p>We may share information with trusted third-party service providers who assist us in operating our platform, such as:</p>
                      <ul className="list-disc ml-6 space-y-1 mt-2">
                        <li>Cloud hosting and storage providers</li>
                        <li>Email service providers</li>
                        <li>Analytics and performance monitoring services</li>
                        <li>Payment processors (if applicable)</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">4.2 Legal Requirements</h3>
                      <p>We may disclose your information if required by law or if we believe in good faith that such disclosure is necessary to:</p>
                      <ul className="list-disc ml-6 space-y-1 mt-2">
                        <li>Comply with legal obligations or court orders</li>
                        <li>Protect and defend our rights or property</li>
                        <li>Prevent fraud or investigate potential violations</li>
                        <li>Protect the safety of users or the public</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">4.3 Business Transfers</h3>
                      <p>In the event of a merger, acquisition, or sale of assets, user information may be transferred as part of the transaction, with proper notice to users.</p>
                    </div>
                  </div>
                </section>

                {/* Data Security */}
                <section id="data-security" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">5. Data Security</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>We implement appropriate technical and organizational security measures to protect your personal information:</p>
                    <ul className="list-disc ml-6 space-y-2">
                      <li><strong>Encryption:</strong> Data transmission is protected using SSL/TLS encryption</li>
                      <li><strong>Access Controls:</strong> Limited access to personal information on a need-to-know basis</li>
                      <li><strong>Regular Security Audits:</strong> Periodic review of our security practices and systems</li>
                      <li><strong>Secure Storage:</strong> Personal information is stored on secure servers with appropriate safeguards</li>
                      <li><strong>Employee Training:</strong> Staff are trained on data protection and privacy practices</li>
                    </ul>
                    <p className="mt-4">
                      However, please note that no method of transmission over the internet or electronic storage is 100% secure. 
                      We cannot guarantee absolute security but strive to use commercially acceptable means to protect your information.
                    </p>
                  </div>
                </section>

                {/* Cookies */}
                <section id="cookies" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">6. Cookies and Tracking Technologies</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.1 What Are Cookies</h3>
                      <p>Cookies are small data files stored on your device when you visit our website. We use cookies to enhance your browsing experience and provide personalized content.</p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.2 Types of Cookies We Use</h3>
                      <ul className="list-disc ml-6 space-y-2">
                        <li><strong>Essential Cookies:</strong> Required for basic website functionality and security</li>
                        <li><strong>Performance Cookies:</strong> Help us understand how visitors interact with our website</li>
                        <li><strong>Functional Cookies:</strong> Remember your preferences and settings</li>
                        <li><strong>Advertising Cookies:</strong> Used to deliver relevant advertisements (with your consent)</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.3 Managing Cookies</h3>
                      <p>You can control and manage cookies through your browser settings. However, disabling certain cookies may affect the functionality of our platform.</p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.4 Third-Party Services</h3>
                      <p>We may use third-party services for analytics and advertising, including:</p>
                      <ul className="list-disc ml-6 space-y-1 mt-2">
                        <li>Google Analytics for website usage statistics</li>
                        <li>Google AdSense for displaying relevant advertisements</li>
                        <li>Social media plugins for content sharing</li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* User Rights */}
                <section id="user-rights" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">7. Your Rights and Choices</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>You have the following rights regarding your personal information:</p>
                    <ul className="list-disc ml-6 space-y-2">
                      <li><strong>Access:</strong> Request access to your personal information we hold</li>
                      <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
                      <li><strong>Deletion:</strong> Request deletion of your personal information (subject to legal requirements)</li>
                      <li><strong>Portability:</strong> Request a copy of your data in a machine-readable format</li>
                      <li><strong>Objection:</strong> Object to certain uses of your personal information</li>
                      <li><strong>Restriction:</strong> Request restriction of processing under certain circumstances</li>
                      <li><strong>Withdrawal of Consent:</strong> Withdraw consent for data processing where applicable</li>
                    </ul>
                    <p className="mt-4">
                      To exercise these rights, please contact us using the information provided in the "Contact Us" section. 
                      We will respond to your request within a reasonable timeframe and in accordance with applicable laws.
                    </p>
                  </div>
                </section>

                {/* Children's Privacy */}
                <section id="children-privacy" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">8. Children's Privacy</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      Our platform may be used by students under the age of 18. We are committed to protecting the privacy of all users, 
                      including minors, and comply with applicable children's privacy laws.
                    </p>
                    <p>For users under 18:</p>
                    <ul className="list-disc ml-6 space-y-2">
                      <li>We encourage parental involvement in their child's educational activities</li>
                      <li>We collect only information necessary for educational purposes</li>
                      <li>We do not knowingly collect unnecessary personal information from children</li>
                      <li>Parents or guardians can request access to, correction, or deletion of their child's information</li>
                      <li>We do not share children's information with third parties except as outlined in this policy</li>
                    </ul>
                    <p>
                      If you are a parent or guardian and believe we have collected inappropriate information about your child, 
                      please contact us immediately.
                    </p>
                  </div>
                </section>

                {/* International Transfers */}
                <section id="international-transfers" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">9. International Data Transfers</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      Your information may be transferred to and maintained on servers located outside of Ghana. 
                      We ensure that such transfers are conducted in accordance with applicable data protection laws and that 
                      appropriate safeguards are in place to protect your information.
                    </p>
                    <p>
                      When we transfer your personal information internationally, we use appropriate safeguards such as:
                    </p>
                    <ul className="list-disc ml-6 space-y-1">
                      <li>Standard contractual clauses approved by relevant authorities</li>
                      <li>Adequacy decisions for countries with appropriate data protection levels</li>
                      <li>Other legally approved transfer mechanisms</li>
                    </ul>
                  </div>
                </section>

                {/* Changes */}
                <section id="changes" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">10. Changes to This Privacy Policy</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      We may update this Privacy Policy from time to time to reflect changes in our practices, services, 
                      or applicable laws. When we make changes, we will:
                    </p>
                    <ul className="list-disc ml-6 space-y-1">
                      <li>Update the "Last Updated" date at the top of this policy</li>
                      <li>Notify users of significant changes through email or platform notifications</li>
                      <li>Post the updated policy on our website</li>
                      <li>Obtain consent for material changes where required by law</li>
                    </ul>
                    <p>
                      We encourage you to review this Privacy Policy periodically to stay informed about how we protect your information.
                    </p>
                  </div>
                </section>

                {/* Contact */}
                <section id="contact" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">11. Contact Us</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, 
                      please contact us:
                    </p>
                    <div className="bg-secondary-800/60 border border-secondary-600 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-white mb-3">Privacy Contact Information</h3>
                      <div className="space-y-2">
                        <p><strong>Email:</strong> privacy@trainovacampus.gh</p>
                        <p><strong>Subject Line:</strong> Privacy Policy Inquiry</p>
                        <p><strong>Mailing Address:</strong> TrainovaCampus Privacy Team, Accra, Ghana</p>
                        <p><strong>Response Time:</strong> We aim to respond within 30 days</p>
                      </div>
                      <div className="mt-4">
                        <Link href="/contact" className="inline-block px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium transition-colors">
                          Contact Form
                        </Link>
                      </div>
                    </div>
                    <p>
                      For general inquiries not related to privacy, please use our regular <Link href="/contact" className="text-primary-400 hover:text-primary-300">contact page</Link>.
                    </p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>

        {/* AdSense Placeholder - Footer Banner */}
        <div className="adsense-slot max-w-7xl mx-auto px-4 pb-8">
          <div className="h-24 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
            [Advertisement Space - Footer Banner]
          </div>
        </div>
      </div>
    </>
  );
}
