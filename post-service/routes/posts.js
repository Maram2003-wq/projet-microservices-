const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// ── GET /api/posts ───────────────────────────────────────────
// Récupérer tous les posts avec pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const userId = req.query.userId;

    const filter = userId ? { userId } : { visibility: 'public' };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter)
    ]);

    res.json({
      posts,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });

  } catch (error) {
    console.error('Erreur get posts:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── POST /api/posts ──────────────────────────────────────────
// Créer un nouveau post
router.post('/', async (req, res) => {
  try {
    const { userId, content, image, visibility } = req.body;

    if (!userId || !content) {
      return res.status(400).json({ error: 'userId et content sont requis' });
    }

    const post = new Post({ userId, content, image, visibility });
    await post.save();

    res.status(201).json(post);

  } catch (error) {
    console.error('Erreur create post:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── GET /api/posts/:id ───────────────────────────────────────
// Récupérer un post par ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }

    res.json(post);

  } catch (error) {
    console.error('Erreur get post:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── DELETE /api/posts/:id ────────────────────────────────────
// Supprimer un post
router.delete('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }

    if (post.userId.toString() !== req.body.userId) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    await post.deleteOne();
    res.json({ message: 'Post supprimé' });

  } catch (error) {
    console.error('Erreur delete post:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── POST /api/posts/:id/like ─────────────────────────────────
// Liker un post
router.post('/:id/like', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }

    await post.incrementLikes();

    res.json({
      message: 'Post liké',
      likesCount: post.likesCount
    });

  } catch (error) {
    console.error('Erreur like post:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;