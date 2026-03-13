import { useState, useEffect } from 'react';
import { postAPI, storyAPI } from '../api/client';
import PostCard from '../components/PostCard';
import StoryCard from '../components/StoryCard';

export default function HomePage() {
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username');
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPosts();
    fetchStories();
  }, []);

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
      setStories(res.data);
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

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  if (loading) return <div className="container"><div className="loading">⏳ Chargement...</div></div>;

  return (
    <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh', paddingBottom: '50px' }}>
      {/* Header */}
      <div style={{ background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', padding: '15px 0', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="container flex-between">
          <h1 style={{ color: '#667eea' }}>📱 Social Media</h1>
          <div className="flex">
            <span style={{ fontWeight: 'bold' }}>👋 {username}</span>
            <button onClick={handleLogout} style={{ background: '#e74c3c' }}>Quitter</button>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: '20px' }}>
        {error && <div className="error">{error}</div>}

        {/* Stories Section */}
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ color: 'white', marginBottom: '10px' }}>📖 Stories</h2>
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', overflowX: 'auto', display: 'flex' }}>
            {stories.length > 0 ? (
              stories.map(story => (
                <StoryCard key={story._id} story={story} userId={userId} />
              ))
            ) : (
              <p style={{ color: '#999' }}>Pas de stories pour le moment</p>
            )}
          </div>
        </div>

        {/* Create Post Section */}
        <div className="card">
          <h2 style={{ marginBottom: '15px' }}>✍️ Créer un post</h2>
          <div className="form-group">
            <textarea
              placeholder="Quoi de neuf?"
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              rows="3"
            />
          </div>
          <div className="form-group">
            <input
              type="url"
              placeholder="URL de l'image (optionnel)"
              value={newPostImage}
              onChange={(e) => setNewPostImage(e.target.value)}
            />
          </div>
          <button onClick={handleCreatePost} style={{ width: '100%' }}>Publier</button>
        </div>

        {/* Posts Section */}
        <h2 style={{ color: 'white', marginTop: '30px', marginBottom: '15px' }}>📰 Posts Feed</h2>
        {posts.length > 0 ? (
          posts.map(post => (
            <PostCard
              key={post._id}
              post={post}
              userId={userId}
              onDelete={handleDeletePost}
              onUpdate={fetchPosts}
            />
          ))
        ) : (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#999' }}>Aucun post pour le moment</p>
          </div>
        )}
      </div>
    </div>
  );
}
