import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/Login';
import HomePageInstagram from './pages/HomeInstagram';
import SavedPostsPage from './pages/SavedPosts';
import LikedPostsPage from './pages/LikedPosts';
import ProfilePage from './pages/Profile';
import DiscoverPage from './pages/DiscoverPage';
import MessagesPage from './pages/MessagesPage';

function App() {
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <Router>
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to="/home" /> : <LoginPage />} />
        <Route path="/home" element={isAuthenticated ? <HomePageInstagram /> : <Navigate to="/" />} />
        <Route path="/discover" element={isAuthenticated ? <DiscoverPage /> : <Navigate to="/" />} />
        <Route path="/messages" element={isAuthenticated ? <MessagesPage /> : <Navigate to="/" />} />
        <Route path="/saved" element={isAuthenticated ? <SavedPostsPage /> : <Navigate to="/" />} />
        <Route path="/liked" element={isAuthenticated ? <LikedPostsPage /> : <Navigate to="/" />} />
        <Route path="/profile" element={isAuthenticated ? <ProfilePage /> : <Navigate to="/" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
