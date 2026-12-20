// AdSense Components for Trainova Educational Platform
// These components create responsive ad slots following Google AdSense policies

import { useEffect } from 'react';

// Header Banner Ad (728x90 Leaderboard or responsive)
export const HeaderBannerAd = ({ className = "" }) => {
  useEffect(() => {
    // AdSense script will be loaded when implementing actual ads
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot ${className}`}>
      {/* Development placeholder - replace with actual AdSense code */}
      <div className="h-24 bg-secondary-100  dark:bg-secondary-800/30 border border-secondary-300 text-secondary-600 dark:border-secondary-700 rounded-lg flex items-center justify-center dark:text-secondary-400 text-sm">
        [Advertisement Space - Header Banner 728x90]
      </div>
      
      {/* Actual AdSense code (uncomment when ready) */}
      
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="auto"
           data-full-width-responsive="true">
      </ins>
     
    </div>
  );
};

// Sidebar Rectangle Ad (300x250 Medium Rectangle)
export const SidebarRectangleAd = ({ className = "" }) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot ${className}`}>
      {/* Development placeholder */}
      <div className="h-64 bg-secondary-100 dark:bg-secondary-800/30 border border-secondary-300 dark:border-secondary-700 text-secondary-600 rounded-lg flex items-center justify-center dark:text-secondary-400 text-sm">
        [Advertisement Space - Sidebar 300x250]
      </div>
      
      {/* Actual AdSense code */}
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="rectangle">
      </ins>
    </div>
  );
};

// Sidebar Skyscraper Ad (160x600 Wide Skyscraper)
export const SidebarSkyscraperAd = ({ className = "" }) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot ${className}`}>
      {/* Development placeholder */}
      <div className="h-96 bg-secondary-100 dark:bg-secondary-800/30 border border-secondary-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-secondary-600 dark:text-secondary-400 text-sm">
        [Advertisement Space - Skyscraper 160x600]
      </div>
      
      {/* Actual AdSense code */}
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="skyscraper">
      </ins>
    </div>
  );
};

// In-Article Ad (responsive, appears between paragraphs)
export const InArticleAd = ({ className = "" }) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot my-8 ${className}`}>
      {/* Development placeholder */}
      <div className="h-32 bg-secondary-100 dark:bg-secondary-800/30 border border-secondary-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-secondary-600 dark:text-secondary-400 text-sm">
        [Advertisement Space - In-Article Responsive]
      </div>
      
      {/* Actual AdSense code */}
      <ins className="adsbygoogle"
           style={{display: 'block', textAlign: 'center'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="fluid"
           data-ad-layout-key="-fb+5w+4e-db+86">
      </ins>
    </div>
  );
};

// Footer Banner Ad (728x90 Leaderboard)
export const FooterBannerAd = ({ className = "" }) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot ${className}`}>
      {/* Development placeholder */}
      <div className="h-24 bg-secondary-100 dark:bg-secondary-800/30 border border-secondary-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-secondary-600 dark:text-secondary-400 text-sm">
        [Advertisement Space - Footer Banner 728x90]
      </div>
      
      {/* Actual AdSense code */}
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="auto"
           data-full-width-responsive="true">
      </ins>
    </div>
  );
};

// Mobile Banner Ad (320x50 Mobile Banner)
export const MobileBannerAd = ({ className = "" }) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot block md:hidden ${className}`}>
      {/* Development placeholder */}
      <div className="h-16 bg-secondary-100 dark:bg-secondary-800/30 border border-secondary-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-secondary-600 dark:text-secondary-400 text-sm">
        [Advertisement Space - Mobile Banner 320x50]
      </div>
      
      {/* Actual AdSense code */}
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="banner">
      </ins>
    </div>
  );
};

// Responsive Display Ad (flexible size)
export const ResponsiveDisplayAd = ({ className = "", height = "h-32" }) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <div className={`adsense-slot ${className}`}>
      {/* Development placeholder */}
      <div className={`${height} bg-secondary-100 dark:bg-secondary-800/30 border border-secondary-300 dark:border-secondary-700 rounded-lg flex items-center justify-center text-secondary-600 dark:text-secondary-400 text-sm`}>
        [Advertisement Space - Responsive Display]
      </div>
      
      {/* Actual AdSense code */}
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client="ca-pub-1983131452016590"
           data-ad-slot="YOUR_AD_SLOT_ID"
           data-ad-format="auto"
           data-full-width-responsive="true">
      </ins>
    </div>
  );
};

// AdSense Script Loader Component
export const AdSenseScript = () => {
  useEffect(() => {
    // Load AdSense script with the provided client ID
    const script = document.createElement('script');
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1983131452016590';
    script.async = true;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);

    return () => {
      // Clean up script when component unmounts
      const existingScript = document.querySelector('script[src*="adsbygoogle.js"]');
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, []);

  return null;
};

// Export all components
export default {
  HeaderBannerAd,
  SidebarRectangleAd,
  SidebarSkyscraperAd,
  InArticleAd,
  FooterBannerAd,
  MobileBannerAd,
  ResponsiveDisplayAd,
  AdSenseScript
};

