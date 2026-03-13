import { useState, useEffect } from 'react';
import { likeAPI, commentAPI, bookmarkAPI } from '../api/client';

export default function PostCard({ post, userId, onDelete }) {
  const [likes, setLikes] = useState([]);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    fetchLikes();
    fetchComments();
    checkSaved();
  }, [post._id]);

  const checkSaved = async () => {
    try {
      const res = await bookmarkAPI.check(userId, post._id);
      setIsSaved(res.data.saved);
    } catch (err) {
      console.error('Erreur checkSaved:', err);
    }
  };

  const fetchLikes = async () => {
    try {
      const res = await likeAPI.getByPost(post._id);
      setLikes(res.data);
      setIsLiked(res.data.some(l => l.userId._id === userId));
      setLikeCount(res.data.length);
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
        setLikeCount(likeCount - 1);
      } else {
        await likeAPI.create(post._id, userId);
        setIsLiked(true);
        setLikeCount(likeCount + 1);
      }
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

  const handleSave = async () => {
    try {
      if (isSaved) {
        await bookmarkAPI.remove(userId, post._id);
        setIsSaved(false);
      } else {
        await bookmarkAPI.save(userId, post._id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Erreur save:', err);
    }
  };

  const authorInitials = post.userId?.username?.substring(0, 2).toUpperCase() || 'U';

  return (
    <div className="post-card">
      {/* Header */}
      <div className="post-header">
        <div className="post-author">
          <div className="avatar">{authorInitials}</div>
          <div className="author-info">
            <h4>{post.userId?.username || 'Utilisateur'}</h4>
            <small>{new Date(post.createdAt).toLocaleDateString('fr-FR')}</small>
          </div>
        </div>
        {userId === post.userId?._id && (
          <button
            className="post-menu"
            onClick={() => onDelete(post._id)}
            title="Supprimer"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            ⋮
          </button>
        )}
      </div>

      {/* Image */}
      {post.image && <img src={post.image} alt="post" className="post-image" />}

      {/* Actions */}
      <div className="post-actions">
        <button className={`action-btn ${isLiked ? 'liked' : ''}`} onClick={handleLike}>
          {isLiked ? '❤️' : '🤍'}
        </button>
        <button className="action-btn" onClick={() => setShowComments(!showComments)}>
          💬
        </button>
        <button className="action-btn">📤</button>
        <button className={`action-btn ${isSaved ? 'saved' : ''}`} style={{ marginLeft: 'auto' }} onClick={handleSave}>
          {isSaved ? '🔖' : '📌'}
        </button>
      </div>

      {/* Likes */}
      {likeCount > 0 && (
        <div className="post-likes">
          {likeCount} {likeCount === 1 ? 'like' : 'likes'}
        </div>
      )}

      {/* Caption */}
      <div className="post-caption">
        <strong>{post.userId?.username}</strong> {post.content}
      </div>

      {/* View Comments Link */}
      {comments.length > 0 && (
        <div className="view-comments" onClick={() => setShowComments(!showComments)}>
          Voir les {comments.length} commentai{comments.length > 1 ? 'res' : 're'}
        </div>
      )}

      {/* Comments Section */}
      {showComments && (
        <div className="comments-section">
          {comments.slice(-3).map(comment => (
            <div key={comment._id} className="comment-item">
              <span className="comment-author">{comment.userId?.username}</span>
              <span className="comment-text">{comment.content}</span>
            </div>
          ))}

          <div className="comment-input-container">
            <input
              type="text"
              className="comment-input"
              placeholder="Ajouter un commentaire..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleComment()}
            />
            <button
              className="comment-submit"
              onClick={handleComment}
              disabled={!newComment.trim()}
            >
              Publier
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
