import { useState, useEffect } from 'react';
import { bookmarkAPI, postAPI } from '../api/client';
import Sidebar from '../components/Sidebar';
import PostCardInstagram from '../components/PostCardInstagram';

export default function SavedPostsPage() {
  const userId = localStorage.getItem('userId');
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const fetchSavedPosts = async () => {
    try {
      // Récupérer les bookmarks de l'utilisateur
      const bookmarksRes = await bookmarkAPI.getAll(userId);
      const postIds = bookmarksRes.data.map(b => b.postId);
      setSavedPostIds(postIds);

      // Récupérer tous les posts
      const postsRes = await postAPI.getAll();
      const allPosts = postsRes.data;

      // Filtrer les posts enregistrés
      const saved = allPosts.filter(p => postIds.includes(p._id));
      setPosts(saved);
    } catch (err) {
      console.error('Erreur fetch saved posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await postAPI.delete(postId);
      fetchSavedPosts();
    } catch (err) {
      console.error('Erreur suppression:', err);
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
          <div style={{ padding: '16px', borderBottom: '1px solid #dbdbdb', background: 'white' }}>
            <h2 style={{ margin: '0 0 8px 0' }}>📌 Posts Enregistrés</h2>
            <p style={{ margin: '0', color: '#65676b', fontSize: '14px' }}>
              {posts.length} post{posts.length > 1 ? 's' : ''} enregistré{posts.length > 1 ? 's' : ''}
            </p>
          </div>

          {posts.length > 0 ? (
            posts.map(post => (
              <PostCardInstagram key={post._id} post={post} userId={userId} onDelete={handleDeletePost} />
            ))
          ) : (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: '#65676b' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
              <div>Aucun post enregistré pour le moment</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
