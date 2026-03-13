const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const USER_SERVICE = `http://localhost:${process.env.USER_SERVICE_PORT || 3001}`;
const POST_SERVICE = `http://localhost:${process.env.POST_SERVICE_PORT || 3002}`;

// ── Middleware Auth ──────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token manquant' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token invalide' });
  }
};

// ── POST /api/auth/register ──────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const response = await axios.post(`${USER_SERVICE}/api/users/register`, req.body);
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Erreur serveur' });
  }
});

// ── POST /api/auth/login ─────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  try {
    const response = await axios.post(`${USER_SERVICE}/api/users/login`, req.body);
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Erreur serveur' });
  }
});

// ── GET /api/dashboard ───────────────────────────────────────
// BFF agrège User + Posts en un seul appel
app.get('/api/dashboard', authMiddleware, async (req, res) => {
  try {
    const [userRes, postsRes] = await Promise.all([
      axios.get(`${USER_SERVICE}/api/users/${req.user.id}`),
      axios.get(`${POST_SERVICE}/api/posts?userId=${req.user.id}`)
    ]);

    res.json({
      user: {
        id: userRes.data._id,
        username: userRes.data.username,
        email: userRes.data.email,
        followerCount: userRes.data.followerCount
      },
      recentPosts: postsRes.data.posts?.slice(0, 5),
      stats: {
        totalPosts: postsRes.data.total,
        totalLikes: postsRes.data.posts?.reduce((sum, p) => sum + p.likesCount, 0)
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur agrégation dashboard' });
  }
});

// ── GET /api/feed ────────────────────────────────────────────
// BFF enrichit chaque post avec les infos auteur
app.get('/api/feed', authMiddleware, async (req, res) => {
  try {
    const postsRes = await axios.get(`${POST_SERVICE}/api/posts`);
    const posts = postsRes.data.posts || [];

    const enriched = await Promise.all(posts.map(async (post) => {
      try {
        const userRes = await axios.get(`${USER_SERVICE}/api/users/${post.userId}`);
        return { 
          ...post, 
          userId: { 
            _id: post.userId,
            username: userRes.data.username 
          }
        };
      } catch {
        return { 
          ...post, 
          userId: { 
            _id: post.userId,
            username: 'Inconnu' 
          }
        };
      }
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: 'Erreur récupération feed' });
  }
});

// ── POST /api/posts ──────────────────────────────────────────
app.post('/api/posts', authMiddleware, async (req, res) => {
  try {
    const response = await axios.post(`${POST_SERVICE}/api/posts`,
      { ...req.body, userId: req.user.id }
    );
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data);
  }
});

// ── POST /api/posts/:id/like ─────────────────────────────────
app.post('/api/posts/:id/like', authMiddleware, async (req, res) => {
  try {
    const response = await axios.post(`${POST_SERVICE}/api/posts/${req.params.id}/like`);
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json(err.response?.data);
  }
});

// ── GET /health ──────────────────────────────────────────────
app.get('/health', async (req, res) => {
  const checks = await Promise.allSettled([
    axios.get(`${USER_SERVICE}/health`),
    axios.get(`${POST_SERVICE}/health`)
  ]);
  res.json({
    bff: 'ok',
    userService: checks[0].status === 'fulfilled' ? 'ok' : 'down',
    postService: checks[1].status === 'fulfilled' ? 'ok' : 'down'
  });
});

// ── Démarrage ────────────────────────────────────────────────
const PORT = process.env.BFF_PORT || 3000;
app.listen(PORT, () => {
  console.log(`🖥️  BFF Web démarré sur le port ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
  console.log(`\n📡 Services connectés:`);
  console.log(`   - User Service: ${USER_SERVICE}`);
  console.log(`   - Post Service: ${POST_SERVICE}`);
});