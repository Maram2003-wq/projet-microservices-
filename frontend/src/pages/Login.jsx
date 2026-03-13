import { useState } from 'react';
import { userAPI } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('=== LOGIN START ===');
      console.log('Email:', email, 'Password:', password.substring(0, 3) + '***');
      
      let res;
      if (isRegister) {
        console.log('Registering...');
        res = await userAPI.register(username, email, password);
      } else {
        console.log('Logging in...');
        res = await userAPI.login(email, password);
      }

      console.log('Response:', res.data);
      
      if (!res.data.token) {
        throw new Error('Token manquant dans la réponse');
      }
      if (!res.data.user._id) {
        throw new Error('User ID manquant dans la réponse');
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user._id);
      localStorage.setItem('username', res.data.user.username);
      
      console.log('✅ Login réussi, redirection à /home');
      navigate('/home');
    } catch (err) {
      console.error('❌ Erreur:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Erreur lors de l\'authentification';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '50px' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>
          {isRegister ? '📝 Créer un compte' : '🔐 Se connecter'}
        </h1>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Nom d'utilisateur</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="alice"
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="alice@example.com"
            />
          </div>

          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? '⏳ Chargement...' : (isRegister ? 'Créer un compte' : 'Se connecter')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '15px' }}>
          {isRegister ? 'Vous avez déjà un compte? ' : 'Pas de compte? '}
          <button
            onClick={() => setIsRegister(!isRegister)}
            style={{ background: 'none', color: '#667eea', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          >
            {isRegister ? 'Se connecter' : 'S\'inscrire'}
          </button>
        </p>

        {!isRegister && (
          <div style={{ 
            marginTop: '20px', 
            padding: '12px', 
            background: '#e8f4f8', 
            borderRadius: '8px',
            borderLeft: '4px solid #0095f6',
            fontSize: '13px'
          }}>
            <strong>🧪 Comptes de test:</strong>
            <div style={{ marginTop: '8px', lineHeight: '1.6' }}>
              • alice@example.com / password123<br/>
              • bob@example.com / password123<br/>
              • charlie@example.com / password123
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
