import { useEffect, useState } from 'react';
import { Sparkles, Heart, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = ({ userId }) => {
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

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 pb-20">
      {/* Header */}
      <header className="bg-black bg-opacity-30 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-yellow-400" />
            <h1 className="text-xl font-bold text-white">Destiny</h1>
          </div>
          <div className="flex items-center space-x-2 bg-yellow-500 bg-opacity-20 px-3 py-1.5 rounded-full">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="text-white font-semibold text-sm">{user.tokens}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-4">
        {/* Welcome Card */}
        <div className="mb-6 mt-4">
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-3xl p-6 border border-white border-opacity-20">
            <div className="text-center">
              <Sparkles className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
              <h2 className="text-2xl font-bold text-white mb-2">{user.destiny_identity?.fairy_name}</h2>
              <div className="inline-block bg-gradient-to-r from-purple-400 to-pink-400 px-5 py-2 rounded-full text-white font-semibold mb-3">
                {user.destiny_identity?.archetype}
              </div>
              <p className="text-gray-200 text-sm leading-relaxed">{user.destiny_identity?.description}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <button 
            onClick={() => navigate('/discovery')}
            className="w-full bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-5 border border-white border-opacity-20 hover:bg-opacity-20 transition-all"
            data-testid="discover-action"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-3 rounded-xl">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-white font-semibold text-lg mb-1">Discover</h3>
                <p className="text-gray-300 text-sm">Find your destiny matches</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => navigate('/messages')}
            className="w-full bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-5 border border-white border-opacity-20 hover:bg-opacity-20 transition-all"
            data-testid="messages-action"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-3 rounded-xl">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-white font-semibold text-lg mb-1">Messages</h3>
                <p className="text-gray-300 text-sm">Your conversations</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => navigate('/token-store')}
            className="w-full bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-5 border border-white border-opacity-20 hover:bg-opacity-20 transition-all"
            data-testid="tokens-action"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-3 rounded-xl">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-white font-semibold text-lg mb-1">Token Store</h3>
                <p className="text-gray-300 text-sm">Get more destiny energy</p>
              </div>
            </div>
          </button>
        </div>

        {/* Phase Info */}
        <div className="mt-8 text-center">
          <p className="text-gray-300 text-sm">✨ Phase 2: Discovery System Active ✨</p>
        </div>
      </div>
    </div>
  );
};

export default Home;