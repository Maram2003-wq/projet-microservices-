import { useState, useEffect } from 'react';
import { likeAPI, postAPI } from '../api/client';
import Sidebar from '../components/Sidebar';
import PostCardInstagram from '../components/PostCardInstagram';

export default function LikedPostsPage() {
  const userId = localStorage.getItem('userId');
  const [likedPostIds, setLikedPostIds] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLikedPosts();
  }, []);

  const fetchLikedPosts = async () => {
    try {
      // Récupérer tous les likes de l'utilisateur
      // On va chercher dans tous les posts ceux qu'il a aimés
      const postsRes = await postAPI.getAll();
      const allPosts = postsRes.data;

      // Pour chaque post, vérifier si l'utilisateur l'a aimé
      const likedPosts = [];
      for (const post of allPosts) {
        try {
          const likesRes = await likeAPI.getByPost(post._id);
          const likes = likesRes.data;
          if (likes.some(l => l.userId === userId || l.userId._id === userId)) {
            likedPosts.push(post);
          }
        } catch (err) {
          console.error('Erreur get likes for post:', err);
        }
      }
      setPosts(likedPosts);
    } catch (err) {
      console.error('Erreur fetch liked posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await postAPI.delete(postId);
      fetchLikedPosts();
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
            <h2 style={{ margin: '0 0 8px 0' }}>❤️ Posts Aimés</h2>
            <p style={{ margin: '0', color: '#65676b', fontSize: '14px' }}>
              {posts.length} post{posts.length > 1 ? 's' : ''} aimé{posts.length > 1 ? 's' : ''}
            </p>
          </div>

          {posts.length > 0 ? (
            posts.map(post => (
              <PostCardInstagram key={post._id} post={post} userId={userId} onDelete={handleDeletePost} />
            ))
          ) : (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: '#65676b' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
              <div>Aucun post aimé pour le moment</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
