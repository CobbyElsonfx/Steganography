import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../config/supabase';

// Get Supabase URL for localStorage cleanup
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authState, setAuthState] = useState({
    isInitializing: true,
    isLoggingIn: false,
    isLoggingOut: false,
    isRegistering: false
  });
  const router = useRouter();

  // Fetch user profile from database
  const fetchUserProfile = async (userId) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }

      return profile;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  };

  // Initialize auth state
  useEffect(() => {
    let isMounted = true;
    let timeoutId;

    // Set a timeout to prevent infinite loading
    timeoutId = setTimeout(() => {
      if (isMounted) {
        console.warn('Auth initialization timeout - setting loading to false');
        setLoading(false);
      }
    }, 5000); // 5 second timeout

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!isMounted) return;
      
      clearTimeout(timeoutId);
      setSession(session);
      setUser(session?.user ?? null);
      
      // Fetch user profile if user exists
      if (session?.user) {
        try {
          const profile = await fetchUserProfile(session.user.id);
          if (isMounted) {
            setUserProfile(profile);
          }
        } catch (error) {
          console.error('Error fetching user profile during init:', error);
          if (isMounted) {
            setUserProfile(null);
          }
        }
      } else {
        setUserProfile(null);
      }
      
      if (isMounted) {
        setLoading(false);
      }
    }).catch((error) => {
      console.error('Error getting initial session:', error);
      if (isMounted) {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMounted) return;
        
        console.log(`🔄 Auth state change: ${event}`, { hasSession: !!session, hasUser: !!session?.user });
        
        setSession(session);
        setUser(session?.user ?? null);
        
        // Fetch user profile if user exists and we're not in an active auth process
        if (session?.user) {
          // Only fetch profile if not currently in login/register process to avoid race conditions
          const currentAuthState = authState;
          if (!currentAuthState.isLoggingIn && !currentAuthState.isRegistering) {
            try {
              const profile = await fetchUserProfile(session.user.id);
              if (isMounted) {
                setUserProfile(profile);
                console.log('✅ Profile loaded from auth state change');
              }
            } catch (error) {
              console.error('Error fetching user profile during auth change:', error);
              if (isMounted) {
                setUserProfile(null);
              }
            }
          } else {
            console.log('⏸️ Skipping profile fetch - auth process in progress');
          }
        } else {
          setUserProfile(null);
        }
        
        // Handle specific events with proper loading state management
        if (event === 'SIGNED_IN') {
          // Only clear loading state if we're not already in a login process
          // This prevents interference with the login function
          if (isMounted) {
            setAuthState(prev => ({ ...prev, isLoggingIn: false }));
            setLoading(false);
            console.log('✅ SIGNED_IN event processed');
          }
        } else if (event === 'SIGNED_OUT') {
          // Only clear logout loading state if we're not in an active logout process
          // This prevents interference with the logout function
          if (isMounted) {
            setAuthState(prev => {
              // Only clear if we're not currently in a logout process
              if (!prev.isLoggingOut) {
                setLoading(false);
                console.log('✅ SIGNED_OUT event processed (not in logout process)');
                return prev;
              } else {
                console.log('⏸️ SIGNED_OUT event ignored - logout process in progress');
                return prev;
              }
            });
          }
          // Don't redirect here - let the logout function handle it
          // This prevents double redirects
        } else if (event === 'TOKEN_REFRESHED') {
          // Token refreshed automatically - no loading state change needed
          console.log('🔄 Token refreshed');
        } else if (event === 'INITIAL_SESSION') {
          // Initial session loaded
          if (isMounted) {
            setAuthState(prev => ({ ...prev, isInitializing: false }));
            setLoading(false);
            console.log('✅ Initial session loaded');
          }
        }
      }
    );

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [router]);

  // Login with email/password
  const login = async (email, password) => {
    try {
      setAuthState(prev => ({ ...prev, isLoggingIn: true }));
      setLoading(true);
      
      console.log('🔄 Starting login process...');
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Login error:', error);
        setAuthState(prev => ({ ...prev, isLoggingIn: false }));
        setLoading(false);
        throw error;
      }

      console.log('✅ Login successful, fetching user profile...');
      
      // Fetch user profile immediately after successful login
      if (data.user) {
        try {
          const profile = await fetchUserProfile(data.user.id);
          if (profile) {
            setUserProfile(profile);
            console.log('✅ User profile loaded during login');
          }
        } catch (profileError) {
          console.error('⚠️ Error fetching user profile:', profileError);
          // Don't fail login if profile fetch fails
        }
      }
      
      // Clear loading state immediately - auth state change will also clear it
      setAuthState(prev => ({ ...prev, isLoggingIn: false }));
      setLoading(false);
      
      console.log('🎉 Login process completed');
      
      return { success: true, user: data.user };
    } catch (error) {
      console.error('❌ Login error:', error);
      setAuthState(prev => ({ ...prev, isLoggingIn: false }));
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  // Register new user
  const register = async (userData) => {
    try {
      setAuthState(prev => ({ ...prev, isRegistering: true }));
      setLoading(true);
      
      console.log('🔄 Starting registration process...');
      
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            username: userData.username,
            first_name: userData.first_name,
            last_name: userData.last_name,
            institution: userData.institution,
            level: userData.level
          }
        }
      });

      if (error) {
        console.error('❌ Registration error:', error);
        throw error;
      }

      console.log('✅ User created, setting up profile...');

      // Create user profile in database
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            username: userData.username,
            first_name: userData.first_name,
            last_name: userData.last_name,
            institution: userData.institution,
            level: userData.level,
            role: 'user', // Default role
            status: 'active'
          });

        if (profileError) {
          console.error('⚠️ Error creating user profile:', profileError);
          // Don't throw error here as user is already created in auth
        } else {
          console.log('✅ User profile created');
        }
      }

      // Clear loading state immediately
      setAuthState(prev => ({ ...prev, isRegistering: false }));
      setLoading(false);
      
      console.log('🎉 Registration process completed');

      if (data.session) {
        // User is automatically signed in
        return { 
          success: true, 
          user: data.user,
          requiresEmailConfirmation: false,
          message: 'Registration successful'
        };
      } else {
        // Email confirmation required
        return { 
          success: true, 
          user: data.user,
          requiresEmailConfirmation: true,
          message: 'Please check your email to confirm your account'
        };
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
      setAuthState(prev => ({ ...prev, isRegistering: false }));
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  // Comprehensive localStorage cleanup function
  const clearAllAuthData = () => {
    if (typeof window !== 'undefined') {
      console.log('🧹 Starting comprehensive auth data cleanup...');
      
      // Clear custom token
      localStorage.removeItem('trainova-auth-token');
      
      // Clear Supabase tokens (try multiple possible keys)
      const supabaseProjectRef = supabaseUrl.split('//')[1].split('.')[0];
      localStorage.removeItem(`sb-${supabaseProjectRef}-auth-token`);
      
      // Clear all Supabase-related localStorage items
      const localStorageKeys = Object.keys(localStorage);
      localStorageKeys.forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase') || key.includes('auth-token')) {
          localStorage.removeItem(key);
          console.log(`🗑️ Removed localStorage key: ${key}`);
        }
      });
      
      // Clear sessionStorage as well
      const sessionStorageKeys = Object.keys(sessionStorage);
      sessionStorageKeys.forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase') || key.includes('auth-token')) {
          sessionStorage.removeItem(key);
          console.log(`🗑️ Removed sessionStorage key: ${key}`);
        }
      });
      
      // Clear any cookies that might contain auth data
      document.cookie.split(";").forEach(cookie => {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        if (name.includes('supabase') || name.includes('auth')) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
          console.log(`🍪 Cleared cookie: ${name}`);
        }
      });
      
      console.log('✅ Comprehensive auth data cleanup completed');
    }
  };

  // Complete logout process - ensures user is fully logged out
  const completeLogout = () => {
    console.log('🔄 Completing logout process...');
    
    // Clear all auth state
    setUser(null);
    setUserProfile(null);
    setSession(null);
    setAuthState(prev => ({ ...prev, isLoggingOut: false }));
    setLoading(false);
    
    // Clear all auth data
    clearAllAuthData();
    
    // Redirect to home page
    router.push('/');
    
    console.log('✅ Logout process completed');
  };

  // Force logout - emergency logout function
  const forceLogout = () => {
    console.log('🚨 Force logout triggered');
    completeLogout();
  };

  // Logout
  const logout = async () => {
    try {
      // Prevent multiple logout attempts
      if (authState.isLoggingOut) {
        console.log('⏸️ Logout already in progress, ignoring duplicate request');
        return;
      }

      setAuthState(prev => ({ ...prev, isLoggingOut: true }));
      setLoading(true);
      
      console.log('🔄 Starting logout process...');
      
      // Set a timeout to force complete logout if something goes wrong
      const logoutTimeout = setTimeout(() => {
        console.log('⏰ Logout timeout - forcing complete logout');
        completeLogout();
      }, 10000); // 10 second timeout
      
      // Set a shorter timeout for Supabase call to prevent hanging
      const supabaseTimeout = setTimeout(() => {
        console.log('⏰ Supabase logout timeout - proceeding with local logout');
        clearTimeout(logoutTimeout);
        completeLogout();
      }, 5000); // 5 second timeout for Supabase call
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      // Clear the Supabase timeout since we got a response
      clearTimeout(supabaseTimeout);
      
      if (error) {
        console.error('❌ Supabase logout error:', error);
        clearTimeout(logoutTimeout);
        // Even if Supabase logout fails, complete the logout process
        completeLogout();
        return;
      }
      
      console.log('✅ Supabase signOut completed');
      
      // Clear timeout and complete logout
      clearTimeout(logoutTimeout);
      completeLogout();
      
    } catch (error) {
      console.error('❌ Logout error:', error);
      
      // Force complete logout even if something goes wrong
      completeLogout();
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: profileData
      });

      if (error) throw error;

      return { success: true, user: data.user };
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, error: error.message };
    }
  };

  // Change password
  const changePassword = async (newPassword) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      console.error('Password change error:', error);
      return { success: false, error: error.message };
    }
  };

  // Google OAuth
  const googleAuth = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      });

      if (error) {
        console.error('Google OAuth error:', error);
        throw error;
      }

      return { success: true, data };
    } catch (error) {
      console.error('Google auth error:', error);
      return { success: false, error: error.message };
    }
  };

  // Role checking using profiles table
  const hasRole = (requiredRoles) => {
    if (!userProfile?.role) return false;
    
    if (Array.isArray(requiredRoles)) {
      return requiredRoles.includes(userProfile.role);
    }
    
    return userProfile.role === requiredRoles;
  };

  const isAdmin = () => hasRole('admin');
  const isUser = () => hasRole('user');
  const canCreateContent = () => user !== null;

  // Get user profile from database (for additional profile data)
  const getUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const profile = await fetchUserProfile(user.id);
      return profile;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  };

  const value = {
    user,
    userProfile,
    session,
    loading,
    authState,
    login,
    register,
    logout,
    forceLogout,
    updateProfile,
    changePassword,
    hasRole,
    isAdmin,
    isUser,
    canCreateContent,
    googleAuth,
    getUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
