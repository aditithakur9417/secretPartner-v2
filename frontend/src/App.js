import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Auth from "@/pages/Auth";
import Onboarding from "@/pages/Onboarding";
import Home from "@/pages/Home";
import Discovery from "@/pages/Discovery";
import Messages from "@/pages/Messages";
import Chat from "@/pages/Chat";
import TokenStore from "@/pages/TokenStore";
import Profile from "@/pages/Profile";
import BottomNav from "@/components/BottomNav";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Get user ID from localStorage
const getUserId = () => {
  return localStorage.getItem('destiny_user_id');
};

// Check if user is authenticated
const isAuthenticated = () => {
  return localStorage.getItem('destiny_token') !== null;
};

function AppContent({ userId, isAuth, isOnboardingComplete, onAuthSuccess }) {
  const location = useLocation();
  const showBottomNav = isAuth && isOnboardingComplete && 
                        location.pathname !== '/onboarding' && 
                        !location.pathname.startsWith('/chat');

  if (!isAuth) {
    return <Auth onAuthSuccess={onAuthSuccess} />;
  }

  return (
    <>
      <Routes>
        <Route 
          path="/onboarding" 
          element={
            isOnboardingComplete ? 
            <Navigate to="/" /> : 
            <Onboarding userId={userId} onComplete={() => window.location.reload()} />
          } 
        />
        <Route 
          path="/" 
          element={
            isOnboardingComplete ? 
            <Home userId={userId} /> : 
            <Navigate to="/onboarding" />
          } 
        />
        <Route 
          path="/discovery" 
          element={
            isOnboardingComplete ? 
            <Discovery userId={userId} /> : 
            <Navigate to="/onboarding" />
          } 
        />
        <Route 
          path="/messages" 
          element={
            isOnboardingComplete ? 
            <Messages userId={userId} /> : 
            <Navigate to="/onboarding" />
          } 
        />
        <Route 
          path="/chat/:matchId" 
          element={
            isOnboardingComplete ? 
            <Chat userId={userId} /> : 
            <Navigate to="/onboarding" />
          } 
        />
        <Route 
          path="/token-store" 
          element={
            isOnboardingComplete ? 
            <TokenStore userId={userId} /> : 
            <Navigate to="/onboarding" />
          } 
        />
        <Route 
          path="/profile" 
          element={
            isOnboardingComplete ? 
            <Profile userId={userId} /> : 
            <Navigate to="/onboarding" />
          } 
        />
      </Routes>
      {showBottomNav && <BottomNav />}
    </>
  );
}

function App() {
  const [userId, setUserId] = useState(getUserId());
  const [isAuth, setIsAuth] = useState(isAuthenticated());
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuth && userId) {
      checkOnboardingStatus();
    } else {
      setLoading(false);
    }
  }, [isAuth, userId]);

  const checkOnboardingStatus = async () => {
    try {
      const response = await fetch(`${API}/user/profile?user_id=${userId}`);
      if (response.ok) {
        const userData = await response.json();
        setIsOnboardingComplete(userData.is_onboarding_complete || false);
      }
    } catch (error) {
      console.log('Error checking onboarding status');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (data) => {
    setUserId(data.user_id);
    setIsAuth(true);
    setIsOnboardingComplete(data.is_onboarding_complete || false);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading your destiny...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <AppContent 
          userId={userId} 
          isAuth={isAuth} 
          isOnboardingComplete={isOnboardingComplete}
          onAuthSuccess={handleAuthSuccess}
        />
      </BrowserRouter>
    </div>
  );
}

export default App;