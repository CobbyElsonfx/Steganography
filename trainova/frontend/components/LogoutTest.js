import { useAuth } from '../contexts/AuthContext';

export default function LogoutTest() {
  const { user, userProfile, session, logout } = useAuth();

  const handleLogout = async () => {
    console.log('Logout button clicked');
    console.log('Current user:', user);
    console.log('Current userProfile:', userProfile);
    console.log('Current session:', session);
    
    try {
      await logout();
      console.log('Logout completed successfully');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900">
      <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Logout Test Component</h3>
      <div className="mb-4 text-gray-700 dark:text-gray-300">
        <p><strong>User:</strong> {user ? 'Logged in' : 'Not logged in'}</p>
        <p><strong>UserProfile:</strong> {userProfile ? 'Available' : 'Not available'}</p>
        <p><strong>Session:</strong> {session ? 'Active' : 'No session'}</p>
        <p><strong>Role:</strong> {userProfile?.role || 'No role'}</p>
      </div>
      <button
        onClick={handleLogout}
        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md dark:bg-red-700 dark:hover:bg-red-800"
      >
        Test Logout
      </button>
    </div>
  );
}
