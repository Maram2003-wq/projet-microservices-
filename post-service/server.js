const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ── Middlewares ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// ── Connexion MongoDB ────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Post Service: MongoDB connecté');
  })
  .catch(err => {
    console.error('❌ Erreur connexion MongoDB:', err);
    process.exit(1);
  });

// ── Routes ───────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'post-service',
    timestamp: new Date()
  });
});

app.use('/api/posts', require('./routes/posts'));

// ── Gestion des erreurs ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Erreur globale:', err);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

// ── Démarrage ────────────────────────────────────────────────
const PORT = process.env.POST_SERVICE_PORT || 3002;
app.listen(PORT, () => {
  console.log(`📝 Post Service démarré sur le port ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
});