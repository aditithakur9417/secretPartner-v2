import { useState, useEffect } from 'react';
import { MessageCircle, Sparkles, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Messages = ({ userId }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await fetch(`${API}/matches/list?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setMatches(data.matches);
      }
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center px-4">
        <div className="text-center">
          <MessageCircle className="w-12 h-12 text-blue-400 mx-auto mb-4 animate-pulse" />
          <p className="text-white text-lg">Loading conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 pb-20">
      {/* Header */}
      <div className="bg-black bg-opacity-30 backdrop-blur-sm p-4">
        <div className="flex items-center space-x-2">
          <MessageCircle className="w-6 h-6 text-blue-400" />
          <h1 className="text-xl font-bold text-white">Messages</h1>
        </div>
      </div>

      {/* Conversations List */}
      <div className="p-4">
        {matches.length === 0 ? (
          <div className="text-center py-12">
            <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">No conversations yet</h2>
            <p className="text-gray-300 mb-6">Start discovering to make connections!</p>
            <button
              onClick={() => navigate('/discovery')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 px-8 rounded-full"
              data-testid="discover-btn"
            >
              Discover Now
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <div
                key={match.match_id}
                className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-4 border border-white border-opacity-20"
                data-testid="match-card"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-bold text-lg">{match.fairy_name}</h3>
                      <span className="bg-green-500 bg-opacity-30 text-green-300 text-xs px-2 py-1 rounded-full">
                        {match.compatibility_score}% match
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm">{match.archetype}</p>
                  </div>
                  <Heart className="w-6 h-6 text-pink-400" />
                </div>
                <div className="mt-3">
                  <button
                    onClick={() => navigate(`/chat/${match.match_id}`)}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold py-2 rounded-lg"
                    data-testid="open-chat-btn"
                  >
                    Open Chat
                  </button>
                </div>
                {match.status === 'revealed' && (
                  <div className="mt-2 text-center">
                    <span className="text-yellow-400 text-xs flex items-center justify-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Revealed
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;