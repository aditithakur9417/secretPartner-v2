import { useState, useEffect } from 'react';
import { User as UserIcon, Sparkles, Crown, LogOut, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Profile = ({ userId }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`${API}/user/profile?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('destiny_user_id');
      localStorage.removeItem('destiny_token');
      localStorage.removeItem('destiny_email');
      window.location.href = '/';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 pb-20">
      {/* Header */}
      <div className="bg-black bg-opacity-30 backdrop-blur-sm p-4">
        <h1 className="text-xl font-bold text-white">Profile</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Identity Card */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20">
          <div className="text-center">
            <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-white mb-2">{user.destiny_identity?.fairy_name}</h2>
            <div className="inline-block bg-gradient-to-r from-purple-400 to-pink-400 px-5 py-2 rounded-full text-white font-semibold mb-3">
              {user.destiny_identity?.archetype}
            </div>
            <p className="text-gray-200 text-sm">{user.destiny_identity?.description}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-4 text-center">
            <Sparkles className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{user.tokens}</p>
            <p className="text-gray-300 text-sm">Tokens</p>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-4 text-center">
            {user.subscription?.is_active ? (
              <Crown className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
            ) : (
              <UserIcon className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            )}
            <p className="text-lg font-bold text-white">{user.subscription?.tier || 'Free'}</p>
            <p className="text-gray-300 text-sm">Plan</p>
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-5 border border-white border-opacity-20">
          <h3 className="text-white font-bold mb-3">Basic Info</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-300">Age:</span>
              <span className="text-white font-semibold">{user.basic_info?.age}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Gender:</span>
              <span className="text-white font-semibold">{user.basic_info?.gender}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Looking for:</span>
              <span className="text-white font-semibold">{user.basic_info?.preference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Intent:</span>
              <span className="text-white font-semibold capitalize">{user.basic_info?.intent}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/token-store')}
            className="w-full bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-4 border border-white border-opacity-20 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <Sparkles className="w-6 h-6 text-yellow-400" />
              <span className="text-white font-semibold">Token Store</span>
            </div>
          </button>

          <button
            className="w-full bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-4 border border-white border-opacity-20 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <Shield className="w-6 h-6 text-blue-400" />
              <span className="text-white font-semibold">Safety & Privacy</span>
            </div>
          </button>

          <button
            onClick={handleLogout}
            className="w-full bg-red-500 bg-opacity-20 rounded-xl p-4 border border-red-400 border-opacity-30 flex items-center justify-center space-x-2"
            data-testid="logout-btn"
          >
            <LogOut className="w-5 h-5 text-red-400" />
            <span className="text-red-400 font-semibold">Logout</span>
          </button>
        </div>

        {/* App Info */}
        <div className="text-center text-gray-400 text-xs mt-8">
          <p>Destiny Dating App v1.0</p>
          <p className="mt-1">All Phases Complete ✨</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;