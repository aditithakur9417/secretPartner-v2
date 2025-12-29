import { useState, useEffect, useRef } from 'react';
import { Send, Mic, Smile, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Chat = ({ userId }) => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [otherUser, setOtherUser] = useState(null);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [revealStatus, setRevealStatus] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRevealModal, setShowRevealModal] = useState(false);
  const [showPhotosModal, setShowPhotosModal] = useState(false);
  const [tokenBalance, setTokenBalance] = useState({ available_tokens: 0, reserved_tokens: 0 });
  const messagesEndRef = useRef(null);
  const pollInterval = useRef(null);

  useEffect(() => {
    fetchMessages();
    fetchRevealStatus();
    fetchTokenBalance();
    
    pollInterval.current = setInterval(() => {
      fetchMessages(true);
      fetchRevealStatus(true);
    }, 3000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const response = await fetch(`${API}/messages/${matchId}?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages);
        setOtherUser(data.other_user);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchRevealStatus = async (silent = false) => {
    try {
      const response = await fetch(`${API}/reveal/status/${matchId}?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setRevealStatus(data);
      }
    } catch (error) {
      if (!silent) console.error('Error fetching reveal status:', error);
    }
  };

  const fetchTokenBalance = async () => {
    try {
      const response = await fetch(`${API}/tokens/balance?user_id=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setTokenBalance(data);
      }
    } catch (error) {
      console.error('Error fetching token balance:', error);
    }
  };

  const requestReveal = async () => {
    if (tokenBalance.available_tokens < 1) {
      alert('Insufficient available tokens. You need 1 available token.');
      return;
    }

    try {
      const response = await fetch(`${API}/reveal/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          match_id: matchId,
          requester_id: userId,
          pay_both_tokens: false
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setShowRevealModal(false);
        fetchRevealStatus();
        fetchTokenBalance();
      } else {
        alert(data.detail);
      }
    } catch (error) {
      console.error('Error requesting reveal:', error);
    }
  };

  const respondToReveal = async (accept) => {
    try {
      const response = await fetch(`${API}/reveal/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reveal_id: revealStatus.reveal_id,
          responder_id: userId,
          accept: accept
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        fetchRevealStatus();
        fetchTokenBalance();
      } else {
        alert(data.detail);
      }
    } catch (error) {
      console.error('Error responding to reveal:', error);
    }
  };

  const blockUser = async () => {
    if (window.confirm('Are you sure you want to block this user?')) {
      try {
        const response = await fetch(`${API}/safety/block`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reporter_id: userId,
            reported_id: otherUser?.user_id,
            reason: 'blocked'
          })
        });

        if (response.ok) {
          alert('User blocked');
          navigate('/messages');
        }
      } catch (error) {
        console.error('Error blocking user:', error);
      }
    }
  };

  const reportUser = async () => {
    const reason = prompt('Why are you reporting this user?');
    if (reason) {
      try {
        const response = await fetch(`${API}/safety/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reporter_id: userId,
            reported_id: otherUser?.user_id,
            reason: reason
          })
        });

        if (response.ok) {
          alert('User reported. Thank you for keeping our community safe.');
        }
      } catch (error) {
        console.error('Error reporting user:', error);
      }
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    try {
      const response = await fetch(`${API}/messages/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          match_id: matchId,
          sender_id: userId,
          content: inputText
        })
      });

      if (response.ok) {
        setInputText('');
        await fetchMessages(true);
      } else {
        const error = await response.json();
        alert(error.detail || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  const sendReaction = async (emoji) => {
    try {
      await fetch(`${API}/messages/reaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          match_id: matchId,
          sender_id: userId,
          reaction: emoji
        })
      });
      await fetchMessages(true);
    } catch (error) {
      console.error('Error sending reaction:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading chat...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      {/* Header */}
      <div className="bg-black bg-opacity-40 backdrop-blur-lg border-b border-white border-opacity-20 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/messages')} className="p-1">
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <div>
              <h2 className="text-white font-bold text-lg">{otherUser?.fairy_name}</h2>
              <p className="text-gray-300 text-sm">{otherUser?.archetype}</p>
            </div>
          </div>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2"
          >
            <div className="space-y-1">
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
            </div>
          </button>
        </div>

        {/* Reveal Status Banner */}
        {revealStatus?.status === 'pending' && !revealStatus?.is_requester && (
          <div className="mt-3 bg-yellow-500 bg-opacity-20 backdrop-blur-sm rounded-xl p-3 border border-yellow-400 border-opacity-30">
            <p className="text-yellow-200 text-sm text-center mb-2">
              ✨ {otherUser?.fairy_name} wants to reveal photos!
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => respondToReveal(true)}
                className="flex-1 bg-green-500 text-white font-semibold py-2 rounded-lg"
              >
                Accept (1 token)
              </button>
              <button
                onClick={() => respondToReveal(false)}
                className="flex-1 bg-gray-600 text-white font-semibold py-2 rounded-lg"
              >
                Decline
              </button>
            </div>
          </div>
        )}

        {revealStatus?.status === 'pending' && revealStatus?.is_requester && (
          <div className="mt-3 bg-blue-500 bg-opacity-20 backdrop-blur-sm rounded-xl p-3 border border-blue-400 border-opacity-30">
            <p className="text-blue-200 text-sm text-center">
              ✨ Destiny token reserved<br />
              <span className="text-xs">It will be used only if both agree</span>
            </p>
          </div>
        )}

        {revealStatus?.match_status === 'revealed' && (
          <div className="mt-3">
            <button
              onClick={() => setShowPhotosModal(true)}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold py-2 rounded-xl flex items-center justify-center gap-2"
            >
              <ImageIcon className="w-5 h-5" />
              View Photos ({revealStatus?.other_user_photo_count || 0})
            </button>
          </div>
        )}

        {/* Menu Dropdown */}
        {showMenu && (
          <div className="absolute right-4 mt-2 bg-black bg-opacity-90 backdrop-blur-lg rounded-xl p-2 z-50 min-w-[200px]">
            {revealStatus?.match_status !== 'revealed' && !revealStatus?.has_reveal && (
              <button
                onClick={() => { setShowRevealModal(true); setShowMenu(false); }}
                className="w-full text-left px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-lg"
                data-testid="request-reveal-btn"
              >
                ✨ Request Reveal
              </button>
            )}
            {revealStatus?.match_status === 'revealed' && (
              <div className="px-4 py-2 text-green-400 text-sm">
                ✨ Revealed
              </div>
            )}
            <button
              onClick={() => { reportUser(); setShowMenu(false); }}
              className="w-full text-left px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-lg"
            >
              🚩 Report
            </button>
            <button
              onClick={() => { blockUser(); setShowMenu(false); }}
              className="w-full text-left px-4 py-3 text-red-400 hover:bg-white hover:bg-opacity-10 rounded-lg"
            >
              🚫 Block
            </button>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ paddingBottom: '100px' }}>
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-300 text-sm">Start your conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender_id === userId ? 'justify-end' : 'justify-start'}`}
            >
              {msg.type === 'text' && (
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                    msg.sender_id === userId
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-sm'
                      : 'bg-white bg-opacity-20 text-white rounded-bl-sm'
                  }`}
                  data-testid="message-bubble"
                >
                  <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              )}
              {msg.type === 'voice' && (
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                    msg.sender_id === userId
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                      : 'bg-white bg-opacity-20 text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Mic className="w-4 h-4" />
                    <span className="text-sm">{msg.content}</span>
                  </div>
                </div>
              )}
              {msg.type === 'reaction' && (
                <div className="text-3xl">{msg.content}</div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Reactions */}
      <div className="bg-black bg-opacity-30 backdrop-blur-sm px-4 py-2 border-t border-white border-opacity-10">
        <div className="flex space-x-2 overflow-x-auto">
          {['❤️', '😊', '😂', '🎉', '👍', '🌟'].map((emoji) => (
            <button
              key={emoji}
              onClick={() => sendReaction(emoji)}
              className="text-2xl p-2 hover:scale-110 transition-transform flex-shrink-0"
              data-testid={`reaction-${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-black bg-opacity-40 backdrop-blur-lg border-t border-white border-opacity-20 p-4">
        <div className="flex items-end space-x-2">
          <div className="flex-1 bg-white bg-opacity-20 rounded-2xl px-4 py-2 flex items-center space-x-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none"
              data-testid="message-input"
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!inputText.trim()}
            className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-full disabled:opacity-50"
            data-testid="send-btn"
          >
            <Send className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Reveal Request Modal */}
      {showRevealModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-6 max-w-sm w-full">
            <h3 className="text-white font-bold text-xl mb-4">Request Reveal</h3>
            <p className="text-gray-200 mb-4">
              Request to see {otherUser?.fairy_name}'s photos?
            </p>
            <div className="bg-yellow-500 bg-opacity-20 rounded-xl p-4 mb-4">
              <p className="text-yellow-200 text-sm">
                ✨ <strong>1 destiny token will be reserved</strong><br />
                <span className="text-xs">It will be used only if both of you agree to reveal</span>
              </p>
            </div>
            <div className="bg-blue-500 bg-opacity-20 rounded-xl p-4 mb-4">
              <p className="text-blue-200 text-sm">
                <strong>Available tokens:</strong> {tokenBalance.available_tokens}<br />
                <strong>Reserved tokens:</strong> {tokenBalance.reserved_tokens}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowRevealModal(false)}
                className="flex-1 bg-gray-600 text-white font-semibold py-3 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={requestReveal}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 rounded-xl"
              >
                Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photos Modal */}
      {showPhotosModal && revealStatus?.other_user_photos && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold text-xl">{otherUser?.fairy_name}'s Photos</h3>
              <button onClick={() => setShowPhotosModal(false)} className="p-2">
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            <div className="space-y-4">
              {revealStatus.other_user_photos.map((photo, index) => (
                <div key={photo.id} className="rounded-2xl overflow-hidden">
                  <img 
                    src={photo.url} 
                    alt={`Photo ${index + 1}`}
                    className="w-full h-auto"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;