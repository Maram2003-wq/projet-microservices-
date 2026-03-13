const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');

// Créer un commentaire
router.post('/', async (req, res) => {
  try {
    const { postId, userId, content } = req.body;
    const comment = new Comment({ postId, userId, content });
    await comment.save();
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les commentaires d'un post
router.get('/post/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ postId: req.params.postId });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Modifier un commentaire
router.put('/:id', async (req, res) => {
  try {
    const { content } = req.body;
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { content },
      { new: true }
    );
    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer un commentaire
router.delete('/:id', async (req, res) => {
  try {
    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Commentaire supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
