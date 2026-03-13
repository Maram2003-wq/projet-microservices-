import { useState, useEffect } from 'react';
import { userAPI } from '../api/client';
import Sidebar from '../components/Sidebar';

export default function DiscoverPage() {
  const userId = localStorage.getItem('userId');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followingUsers, setFollowingUsers] = useState(new Set());
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSuggestions();
    fetchFollowing();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const res = await userAPI.getSuggestions(userId);
      setSuggestions(res.data);
    } catch (err) {
      console.error('Erreur suggestions:', err);
      setError('Erreur lors du chargement des suggestions');
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowing = async () => {
    try {
      const res = await userAPI.getFollowing(userId);
      const followingIds = res.data.map(u => u._id);
      setFollowingUsers(new Set(followingIds));
    } catch (err) {
      console.error('Erreur following:', err);
    }
  };

  const handleFollow = async (userIdToFollow) => {
    try {
      await userAPI.follow(userIdToFollow, userId);
      setFollowingUsers(new Set([...followingUsers, userIdToFollow]));
      // Retirer l'utilisateur de la liste des suggestions
      setSuggestions(suggestions.filter(u => u._id !== userIdToFollow));
    } catch (err) {
      console.error('Erreur follow:', err);
      setError('Erreur lors du suivi');
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <div className="feed" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '24px' }}>⏳ Chargement...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar />

      <div className="main-content">
        <div className="feed">
          <div style={{ padding: '20px', borderBottom: '1px solid #e5e5e5' }}>
            <h2 style={{ margin: '0 0 10px 0' }}>🔍 Découvrir</h2>
            <p style={{ margin: 0, color: '#65676b', fontSize: '14px' }}>Suggestions d'utilisateurs à suivre</p>
          </div>

          {error && (
            <div style={{ padding: '12px 16px', background: '#fee', color: '#c33', borderRadius: '4px', margin: '12px' }}>
              {error}
            </div>
          )}

          {suggestions.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', padding: '16px' }}>
              {suggestions.map(user => (
                <div
                  key={user._id}
                  style={{
                    background: '#fff',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    padding: '16px',
                    textAlign: 'center'
                  }}
                >
                  <div
                    style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 12px',
                      fontSize: '32px',
                      fontWeight: 'bold',
                      color: 'white'
                    }}
                  >
                    {user.username?.charAt(0).toUpperCase()}
                  </div>

                  <div style={{ fontWeight: '600', marginBottom: '4px' }}>{user.username}</div>
                  <div style={{ fontSize: '12px', color: '#65676b', marginBottom: '12px' }}>
                    {user.followers?.length || 0} abonnés
                  </div>

                  <button
                    onClick={() => handleFollow(user._id)}
                    style={{
                      width: '100%',
                      padding: '8px 16px',
                      background: '#0095f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={e => e.target.style.background = '#0085e0'}
                    onMouseOut={e => e.target.style.background = '#0095f6'}
                  >
                    Suivre
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: '#65676b' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>✨</div>
              <div>Tu suis déjà tout le monde!</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
