import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';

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
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const router = useRouter();

  // API base URL
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  // Check if user is authenticated on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('trainova_token');
        if (storedToken) {
          setToken(storedToken);
          const success = await fetchUserProfile(storedToken);
          if (!success) {
            // Token was invalid, auth state already cleared by fetchUserProfile
            console.log('Stored token was invalid, user logged out');
          }
        }
      } catch (error) {
        // This should rarely happen now since fetchUserProfile doesn't throw
        console.error('Auth initialization error:', error);
        setUser(null);
        setToken(null);
        localStorage.removeItem('trainova_token');
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Fetch user profile
  const fetchUserProfile = async (authToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        return true; // Success
      } else {
        // Handle different error cases gracefully
        if (response.status === 401 || response.status === 403) {
          // Token is invalid/expired - clear auth state
          setUser(null);
          setToken(null);
          localStorage.removeItem('trainova_token');
          return false; // Auth failed, but handled gracefully
        } else {
          // Other errors (500, network issues, etc.)
          console.error('Profile fetch failed with status:', response.status);
          return false;
        }
      }
    } catch (error) {
      // Network errors, etc.
      console.error('Fetch user profile error:', error);
      return false; // Don't throw, just return failure
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const { user: userData, session } = data;
      
      setUser(userData);
      // Extract access token from Supabase session
      const authToken = session?.access_token;
      setToken(authToken);
      localStorage.setItem('trainova_token', authToken);

      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      const { user: newUser, session, requiresEmailConfirmation, message } = data;
      
      // Only set auth state if we have a session (no email confirmation required)
      if (session?.access_token) {
        setUser(newUser);
        const authToken = session.access_token;
        setToken(authToken);
        localStorage.setItem('trainova_token', authToken);
      }

      return { 
        success: true, 
        user: newUser, 
        requiresEmailConfirmation,
        message 
      };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('trainova_token');
    router.push('/');
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Profile update failed');
      }

      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, error: error.message };
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Password change failed');
      }

      return { success: true, message: data.message };
    } catch (error) {
      console.error('Password change error:', error);
      return { success: false, error: error.message };
    }
  };

  // Check if user has required role
  const hasRole = (requiredRoles) => {
    if (!user) return false;
    
    if (Array.isArray(requiredRoles)) {
      return requiredRoles.includes(user.role);
    }
    
    return user.role === requiredRoles;
  };

  // Check if user is admin
  const isAdmin = () => hasRole('admin');

  // Check if user is regular user
  const isUser = () => hasRole('user');

  // Check if user can create content (all authenticated users)
  const canCreateContent = () => user !== null;

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    hasRole,
    isAdmin,
    isUser,
    canCreateContent,
    API_BASE_URL,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
