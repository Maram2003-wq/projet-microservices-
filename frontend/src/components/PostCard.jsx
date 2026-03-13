import { useState, useEffect } from 'react';
import { likeAPI, commentAPI } from '../api/client';

export default function PostCard({ post, userId, onDelete, onUpdate }) {
  const [likes, setLikes] = useState([]);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    fetchLikes();
    fetchComments();
  }, [post._id]);

  const fetchLikes = async () => {
    try {
      const res = await likeAPI.getByPost(post._id);
      setLikes(res.data);
      setIsLiked(res.data.some(l => l.userId._id === userId));
    } catch (err) {
      console.error('Erreur fetchLikes:', err);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await commentAPI.getByPost(post._id);
      setComments(res.data);
    } catch (err) {
      console.error('Erreur fetchComments:', err);
    }
  };

  const handleLike = async () => {
    try {
      if (isLiked) {
        await likeAPI.delete(post._id, userId);
        setIsLiked(false);
      } else {
        await likeAPI.create(post._id, userId);
        setIsLiked(true);
      }
      fetchLikes();
    } catch (err) {
      console.error('Erreur like:', err);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;
    try {
      await commentAPI.create(post._id, userId, newComment);
      setNewComment('');
      fetchComments();
    } catch (err) {
      console.error('Erreur comment:', err);
    }
  };

  return (
    <div className="card">
      <div className="flex-between">
        <div>
          <h3>{post.userId?.username || 'Utilisateur'}</h3>
          <small>{new Date(post.createdAt).toLocaleDateString()}</small>
        </div>
        {userId === post.userId?._id && (
          <button onClick={() => onDelete(post._id)}>Supprimer</button>
        )}
      </div>

      <p style={{ margin: '10px 0' }}>{post.content}</p>

      {post.imageUrl && (
        <img src={post.imageUrl} alt="post" style={{ maxWidth: '100%', borderRadius: '8px', marginBottom: '10px' }} />
      )}

      <div className="flex" style={{ marginTop: '10px' }}>
        <button onClick={handleLike} style={{ background: isLiked ? '#e74c3c' : '#667eea' }}>
          ❤️ Like ({likes.length})
        </button>
        <button onClick={() => setShowComments(!showComments)}>
          💬 Commentaires ({comments.length})
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #ddd' }}>
          <div className="form-group">
            <textarea
              placeholder="Ajouter un commentaire..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows="2"
            />
            <button onClick={handleComment}>Commenter</button>
          </div>

          <div>
            {comments.map(comment => (
              <div key={comment._id} style={{ background: '#f9f9f9', padding: '10px', borderRadius: '8px', marginBottom: '10px' }}>
                <strong>{comment.userId?.username}</strong>
                <p>{comment.content}</p>
                <small>{new Date(comment.createdAt).toLocaleDateString()}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
