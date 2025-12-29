import { useState, useEffect } from 'react';
import { Sparkles, Star, Heart } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Step3Destiny = ({ userId, onComplete }) => {
  const [destinyIdentity, setDestinyIdentity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    generateDestiny();
  }, []);

  const generateDestiny = async () => {
    try {
      const response = await fetch(`${API}/onboarding/generate-destiny?user_id=${userId}`, {
        method: 'POST'
      });

      if (response.ok) {
        const data = await response.json();
        setDestinyIdentity(data.destiny_identity);
        
        // Reveal animation after 2 seconds
        setTimeout(() => {
          setRevealed(true);
        }, 2000);
      }
    } catch (error) {
      console.error('Error generating destiny:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !destinyIdentity) {
    return (
      <div className="container mx-auto px-4 flex items-center justify-center min-h-[70vh]">
        <div className="text-center">
          <Sparkles className="w-20 h-20 text-yellow-400 mx-auto mb-6 animate-spin" />
          <h2 className="text-3xl font-bold text-white mb-4">The stars are aligning...</h2>
          <p className="text-gray-300 text-lg">Your destiny is being revealed</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4">
      <div className="max-w-3xl mx-auto">
        {/* Destiny Reveal Card */}
        <div className={`transition-all duration-1000 transform ${
          revealed ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}>
          <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-yellow-500 p-1 rounded-3xl mb-8">
            <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 rounded-3xl p-12">
              {/* Stars decoration */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl">
                {[...Array(20)].map((_, i) => (
                  <Star
                    key={i}
                    className="absolute text-yellow-400 opacity-20 animate-pulse"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      width: `${Math.random() * 20 + 10}px`,
                      animationDelay: `${Math.random() * 2}s`
                    }}
                  />
                ))}
              </div>

              {/* Content */}
              <div className="relative z-10 text-center">
                <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-6" />
                
                <h1 className="text-5xl font-bold text-white mb-4">
                  {destinyIdentity.fairy_name}
                </h1>
                
                <div className="inline-block bg-white bg-opacity-20 backdrop-blur-sm px-8 py-3 rounded-full mb-6">
                  <span className="text-2xl font-bold text-white">{destinyIdentity.archetype}</span>
                </div>
                
                <p className="text-xl text-gray-200 mb-8 leading-relaxed max-w-2xl mx-auto">
                  {destinyIdentity.description}
                </p>

                {/* Decorative elements */}
                <div className="flex items-center justify-center space-x-4 mb-8">
                  <Heart className="w-8 h-8 text-pink-400" />
                  <Sparkles className="w-8 h-8 text-yellow-400" />
                  <Heart className="w-8 h-8 text-pink-400" />
                </div>

                <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 mb-8">
                  <p className="text-gray-200 text-lg">
                    This is your destiny identity - your unique essence in the world of connection. 
                    Let it guide you as you discover kindred spirits.
                  </p>
                </div>

                <button
                  onClick={() => onComplete(destinyIdentity)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-xl py-4 px-12 rounded-xl hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all shadow-lg"
                  data-testid="enter-destiny-btn"
                >
                  Enter Your Destiny ✨
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Fun fact */}
        {revealed && (
          <div className="text-center text-gray-300 animate-fade-in">
            <p className="text-sm">
              ✨ You've been gifted 10 destiny tokens to start your journey ✨
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Step3Destiny;