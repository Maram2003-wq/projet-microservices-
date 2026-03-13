const express = require('express');
const router = express.Router();
const Story = require('../models/Story');
const User = require('../models/User'); // Importer le modèle User

// Créer une story
router.post('/', async (req, res) => {
  try {
    const { userId, imageUrl } = req.body;
    
    if (!userId || !imageUrl) {
      return res.status(400).json({ error: 'userId et imageUrl sont requis' });
    }
    
    const story = new Story({ userId, imageUrl });
    await story.save();
    res.status(201).json(story);
  } catch (err) {
    console.error('Erreur création story:', err);
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les stories actives
router.get('/', async (req, res) => {
  try {
    const stories = await Story.find({
      expiresAt: { $gt: new Date() }
    }).populate('userId', 'username avatar');
    res.json(stories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Voir une story
router.put('/:id/view', async (req, res) => {
  try {
    const { userId } = req.body;
    const story = await Story.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { views: userId } },
      { new: true }
    );
    res.json(story);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer une story
router.delete('/:id', async (req, res) => {
  try {
    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: 'Story supprimée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
