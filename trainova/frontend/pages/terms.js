import Head from 'next/head';
import Link from 'next/link';

export default function Terms() {
  // Constants for text
  const termsDescription = 'Please read these terms carefully before using our educational platform. These terms govern your use of Trainova\'s services.';
  const lastUpdated = 'Last updated: December 2024';
  
  return (
    <>
      <Head>
        <title>Terms of Service - TrainovaCampus Educational Platform</title>
        <meta name="description" content="Read TrainovaCampus's Terms of Service to understand the rules and guidelines for using our educational platform safely and effectively." />
        <meta name="keywords" content="Terms of Service, TrainovaCampus terms, user agreement, platform rules, Ghana education" />
        <meta property="og:title" content="Terms of Service - TrainovaCampus Educational Platform" />
        <meta property="og:description" content="Understand the terms and conditions for using our educational platform." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://trainovacampus.com/terms" />
      </Head>

      <div className="bg-secondary-900 min-h-screen">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary-600/20 to-secondary-800/80 border-b border-secondary-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                Terms of Service
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                {termsDescription}
              </p>
              <p className="text-sm text-gray-400 mt-4">
                {lastUpdated}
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
                  <a href="#acceptance" className="block text-gray-300 hover:text-white text-sm">1. Acceptance of Terms</a>
                  <a href="#description" className="block text-gray-300 hover:text-white text-sm">2. Service Description</a>
                  <a href="#user-accounts" className="block text-gray-300 hover:text-white text-sm">3. User Accounts</a>
                  <a href="#acceptable-use" className="block text-gray-300 hover:text-white text-sm">4. Acceptable Use</a>
                  <a href="#content-guidelines" className="block text-gray-300 hover:text-white text-sm">5. Content Guidelines</a>
                  <a href="#intellectual-property" className="block text-gray-300 hover:text-white text-sm">6. Intellectual Property</a>
                  <a href="#user-content" className="block text-gray-300 hover:text-white text-sm">7. User Content</a>
                  <a href="#privacy" className="block text-gray-300 hover:text-white text-sm">8. Privacy</a>
                  <a href="#disclaimers" className="block text-gray-300 hover:text-white text-sm">9. Disclaimers</a>
                  <a href="#limitation-liability" className="block text-gray-300 hover:text-white text-sm">10. Limitation of Liability</a>
                  <a href="#termination" className="block text-gray-300 hover:text-white text-sm">11. Termination</a>
                  <a href="#governing-law" className="block text-gray-300 hover:text-white text-sm">12. Governing Law</a>
                  <a href="#changes" className="block text-gray-300 hover:text-white text-sm">13. Changes to Terms</a>
                  <a href="#contact" className="block text-gray-300 hover:text-white text-sm">14. Contact Information</a>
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
                {/* Acceptance */}
                <section id="acceptance" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">1. Acceptance of Terms</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                                          Welcome to TrainovaCampus ("we," "our," or "us"). These Terms of Service ("Terms") govern your use of our 
                    educational platform website located at trainovacampus.gh (the "Service") operated by TrainovaCampus.
                    </p>
                    <p>
                      By accessing or using our Service, you agree to be bound by these Terms. If you disagree with any 
                      part of these terms, then you may not access the Service.
                    </p>
                    <p>
                      These Terms apply to all visitors, users, and others who access or use the Service, including 
                      students, educators, and contributors.
                    </p>
                    <div className="bg-yellow-600/20 border border-yellow-600 rounded-lg p-4">
                      <p className="text-yellow-400 font-semibold mb-2">Important Notice:</p>
                      <p className="text-yellow-300">
                        If you are under 18 years of age, you must have your parent or guardian read and agree to these 
                        Terms on your behalf before you can use our Service.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Service Description */}
                <section id="description" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">2. Description of Service</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      TrainovaCampus is an educational platform designed to serve Ghanaian students across various educational levels. 
                      Our Service includes:
                    </p>
                    <ul className="list-disc ml-6 space-y-2">
                      <li>Educational blog posts and articles</li>
                      <li>Interactive quizzes and practice tests</li>
                      <li>Project repository and academic resources</li>
                      <li>Scholarship information and opportunities</li>
                      <li>Community features and discussion forums</li>
                      <li>Progress tracking and performance analytics</li>
                      <li>User profiles and personalized content</li>
                    </ul>
                    <p>
                      We reserve the right to modify, suspend, or discontinue any part of our Service at any time, with or without notice.
                    </p>
                  </div>
                </section>

                {/* User Accounts */}
                <section id="user-accounts" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">3. User Accounts</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">3.1 Account Creation</h3>
                      <p>To access certain features of our Service, you must register for an account. When creating an account, you must provide accurate, complete, and current information.</p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">3.2 Account Security</h3>
                      <p>You are responsible for:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Maintaining the confidentiality of your account credentials</li>
                        <li>All activities that occur under your account</li>
                        <li>Notifying us immediately of any unauthorized use</li>
                        <li>Ensuring your contact information remains up to date</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">3.3 Account Termination</h3>
                      <p>
                        You may terminate your account at any time by contacting us. We may terminate or suspend your 
                        account immediately, without prior notice, for conduct that we believe violates these Terms or is harmful to other users.
                      </p>
                    </div>
                  </div>
                </section>

                {/* AdSense Placeholder - Mid Content */}
                <div className="adsense-slot my-8">
                  <div className="h-64 bg-secondary-800/30 border border-secondary-700 rounded-lg flex items-center justify-center text-secondary-400 text-sm">
                    [Advertisement Space - Mid Content Rectangle]
                  </div>
                </div>

                {/* Acceptable Use */}
                <section id="acceptable-use" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">4. Acceptable Use Policy</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">4.1 Permitted Uses</h3>
                      <p>You may use our Service for lawful educational purposes, including:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Accessing educational content and resources</li>
                        <li>Participating in quizzes and assessments</li>
                        <li>Sharing educational content and projects</li>
                        <li>Engaging in constructive discussions</li>
                        <li>Connecting with other students and educators</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">4.2 Prohibited Uses</h3>
                      <p>You agree not to use our Service for any of the following prohibited activities:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Violating any local, state, national, or international law or regulation</li>
                        <li>Harassing, intimidating, or discriminating against other users</li>
                        <li>Uploading or sharing inappropriate, offensive, or harmful content</li>
                        <li>Attempting to gain unauthorized access to our systems</li>
                        <li>Distributing malware, viruses, or other malicious software</li>
                        <li>Engaging in academic dishonesty or cheating</li>
                        <li>Spamming or sending unsolicited commercial communications</li>
                        <li>Impersonating other individuals or entities</li>
                        <li>Collecting personal information about other users</li>
                        <li>Using automated scripts or bots to access our Service</li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Content Guidelines */}
                <section id="content-guidelines" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">5. Content Guidelines</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">5.1 Educational Content Standards</h3>
                      <p>All content on our platform must meet educational standards and be:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Accurate and factual</li>
                        <li>Relevant to educational purposes</li>
                        <li>Respectful and appropriate for all age groups</li>
                        <li>Original or properly attributed</li>
                        <li>Free from plagiarism</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">5.2 Prohibited Content</h3>
                      <p>The following types of content are strictly prohibited:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Adult or sexually explicit material</li>
                        <li>Violence, hate speech, or discriminatory content</li>
                        <li>Copyrighted material without proper authorization</li>
                        <li>False or misleading information</li>
                        <li>Content promoting illegal activities</li>
                        <li>Personal information of others without consent</li>
                        <li>Commercial advertisements or spam</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">5.3 Content Moderation</h3>
                      <p>
                        We reserve the right to review, modify, or remove any content that violates these guidelines. 
                        Content moderation may be performed automatically or manually by our team.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Intellectual Property */}
                <section id="intellectual-property" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">6. Intellectual Property Rights</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.1 Our Content</h3>
                      <p>
                        The Service and its original content, features, and functionality are and will remain the exclusive 
                        property of Trainova and its licensors. The Service is protected by copyright, trademark, and other laws.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.2 Trademarks</h3>
                      <p>
                        Trainova, our logo, and other marks used on our Service are trademarks of Trainova. 
                        You may not use our trademarks without our prior written consent.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.3 Third-Party Content</h3>
                      <p>
                        Our Service may contain content owned by third parties. Such content remains the property of its respective owners 
                        and is used with permission or under applicable fair use provisions.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">6.4 DMCA Notice</h3>
                      <p>
                        If you believe that content on our Service infringes your copyright, please contact us with a detailed 
                        DMCA notice including the required information specified by law.
                      </p>
                    </div>
                  </div>
                </section>

                {/* User Content */}
                <section id="user-content" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">7. User-Generated Content</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">7.1 Your Content Rights</h3>
                      <p>
                        You retain ownership of any intellectual property rights that you hold in content you submit to our Service. 
                        However, by posting content, you grant us certain rights as outlined below.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">7.2 License Grant</h3>
                      <p>By posting content to our Service, you grant Trainova a non-exclusive, royalty-free, worldwide license to:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Use, reproduce, and display your content on our platform</li>
                        <li>Distribute your content to other users as part of our educational services</li>
                        <li>Create derivative works for educational purposes</li>
                        <li>Promote and market our educational services using your content</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">7.3 Content Responsibility</h3>
                      <p>
                        You are solely responsible for the content you post and represent that you have all necessary rights 
                        to grant the license described above. You agree to indemnify us against any claims arising from your content.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">7.4 Content Removal</h3>
                      <p>
                        We may remove any user content that violates these Terms or for any other reason at our sole discretion. 
                        You can also request removal of your content by contacting us.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Privacy */}
                <section id="privacy" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">8. Privacy and Data Protection</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your information when you use our Service.
                    </p>
                    <p>
                      By using our Service, you consent to the collection and use of your information in accordance with our Privacy Policy.
                    </p>
                    <p>
                      Please review our <Link href="/privacy" className="text-primary-400 hover:text-primary-300">Privacy Policy</Link> for detailed information about our data practices.
                    </p>
                    <div className="bg-blue-600/20 border border-blue-600 rounded-lg p-4">
                      <p className="text-blue-400 font-semibold mb-2">Data Protection Rights:</p>
                      <p className="text-blue-300">
                        You have rights regarding your personal data, including access, correction, deletion, and portability. 
                        Contact us to exercise these rights.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Disclaimers */}
                <section id="disclaimers" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">9. Disclaimers</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">9.1 Educational Content</h3>
                      <p>
                        Our educational content is provided for informational and learning purposes only. While we strive for accuracy, 
                        we do not guarantee that all content is error-free, complete, or current.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">9.2 No Professional Advice</h3>
                      <p>
                        Content on our platform should not be considered as professional, medical, legal, or financial advice. 
                        Always consult with qualified professionals for specific guidance.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">9.3 Third-Party Content</h3>
                      <p>
                        We are not responsible for the accuracy, completeness, or reliability of third-party content, 
                        websites, or services linked to or referenced on our platform.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">9.4 Service Availability</h3>
                      <p>
                        We do not guarantee that our Service will be available at all times. We may experience downtime 
                        for maintenance, updates, or technical issues.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Limitation of Liability */}
                <section id="limitation-liability" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">10. Limitation of Liability</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      To the fullest extent permitted by applicable law, Trainova shall not be liable for any indirect, 
                      incidental, special, consequential, or punitive damages, including but not limited to:
                    </p>
                    <ul className="list-disc ml-6 space-y-1">
                      <li>Loss of profits, data, or use</li>
                      <li>Business interruption</li>
                      <li>Cost of substitute services</li>
                      <li>Personal injury or property damage</li>
                      <li>Academic or professional consequences</li>
                    </ul>
                    <p>
                      Our total liability to you for any claim arising from or related to these Terms or our Service 
                      shall not exceed the amount paid by you to us in the twelve months preceding the claim.
                    </p>
                    <div className="bg-red-600/20 border border-red-600 rounded-lg p-4">
                      <p className="text-red-400 font-semibold mb-2">Important Legal Notice:</p>
                      <p className="text-red-300">
                        Some jurisdictions do not allow the exclusion or limitation of certain damages. 
                        In such jurisdictions, our liability will be limited to the maximum extent permitted by law.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Termination */}
                <section id="termination" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">11. Termination</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">11.1 Termination by You</h3>
                      <p>
                        You may terminate these Terms at any time by discontinuing your use of the Service and 
                        deleting your account through your account settings or by contacting us.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">11.2 Termination by Us</h3>
                      <p>We may terminate or suspend your account and access to the Service immediately if you:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Violate any provision of these Terms</li>
                        <li>Engage in prohibited activities</li>
                        <li>Post inappropriate or harmful content</li>
                        <li>Fail to comply with applicable laws</li>
                        <li>Create risk for other users or our platform</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">11.3 Effect of Termination</h3>
                      <p>Upon termination:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>Your right to use the Service ceases immediately</li>
                        <li>Your account and profile will be deactivated</li>
                        <li>Your content may be removed from the platform</li>
                        <li>Certain provisions of these Terms will survive termination</li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Governing Law */}
                <section id="governing-law" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">12. Governing Law and Dispute Resolution</h2>
                  <div className="text-gray-300 space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">12.1 Governing Law</h3>
                      <p>
                        These Terms shall be governed by and construed in accordance with the laws of Ghana, 
                        without regard to its conflict of law provisions.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">12.2 Jurisdiction</h3>
                      <p>
                        Any disputes arising from these Terms or your use of the Service shall be resolved in the 
                        competent courts of Ghana, and you consent to the jurisdiction of such courts.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white mb-3">12.3 Alternative Dispute Resolution</h3>
                      <p>
                        Before pursuing formal legal action, we encourage you to contact us to seek an informal resolution. 
                        We are committed to resolving disputes fairly and promptly.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Changes */}
                <section id="changes" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">13. Changes to Terms</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      We reserve the right to modify or replace these Terms at any time. When we make changes, we will:
                    </p>
                    <ul className="list-disc ml-6 space-y-1">
                      <li>Update the "Last Updated" date at the top of these Terms</li>
                      <li>Notify users of significant changes via email or platform notifications</li>
                      <li>Post the updated Terms on our website</li>
                      <li>Provide a reasonable notice period for material changes</li>
                    </ul>
                    <p>
                      Your continued use of the Service after any such changes constitutes your acceptance of the new Terms. 
                      If you do not agree to the updated Terms, you must stop using the Service.
                    </p>
                  </div>
                </section>

                {/* Contact */}
                <section id="contact" className="mb-12">
                  <h2 className="text-3xl font-bold text-white mb-6">14. Contact Information</h2>
                  <div className="text-gray-300 space-y-4">
                    <p>
                      If you have any questions about these Terms of Service, please contact us:
                    </p>
                    <div className="bg-secondary-800/60 border border-secondary-600 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-white mb-3">Legal Contact Information</h3>
                      <div className="space-y-2">
                        <p><strong>Email:</strong> legal@trainovacampus.gh</p>
                        <p><strong>Subject Line:</strong> Terms of Service Inquiry</p>
                        <p><strong>Mailing Address:</strong> TrainovaCampus Legal Team, Accra, Ghana</p>
                        <p><strong>Response Time:</strong> We aim to respond within 5 business days</p>
                      </div>
                      <div className="mt-4">
                        <Link href="/contact" className="inline-block px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium transition-colors">
                          General Contact Form
                        </Link>
                      </div>
                    </div>
                    <p>
                      For non-legal inquiries, please use our regular <Link href="/contact" className="text-primary-400 hover:text-primary-300">contact page</Link>.
                    </p>
                  </div>
                </section>

                {/* Acknowledgment */}
                <div className="bg-primary-600/20 border border-primary-600 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-3">Acknowledgment</h3>
                  <p className="text-primary-300">
                    By using TrainovaCampus, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. 
                    These Terms constitute the entire agreement between you and TrainovaCampus regarding your use of the Service.
                  </p>
                </div>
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
