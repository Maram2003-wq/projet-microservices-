import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Sidebar() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  const handleCreateStory = () => {
    // Déclencher l'événement pour ouvrir le modal
    window.dispatchEvent(new Event('openStoryModal'));
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">📷 InstaClone</div>

      <ul className="sidebar-menu">
        <li className="sidebar-item active" onClick={() => navigate('/home')}>
          <span>🏠</span>
          <span>Accueil</span>
        </li>
        <li className="sidebar-item" onClick={() => navigate('/discover')}>
          <span>🔍</span>
          <span>Découvrir</span>
        </li>
        <li className="sidebar-item" onClick={() => navigate('/liked')}>
          <span>❤️</span>
          <span>J'aime</span>
        </li>
        <li className="sidebar-item" onClick={() => navigate('/messages')}>
          <span>💬</span>
          <span>Messages</span>
        </li>
        <li className="sidebar-item" onClick={() => navigate('/saved')}>
          <span>📌</span>
          <span>Enregistré</span>
        </li>
        <li className="sidebar-item" onClick={() => navigate('/profile')}>
          <span>👤</span>
          <span>Profil</span>
        </li>
        <li className="sidebar-item" onClick={handleCreateStory}>
          <span>📸</span>
          <span>Story</span>
        </li>
        <li className="sidebar-item">
          <span>⚙️</span>
          <span>Paramètres</span>
        </li>
      </ul>

      <button
        onClick={handleLogout}
        style={{
          position: 'fixed',
          bottom: 20,
          left: 20,
          width: 'calc(250px - 40px)',
          padding: '10px',
          background: '#e74c3c',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: '600'
        }}
      >
        Quitter
      </button>
    </div>
  );
}
