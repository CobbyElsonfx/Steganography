// AdSense Usage Example for Trainova Educational Platform
// This file demonstrates how to use the AdSense components

import React from 'react';
import { 
  AdSenseScript,
  HeaderBannerAd,
  SidebarRectangleAd,
  SidebarSkyscraperAd,
  InArticleAd,
  FooterBannerAd,
  MobileBannerAd,
  ResponsiveDisplayAd
} from './AdSenseComponents';

// Example layout component showing how to integrate AdSense
const ExampleLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Load AdSense script once at the top level */}
      <AdSenseScript />
      
      {/* Header with banner ad */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Trainova Educational Platform
            </h1>
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                Courses
              </a>
              <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                About
              </a>
            </nav>
          </div>
        </div>
        
        {/* Header Banner Ad */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
          <HeaderBannerAd />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content area */}
          <main className="flex-1">
            <article className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Welcome to Trainova
              </h2>
              
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Trainova is your comprehensive educational platform for learning and skill development.
                Our platform offers a wide range of courses designed to help you achieve your learning goals.
              </p>

              {/* In-Article Ad */}
              <InArticleAd />

              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Whether you're looking to advance your career, learn new skills, or explore new interests,
                Trainova provides the tools and resources you need to succeed in your educational journey.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Key Features
              </h3>
              
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                <li>Interactive learning modules</li>
                <li>Expert-led courses</li>
                <li>Progress tracking</li>
                <li>Certification programs</li>
              </ul>
            </article>
          </main>

          {/* Sidebar */}
          <aside className="w-full lg:w-80 space-y-6">
            {/* Sidebar Rectangle Ad */}
            <SidebarRectangleAd />
            
            {/* Sidebar Skyscraper Ad */}
            <SidebarSkyscraperAd />
            
            {/* Responsive Display Ad */}
            <ResponsiveDisplayAd height="h-48" />
          </aside>
        </div>
      </div>

      {/* Mobile Banner Ad (only visible on mobile) */}
      <div className="lg:hidden">
        <MobileBannerAd />
      </div>

      {/* Footer with banner ad */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Footer Banner Ad */}
          <FooterBannerAd />
          
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <p className="text-center text-gray-500 dark:text-gray-400">
              © 2024 Trainova Educational Platform. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ExampleLayout;

// Usage Instructions:
// 1. Import the AdSenseScript component and include it once at the top level of your app
// 2. Import the specific ad components you want to use
// 3. Place ad components strategically throughout your layout
// 4. Replace "YOUR_AD_SLOT_ID" with your actual AdSense ad slot IDs from your AdSense account
// 5. The components will show placeholder content during development and actual ads in production



