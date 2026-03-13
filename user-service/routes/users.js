const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ── POST /api/users/register ─────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    if (existingUser) {
      return res.status(400).json({ error: 'Utilisateur déjà existant' });
    }

    const user = new User({ username, email, password });
    await user.save();

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ user, token });

  } catch (error) {
    console.error('Erreur register:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── POST /api/users/login ────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ user, token });

  } catch (error) {
    console.error('Erreur login:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── GET /api/users ──────────────────────────────────────────
// Récupérer tous les utilisateurs
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, 'username email followers following')
      .populate('followers', 'username')
      .populate('following', 'username');
    res.json(users);
  } catch (error) {
    console.error('Erreur get users:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── POST /api/users/:id/follow ───────────────────────────────
// Suivre un utilisateur
router.post('/:id/follow', async (req, res) => {
  try {
    const { currentUserId } = req.body;

    if (!currentUserId) {
      return res.status(400).json({ error: 'currentUserId requis' });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(currentUserId);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Éviter les doublons
    if (!currentUser.following.includes(req.params.id)) {
      currentUser.following.push(req.params.id);
      userToFollow.followers.push(currentUserId);
      
      await currentUser.save();
      await userToFollow.save();
    }

    res.json({ message: 'Suivi avec succès', currentUser, userToFollow });

  } catch (error) {
    console.error('Erreur follow:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── POST /api/users/:id/unfollow ────────────────────────────
// Se désabonner
router.post('/:id/unfollow', async (req, res) => {
  try {
    const { currentUserId } = req.body;

    if (!currentUserId) {
      return res.status(400).json({ error: 'currentUserId requis' });
    }

    const userToUnfollow = await User.findById(req.params.id);
    const currentUser = await User.findById(currentUserId);

    if (!userToUnfollow || !currentUser) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    currentUser.following = currentUser.following.filter(
      id => id.toString() !== req.params.id
    );
    userToUnfollow.followers = userToUnfollow.followers.filter(
      id => id.toString() !== currentUserId
    );

    await currentUser.save();
    await userToUnfollow.save();

    res.json({ message: 'Désabonné avec succès', currentUser, userToUnfollow });

  } catch (error) {
    console.error('Erreur unfollow:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── GET /api/users/:id/followers ────────────────────────────
router.get('/:id/followers', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'username email');
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    res.json(user.followers);
  } catch (error) {
    console.error('Erreur get followers:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── GET /api/users/:id/following ────────────────────────────
router.get('/:id/following', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('following', 'username email');
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    res.json(user.following);
  } catch (error) {
    console.error('Erreur get following:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── GET /api/users/:id/suggestions ──────────────────────────
// Suggérer des utilisateurs à suivre
router.get('/:id/suggestions', async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.id);
    if (!currentUser) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Trouver les utilisateurs que tu ne suis pas et qui ne te suivent pas
    const suggestions = await User.find({
      _id: {
        $nin: [req.params.id, ...currentUser.following]
      }
    }, 'username followers following');

    res.json(suggestions);

  } catch (error) {
    console.error('Erreur suggestions:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ── GET /api/users/:id (DOIT RESTER EN DERNIER) ──────────────
// Récupérer un utilisateur spécifique
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'username')
      .populate('following', 'username');

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json(user);

  } catch (error) {
    console.error('Erreur get user:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;