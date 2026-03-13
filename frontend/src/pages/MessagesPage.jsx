import { useState, useEffect } from 'react';
import { messageAPI, userAPI } from '../api/client';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

export default function MessagesPage() {
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username');
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConversations();
    fetchUsers();
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await messageAPI.getConversations(userId);
      setConversations(res.data);
    } catch (err) {
      console.error('Erreur conversations:', err);
      setError('Erreur lors du chargement des conversations');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await userAPI.getAll();
      // Filtrer l'utilisateur courant
      setUsers(res.data.filter(u => u._id !== userId));
    } catch (err) {
      console.error('Erreur users:', err);
    }
  };

  const handleStartConversation = async (recipientId) => {
    try {
      // Vérifier si une conversation existe déjà
      const existing = conversations.find(c =>
        c.participants.some(p => p._id === recipientId)
      );

      if (existing) {
        setSelectedConversation(existing);
      } else {
        // Créer une nouvelle conversation vide
        const recipient = users.find(u => u._id === recipientId);
        setSelectedConversation({
          _id: null,
          participants: [{ _id: userId, username }, recipient],
          messages: []
        });
      }
      setSearchQuery('');
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <div style={{ display: 'flex', height: '100vh' }}>
          {/* Liste des conversations */}
          <div style={{
            width: '360px',
            borderRight: '1px solid #e5e5e5',
            display: 'flex',
            flexDirection: 'column',
            background: 'white'
          }}>
            {/* Header */}
            <div style={{ padding: '16px', borderBottom: '1px solid #e5e5e5' }}>
              <h2 style={{ margin: '0 0 12px 0', fontSize: '32px', fontWeight: '800' }}>Messages</h2>
              <input
                type="text"
                placeholder="Chercher une conversation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '20px',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Messages ou utilisateurs suggestions */}
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {searchQuery ? (
                // Mode recherche - afficher les utilisateurs
                <>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map(user => (
                      <div
                        key={user._id}
                        onClick={() => handleStartConversation(user._id)}
                        style={{
                          padding: '12px 16px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #f0f0f0',
                          transition: 'background 0.2s'
                        }}
                        onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'}
                        onMouseOut={e => e.currentTarget.style.background = 'white'}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '20px',
                            fontWeight: 'bold',
                            flexShrink: 0
                          }}>
                            {user.username?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: '500' }}>{user.username}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '16px', textAlign: 'center', color: '#65676b' }}>
                      Aucun utilisateur trouvé
                    </div>
                  )}
                </>
              ) : (
                // Mode normal - afficher les conversations
                <>
                  {conversations.length > 0 ? (
                    conversations.map(conv => {
                      const recipient = conv.participants.find(p => p._id !== userId);
                      return (
                        <div
                          key={conv._id}
                          onClick={() => setSelectedConversation(conv)}
                          style={{
                            padding: '12px 16px',
                            cursor: 'pointer',
                            borderBottom: '1px solid #f0f0f0',
                            background: selectedConversation?._id === conv._id ? '#f0f0f0' : 'white',
                            transition: 'background 0.2s'
                          }}
                          onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'}
                          onMouseOut={e => e.currentTarget.style.background = selectedConversation?._id === conv._id ? '#f0f0f0' : 'white'}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '20px',
                              fontWeight: 'bold',
                              flexShrink: 0
                            }}>
                              {recipient?.username?.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: '500' }}>{recipient?.username}</div>
                              <div style={{
                                fontSize: '13px',
                                color: '#65676b',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                                {conv.lastMessageText || 'Pas de messages'}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ padding: '16px', textAlign: 'center', color: '#65676b' }}>
                      <div style={{ fontSize: '32px', marginBottom: '8px' }}>💬</div>
                      Aucune conversation
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Fenêtre de chat */}
          {selectedConversation ? (
            <ChatWindow
              conversation={selectedConversation}
              userId={userId}
              onBack={() => setSelectedConversation(null)}
              onMessageSent={fetchConversations}
            />
          ) : (
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#65676b',
              flexDirection: 'column'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>💬</div>
              <div style={{ fontSize: '16px', fontWeight: '500' }}>Tes messages</div>
              <div style={{ fontSize: '13px', marginTop: '8px' }}>
                Envoie un message privé pour démarrer une conversation
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
