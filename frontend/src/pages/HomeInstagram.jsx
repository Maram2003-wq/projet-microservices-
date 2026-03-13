import { useState, useEffect } from 'react';
import { postAPI, storyAPI, userAPI } from '../api/client';
import Sidebar from '../components/Sidebar';
import StoriesSection from '../components/StoriesSection';
import PostCardInstagram from '../components/PostCardInstagram';

export default function HomePageInstagram() {
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username');
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [following, setFollowing] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [storyImageUrl, setStoryImageUrl] = useState('');

  useEffect(() => {
    fetchFollowing();
    fetchPosts();
    fetchStories();
    
    // Listener pour ouvrir le modal de création de story
    window.addEventListener('openStoryModal', () => setShowStoryModal(true));
    return () => window.removeEventListener('openStoryModal', () => setShowStoryModal(true));
  }, []);

  // Quand les posts ou following changent, filtrer les posts
  useEffect(() => {
    const filtered = posts.filter(post => {
      const postUserId = post.userId?._id || post.userId;
      // Afficher si c'est mon propre post ou si c'est d'un utilisateur que je suis
      return postUserId === userId || following.some(u => u._id === postUserId);
    });
    setFilteredPosts(filtered);
  }, [posts, following, userId]);

  const fetchFollowing = async () => {
    try {
      const res = await userAPI.getFollowing(userId);
      setFollowing(res.data);
    } catch (err) {
      console.error('Erreur following:', err);
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await postAPI.getAll();
      setPosts(res.data);
    } catch (err) {
      setError('Erreur lors du chargement des posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStories = async () => {
    try {
      const res = await storyAPI.getAll();
      // Les données retournées par axios sont dans res.data
      setStories(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Erreur stories:', err);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    try {
      await postAPI.create(newPostContent, newPostImage);
      setNewPostContent('');
      setNewPostImage('');
      setShowCreateModal(false);
      fetchPosts();
    } catch (err) {
      setError('Erreur lors de la création du post');
      console.error(err);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await postAPI.delete(postId);
      fetchPosts();
    } catch (err) {
      console.error('Erreur suppression:', err);
    }
  };

  const handleCreateStory = async () => {
    if (!storyImageUrl.trim()) return;
    try {
      console.log('Création story avec userId:', userId, 'imageUrl:', storyImageUrl);
      await storyAPI.create(userId, storyImageUrl);
      console.log('Story créée avec succès!');
      setStoryImageUrl('');
      setShowStoryModal(false);
      fetchStories();
    } catch (err) {
      console.error('Erreur création story:', err.response?.data || err.message);
      setError('Erreur lors de la création de la story: ' + (err.response?.data?.error || err.message));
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
          {/* Create Post */}
          <div className="create-post-container">
            <div className="create-post-input">
              <div className="avatar" style={{ flexShrink: 0 }}>{username?.charAt(0).toUpperCase()}</div>
              <input
                type="text"
                placeholder="À quoi penses-tu?"
                onClick={() => setShowCreateModal(true)}
                style={{ cursor: 'pointer' }}
              />
              <div className="create-post-icons">
                <span className="create-post-icon">📷</span>
                <span className="create-post-icon">😊</span>
              </div>
            </div>
          </div>

          {/* Stories */}
          <StoriesSection userId={userId} stories={stories} />

          {/* Posts */}
          {error && (
            <div style={{ padding: '12px 16px', background: '#fee', color: '#c33', borderRadius: '4px', margin: '12px' }}>
              {error}
            </div>
          )}

          {filteredPosts.length > 0 ? (
            filteredPosts.map(post => (
              <PostCardInstagram key={post._id} post={post} userId={userId} onDelete={handleDeletePost} />
            ))
          ) : (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: '#65676b' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
              <div>Aucun post</div>
              <div style={{ fontSize: '12px', marginTop: '8px' }}>Suit des utilisateurs pour voir leurs posts...</div>
            </div>
          )}
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Créer un post</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>
                ✕
              </button>
            </div>

            <div className="form-group">
              <label>Contenu</label>
              <textarea
                placeholder="Partage ta pensée..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                rows="4"
              />
            </div>

            <div className="form-group">
              <label>URL de l'image (optionnel)</label>
              <input
                type="url"
                placeholder="https://example.com/image.jpg"
                value={newPostImage}
                onChange={(e) => setNewPostImage(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                Annuler
              </button>
              <button className="btn btn-primary" onClick={handleCreatePost}>
                Publier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {showStoryModal && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Créer une story</h2>
              <button className="modal-close" onClick={() => setShowStoryModal(false)}>
                ✕
              </button>
            </div>

            <div className="form-group">
              <label>URL de l'image</label>
              <input
                type="url"
                placeholder="https://example.com/story.jpg"
                value={storyImageUrl}
                onChange={(e) => setStoryImageUrl(e.target.value)}
              />
            </div>

            {storyImageUrl && (
              <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                <img 
                  src={storyImageUrl} 
                  alt="preview" 
                  style={{ maxWidth: '200px', maxHeight: '300px', borderRadius: '8px' }} 
                />
              </div>
            )}

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setShowStoryModal(false)}>
                Annuler
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCreateStory}
                disabled={!storyImageUrl.trim()}
              >
                Publier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
