export default function SuggestionsPanel() {
  const suggestions = [
    { id: 1, username: 'alice_wonder', avatar: 'A' },
    { id: 2, username: 'bob_builder', avatar: 'B' },
    { id: 3, username: 'charlie_day', avatar: 'C' },
    { id: 4, username: 'diana_prince', avatar: 'D' },
    { id: 5, username: 'evan_rachel', avatar: 'E' }
  ];

  return (
    <div className="suggestions-panel">
      <div className="suggestions-header">
        À découvrir
        <a href="#">Tout voir</a>
      </div>

      {suggestions.map(user => (
        <div key={user.id} className="suggestion-item">
          <div className="suggestion-info">
            <div className="avatar" style={{ width: '35px', height: '35px', fontSize: '12px' }}>
              {user.avatar}
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600' }}>{user.username}</div>
              <div style={{ fontSize: '12px', color: '#65676b' }}>Suivi par amis</div>
            </div>
          </div>
          <button className="suggestion-btn">Suivre</button>
        </div>
      ))}

      <div style={{ fontSize: '12px', color: '#65676b', marginTop: '20px', padding: '20px 0' }}>
        © 2024 InstaClone | À propos | Aide | Conditions | Confidentialité
      </div>
    </div>
  );
}
