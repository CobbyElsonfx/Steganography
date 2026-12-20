import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../../config/supabase';

export default function AuthCallback() {
  const [status, setStatus] = useState('Processing authentication...');
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        setStatus('Completing authentication...');
        
        // Handle the OAuth callback from URL
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Auth callback error:', error);
          throw error;
        }

        if (data.session) {
          setStatus('Authentication successful! Setting up profile...');
          
          // Check if user profile exists, create if not (for OAuth users)
          try {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.session.user.id)
              .single();

            if (profileError && profileError.code === 'PGRST116') {
              // Profile doesn't exist, create it for OAuth user
              setStatus('Creating user profile...');
              
              const { error: insertError } = await supabase
                .from('profiles')
                .insert({
                  id: data.session.user.id,
                  username: data.session.user.email?.split('@')[0] || 'user',
                  first_name: data.session.user.user_metadata?.full_name?.split(' ')[0] || 'User',
                  last_name: data.session.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || '',
                  role: 'user', // Default role
                  status: 'active',
                  is_verified: true // OAuth users are considered verified
                });

              if (insertError) {
                console.error('Error creating OAuth user profile:', insertError);
                throw new Error('Failed to create user profile: ' + insertError.message);
              }
              
              setStatus('Profile created successfully!');
            } else if (profileError) {
              console.error('Error checking profile:', profileError);
              throw new Error('Failed to check user profile: ' + profileError.message);
            } else {
              setStatus('Profile found!');
            }
            
            // Wait a moment for the profile to be fully processed
            await new Promise(resolve => setTimeout(resolve, 500));
            
            setStatus('Redirecting to dashboard...');
            
            // Redirect to dashboard after successful auth and profile setup
            router.push('/dashboard');
            
          } catch (profileError) {
            console.error('Error handling OAuth profile:', profileError);
            throw profileError;
          }
        } else {
          // Check if there's an error in the URL parameters
          const urlParams = new URLSearchParams(window.location.search);
          const errorParam = urlParams.get('error');
          const errorDescription = urlParams.get('error_description');
          
          if (errorParam) {
            throw new Error(errorDescription || errorParam);
          }
          
          // No session found, redirect to login
          setStatus('No session found, redirecting to login...');
          setTimeout(() => {
            router.push('/login?error=Authentication failed');
          }, 1000);
        }

      } catch (error) {
        console.error('Auth callback error:', error);
        setError(error.message);
        setStatus('Authentication failed');
        
        // Redirect to login after error
        setTimeout(() => {
          router.push('/login?error=' + encodeURIComponent(error.message));
        }, 2000);
      }
    };

    // Only run if we're in the browser
    if (typeof window !== 'undefined') {
      handleAuthCallback();
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">
            🎓 TrainovaCampus
          </h1>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-gray-800 py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-gray-700">
          <div className="text-center">
            {error ? (
              <div className="text-red-400">
                <svg className="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-red-400">Authentication Failed</h3>
                <p className="mt-2 text-sm text-red-300">{error}</p>
              </div>
            ) : (
              <div className="text-blue-400">
                <svg className="mx-auto h-12 w-12 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <h3 className="mt-4 text-lg font-medium text-blue-400">Processing Authentication</h3>
                <p className="mt-2 text-sm text-blue-300">{status}</p>
                <p className="mt-2 text-xs text-blue-200">Please wait while we complete your sign-in...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
