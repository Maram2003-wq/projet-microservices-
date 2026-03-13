const express = require('express');
const router = express.Router();
const Bookmark = require('../models/Bookmark');

// Ajouter un bookmark
router.post('/save', async (req, res) => {
  try {
    const { userId, postId } = req.body;
    const bookmark = new Bookmark({ userId, postId });
    await bookmark.save();
    res.status(201).json(bookmark);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Post déjà enregistré' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Récupérer tous les bookmarks d'un utilisateur
router.get('/user/:userId', async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.params.userId });
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vérifier si un post est enregistré
router.get('/check/:userId/:postId', async (req, res) => {
  try {
    const bookmark = await Bookmark.findOne({
      userId: req.params.userId,
      postId: req.params.postId
    });
    res.json({ saved: !!bookmark });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer un bookmark
router.delete('/remove', async (req, res) => {
  try {
    const { userId, postId } = req.body;
    await Bookmark.findOneAndDelete({ userId, postId });
    res.json({ message: 'Post désélectionné' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
