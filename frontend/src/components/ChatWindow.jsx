import { useState, useEffect, useRef } from 'react';
import { messageAPI } from '../api/client';

export default function ChatWindow({ conversation, userId, onBack, onMessageSent }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  const recipient = conversation.participants.find(p => p._id !== userId);

  useEffect(() => {
    if (conversation._id) {
      fetchMessages();
      // Marquer comme lu
      markAsRead();
    } else {
      setMessages([]);
      setLoading(false);
    }
  }, [conversation._id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const res = await messageAPI.getMessages(conversation._id);
      setMessages(res.data);
    } catch (err) {
      console.error('Erreur messages:', err);
      setError('Erreur lors du chargement des messages');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async () => {
    try {
      await messageAPI.markAsRead(conversation._id, userId);
    } catch (err) {
      console.error('Erreur mark as read:', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const newMessage = {
        senderId: userId,
        recipientId: recipient._id,
        text: text.trim()
      };

      const res = await messageAPI.sendMessage(
        userId,
        recipient._id,
        text.trim(),
        null
      );

      // Ajouter le message à la liste
      setMessages([...messages, res.data]);
      setText('');
      onMessageSent?.();

      // Scroll vers le bas
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      console.error('Erreur envoi message:', err);
      setError('Erreur lors de l\'envoi du message');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await messageAPI.deleteMessage(messageId);
      setMessages(messages.filter(m => m._id !== messageId));
    } catch (err) {
      console.error('Erreur suppression:', err);
    }
  };

  if (loading) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>⏳ Chargement...</div>
      </div>
    );
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: 'white'
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid #e5e5e5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#0095f6'
            }}
          >
            ←
          </button>
          <div>
            <div style={{ fontWeight: '600' }}>{recipient?.username}</div>
            <div style={{ fontSize: '12px', color: '#65676b' }}>Actif maintenant</div>
          </div>
        </div>
        <button
          style={{
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: '#0095f6'
          }}
        >
          ℹ️
        </button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        background: 'white'
      }}>
        {messages.length === 0 ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            flexDirection: 'column',
            color: '#65676b'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              {recipient?.username?.charAt(0).toUpperCase()}
            </div>
            <div style={{ fontSize: '16px', fontWeight: '600' }}>
              {recipient?.username}
            </div>
            <div style={{ fontSize: '13px', marginTop: '4px' }}>
              Commence une conversation
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isOwnMessage = msg.senderId === userId;
            return (
              <div
                key={msg._id}
                style={{
                  display: 'flex',
                  justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                  marginBottom: '12px'
                }}
                onMouseOver={(e) => {
                  const deleteBtn = e.currentTarget.querySelector('[data-delete-btn]');
                  if (deleteBtn && isOwnMessage) deleteBtn.style.opacity = '1';
                }}
                onMouseOut={(e) => {
                  const deleteBtn = e.currentTarget.querySelector('[data-delete-btn]');
                  if (deleteBtn) deleteBtn.style.opacity = '0';
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '8px',
                  maxWidth: '60%',
                  flexDirection: isOwnMessage ? 'row-reverse' : 'row'
                }}>
                  {!isOwnMessage && (
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      flexShrink: 0
                    }}>
                      {recipient?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isOwnMessage ? 'flex-end' : 'flex-start',
                    gap: '4px'
                  }}>
                    <div style={{
                      background: isOwnMessage ? '#0095f6' : '#e5e5ea',
                      color: isOwnMessage ? 'white' : '#000',
                      padding: '8px 12px',
                      borderRadius: '18px',
                      wordWrap: 'break-word',
                      fontSize: '13px',
                      position: 'relative'
                    }}>
                      {msg.text}

                      {isOwnMessage && (
                        <button
                          data-delete-btn
                          onClick={() => handleDeleteMessage(msg._id)}
                          style={{
                            position: 'absolute',
                            right: '-30px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '16px',
                            opacity: '0',
                            transition: 'opacity 0.2s'
                          }}
                        >
                          ❌
                        </button>
                      )}
                    </div>

                    <div style={{
                      fontSize: '11px',
                      color: '#65676b'
                    }}>
                      {new Date(msg.createdAt).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        style={{
          padding: '12px 20px',
          borderTop: '1px solid #e5e5e5',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-end'
        }}
      >
        <input
          type="text"
          placeholder="Aa"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{
            flex: 1,
            padding: '10px 16px',
            border: '1px solid #e5e5e5',
            borderRadius: '20px',
            fontSize: '13px',
            outline: 'none',
            boxSizing: 'border-box'
          }}
        />
        <button
          type="submit"
          disabled={!text.trim()}
          style={{
            background: text.trim() ? '#0095f6' : '#e5e5e5',
            color: text.trim() ? 'white' : '#65676b',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            cursor: text.trim() ? 'pointer' : 'not-allowed',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s'
          }}
        >
          ➤
        </button>
      </form>
    </div>
  );
}
