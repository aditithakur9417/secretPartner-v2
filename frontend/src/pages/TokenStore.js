import { useState, useEffect } from 'react';
import { Sparkles, Zap, Crown, Check } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TokenStore = ({ userId }) => {
  const [tokens, setTokens] = useState(0);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch(`${API}/user/profile?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setTokens(data.tokens);
        setSubscription(data.subscription);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const purchaseTokens = async (amount, packType) => {
    try {
      const response = await fetch(`${API}/tokens/purchase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          amount: amount,
          pack_type: packType
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`✨ ${data.message}\n+${amount} tokens!`);
        fetchUserData();
      }
    } catch (error) {
      console.error('Error purchasing tokens:', error);
    }
  };

  const upgradeSubscription = async () => {
    try {
      const response = await fetch(`${API}/subscription/upgrade?user_id=${userId}&tier=premium`, {
        method: 'POST'
      });

      if (response.ok) {
        const data = await response.json();
        alert(`✨ ${data.message}`);
        fetchUserData();
      }
    } catch (error) {
      console.error('Error upgrading subscription:', error);
    }
  };

  const earnDailyTokens = async () => {
    try {
      const response = await fetch(`${API}/tokens/earn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          reason: 'daily'
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`✨ +${data.tokens_earned} daily tokens earned!`);
        fetchUserData();
      }
    } catch (error) {
      console.error('Error earning tokens:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 pb-20">
      {/* Header */}
      <div className="bg-black bg-opacity-30 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Token Store</h1>
          <div className="flex items-center space-x-2 bg-yellow-500 bg-opacity-20 px-4 py-2 rounded-full">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-bold">{tokens}</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Earn Free Tokens */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-5 border border-white border-opacity-20">
          <h2 className="text-white font-bold text-lg mb-3">🎁 Earn Free Tokens</h2>
          <button
            onClick={earnDailyTokens}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-3 rounded-xl"
            data-testid="daily-tokens-btn"
          >
            Claim Daily Tokens (+5)
          </button>
        </div>

        {/* Token Packs */}
        <div className="space-y-3">
          <h2 className="text-white font-bold text-lg">💎 Token Packs (MOCKED)</h2>
          
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-4 border border-white border-opacity-20">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-white font-bold">Small Pack</h3>
                <p className="text-gray-300 text-sm">10 tokens</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">$0.99</p>
              </div>
            </div>
            <button
              onClick={() => purchaseTokens(10, 'small')}
              className="w-full bg-purple-500 text-white font-semibold py-2 rounded-lg"
              data-testid="buy-small-pack"
            >
              Buy Now
            </button>
          </div>

          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-4 border border-white border-opacity-20">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-white font-bold">Medium Pack</h3>
                <p className="text-gray-300 text-sm">30 tokens</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">$2.99</p>
                <p className="text-green-400 text-xs">Save 10%</p>
              </div>
            </div>
            <button
              onClick={() => purchaseTokens(30, 'medium')}
              className="w-full bg-purple-500 text-white font-semibold py-2 rounded-lg"
            >
              Buy Now
            </button>
          </div>

          <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-white font-bold">Large Pack</h3>
                <p className="text-white text-sm">100 tokens</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">$7.99</p>
                <p className="text-white text-xs">Save 20%</p>
              </div>
            </div>
            <button
              onClick={() => purchaseTokens(100, 'large')}
              className="w-full bg-white text-orange-600 font-bold py-2 rounded-lg"
            >
              Best Value
            </button>
          </div>
        </div>

        {/* Subscription */}
        <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl p-5">
          <div className="flex items-center space-x-2 mb-3">
            <Crown className="w-6 h-6 text-yellow-300" />
            <h2 className="text-white font-bold text-lg">Premium Subscription</h2>
          </div>
          
          {subscription?.is_active ? (
            <div className="bg-white bg-opacity-20 rounded-xl p-4">
              <div className="flex items-center space-x-2 text-white mb-2">
                <Check className="w-5 h-5" />
                <span className="font-semibold">Active - {subscription.tier}</span>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-white text-sm">
                  <Check className="w-4 h-4" />
                  <span>50 monthly tokens</span>
                </div>
                <div className="flex items-center space-x-2 text-white text-sm">
                  <Check className="w-4 h-4" />
                  <span>Unlimited conversations</span>
                </div>
                <div className="flex items-center space-x-2 text-white text-sm">
                  <Check className="w-4 h-4" />
                  <span>Priority matching</span>
                </div>
              </div>
              <button
                onClick={upgradeSubscription}
                className="w-full bg-white text-purple-600 font-bold py-3 rounded-xl"
                data-testid="upgrade-premium-btn"
              >
                $9.99/month (MOCKED)
              </button>
            </>
          )}
        </div>

        {/* Info */}
        <div className="text-center text-gray-300 text-xs">
          <p>All purchases are MOCKED for demo purposes</p>
        </div>
      </div>
    </div>
  );
};

export default TokenStore;