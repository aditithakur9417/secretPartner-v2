import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Sparkles, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Discovery = ({ userId }) => {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [noMoreCards, setNoMoreCards] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDiscoveryCards();
  }, []);

  const fetchDiscoveryCards = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/discovery/cards?user_id=${userId}&limit=10`);
      if (response.ok) {
        const data = await response.json();
        setCards(data.cards);
        if (data.cards.length === 0) {
          setNoMoreCards(true);
        }
      }
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartConversation = async () => {
    const currentCard = cards[currentIndex];
    try {
      const response = await fetch(
        `${API}/discovery/start-conversation?user_id=${userId}&match_user_id=${currentCard.user_id}`,
        { method: 'POST' }
      );
      
      if (response.ok) {
        // Move to next card
        if (currentIndex < cards.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setNoMoreCards(true);
        }
        // Navigate to messages
        setTimeout(() => navigate('/messages'), 500);
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
    }
  };

  const handlePass = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setNoMoreCards(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center px-4">
        <div className="text-center">
          <Sparkles className="w-12 h-12 text-yellow-400 mx-auto mb-4 animate-spin" />
          <p className="text-white text-lg">Finding your destiny matches...</p>
        </div>
      </div>
    );
  }

  if (noMoreCards || cards.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center px-4">
        <div className="text-center">
          <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No More Cards</h2>
          <p className="text-gray-300 mb-6">Check back later for new destiny matches!</p>
          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 px-8 rounded-full"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 pb-20">
      {/* Header */}
      <div className="bg-black bg-opacity-30 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-yellow-400" />
            <h1 className="text-xl font-bold text-white">Discover</h1>
          </div>
          <div className="text-gray-300 text-sm">
            {currentIndex + 1} / {cards.length}
          </div>
        </div>
      </div>

      {/* Card Display */}
      <div className="p-4 flex items-center justify-center" style={{ minHeight: 'calc(100vh - 200px)' }}>
        <div className="w-full max-w-sm">
          {/* Destiny Card */}
          <div 
            className="bg-gradient-to-br from-purple-500 via-pink-500 to-yellow-500 p-1 rounded-3xl shadow-2xl"
            data-testid="destiny-card"
          >
            <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-6">
              {/* Match Percentage */}
              <div className="flex justify-center mb-4">
                <div className="bg-gradient-to-r from-green-400 to-emerald-400 px-6 py-2 rounded-full">
                  <span className="text-white font-bold text-lg">{currentCard.compatibility_score}% Match</span>
                </div>
              </div>

              {/* Fairy Name */}
              <div className="text-center mb-2">
                <Sparkles className="w-10 h-10 text-yellow-400 mx-auto mb-3" />
                <h2 className="text-3xl font-bold text-white mb-2">{currentCard.fairy_name}</h2>
              </div>

              {/* Archetype */}
              <div className="text-center mb-4">
                <div className="inline-block bg-white bg-opacity-20 backdrop-blur-sm px-6 py-2 rounded-full">
                  <span className="text-white font-semibold text-lg">{currentCard.archetype}</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-200 text-center mb-6 leading-relaxed">
                {currentCard.description}
              </p>

              {/* Age */}
              <div className="text-center mb-6">
                <span className="text-gray-300 text-sm">Age: {currentCard.age}</span>
              </div>

              {/* Shared Interests */}
              {currentCard.shared_interests && currentCard.shared_interests.length > 0 && (
                <div className="bg-white bg-opacity-10 rounded-2xl p-4 mb-6">
                  <h3 className="text-white font-semibold mb-3 text-center">Shared Vibes</h3>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {currentCard.shared_interests.map((interest, idx) => (
                      <span
                        key={idx}
                        className="bg-purple-400 bg-opacity-30 text-white text-sm px-3 py-1 rounded-full"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handlePass}
                  className="flex-1 bg-gray-600 bg-opacity-50 text-white font-semibold py-4 rounded-xl hover:bg-opacity-70 transition-all"
                  data-testid="pass-btn"
                >
                  Pass
                </button>
                <button
                  onClick={handleStartConversation}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold py-4 rounded-xl hover:from-pink-600 hover:to-purple-600 transition-all flex items-center justify-center gap-2"
                  data-testid="start-conversation-btn"
                >
                  <MessageCircle className="w-5 h-5" />
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Discovery;