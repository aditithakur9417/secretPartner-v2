import { useState } from 'react';
import { Sparkles } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Step1Basic = ({ userId, onComplete }) => {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    preference: '',
    intent: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API}/onboarding/basic?user_id=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: parseInt(formData.age),
          gender: formData.gender,
          preference: formData.preference,
          intent: formData.intent
        })
      });

      if (response.ok) {
        onComplete(formData);
      }
    } catch (error) {
      console.error('Error saving basic info:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isValid = formData.age && formData.gender && formData.preference && formData.intent;

  return (
    <div className="container mx-auto px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4 animate-pulse" />
          <h1 className="text-4xl font-bold text-white mb-4">Begin Your Journey</h1>
          <p className="text-gray-300 text-lg">Let's start with some basics about you</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white bg-opacity-10 backdrop-blur-lg rounded-3xl p-8 border border-white border-opacity-20">
          {/* Age */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-3 text-lg">Your Age</label>
            <input
              type="number"
              min="18"
              max="100"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter your age"
              data-testid="age-input"
            />
          </div>

          {/* Gender */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-3 text-lg">I am a</label>
            <div className="grid grid-cols-3 gap-4">
              {['Man', 'Woman', 'Non-binary'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFormData({ ...formData, gender: option })}
                  className={`py-3 px-4 rounded-xl font-semibold transition-all ${
                    formData.gender === option
                      ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white scale-105'
                      : 'bg-white bg-opacity-20 text-gray-300 hover:bg-opacity-30'
                  }`}
                  data-testid={`gender-${option.toLowerCase()}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Preference */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-3 text-lg">Looking for</label>
            <div className="grid grid-cols-3 gap-4">
              {['Men', 'Women', 'Everyone'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFormData({ ...formData, preference: option })}
                  className={`py-3 px-4 rounded-xl font-semibold transition-all ${
                    formData.preference === option
                      ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white scale-105'
                      : 'bg-white bg-opacity-20 text-gray-300 hover:bg-opacity-30'
                  }`}
                  data-testid={`preference-${option.toLowerCase()}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Intent */}
          <div className="mb-8">
            <label className="block text-white font-semibold mb-3 text-lg">I'm here for</label>
            <div className="space-y-3">
              {[
                { value: 'emotional connection', label: 'Emotional Connection', desc: 'Deep, meaningful bonds' },
                { value: 'romantic discovery', label: 'Romantic Discovery', desc: 'Finding love and romance' },
                { value: 'companionship', label: 'Companionship', desc: 'Friendship and support' }
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, intent: option.value })}
                  className={`w-full text-left py-4 px-5 rounded-xl transition-all ${
                    formData.intent === option.value
                      ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white scale-105'
                      : 'bg-white bg-opacity-20 text-gray-300 hover:bg-opacity-30'
                  }`}
                  data-testid={`intent-${option.value.replace(' ', '-')}`}
                >
                  <div className="font-semibold text-lg">{option.label}</div>
                  <div className="text-sm opacity-80">{option.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!isValid || loading}
            className="w-full py-4 rounded-xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transform hover:scale-105"
            data-testid="continue-basic-btn"
          >
            {loading ? 'Saving...' : 'Continue →'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Step1Basic;