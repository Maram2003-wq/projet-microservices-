const express = require('express');
const router = express.Router();
const Like = require('../models/Like');

// Ajouter un like
router.post('/', async (req, res) => {
  try {
    const { postId, userId } = req.body;
    const like = new Like({ postId, userId });
    await like.save();
    res.status(201).json(like);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Vous avez déjà liké ce post' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les likes d'un post
router.get('/post/:postId', async (req, res) => {
  try {
    const likes = await Like.find({ postId: req.params.postId });
    res.json(likes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Compter les likes d'un post
router.get('/post/:postId/count', async (req, res) => {
  try {
    const count = await Like.countDocuments({ postId: req.params.postId });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer un like
router.delete('/', async (req, res) => {
  try {
    const { postId, userId } = req.body;
    await Like.findOneAndDelete({ postId, userId });
    res.json({ message: 'Like supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
