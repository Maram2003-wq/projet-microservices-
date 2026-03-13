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
  .then(async () => {
    console.log('✅ User Service: MongoDB connecté');
    
    // Créer des utilisateurs de test
    await createTestUsers();
  })
  .catch(err => {
    console.error('❌ Erreur connexion MongoDB:', err);
    process.exit(1);
  });

// ── Créer des utilisateurs de test ───────────────────────────
async function createTestUsers() {
  try {
    const User = require('./models/User');
    const testUsers = [
      { username: 'alice', email: 'alice@example.com', password: 'password123' },
      { username: 'bob', email: 'bob@example.com', password: 'password123' },
      { username: 'charlie', email: 'charlie@example.com', password: 'password123' }
    ];

    for (const testUser of testUsers) {
      const exists = await User.findOne({ email: testUser.email });
      if (!exists) {
        const user = new User(testUser);
        await user.save();
        console.log(`✅ Utilisateur créé: ${testUser.username}`);
      }
    }
  } catch (err) {
    console.error('Erreur création utilisateurs test:', err.message);
  }
}

// ── Routes ───────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'user-service',
    timestamp: new Date()
  });
});

app.use('/api/users', require('./routes/users'));
app.use('/api/bookmarks', require('./routes/bookmarks'));
app.use('/api/messages', require('./routes/messages'));

// ── Gestion des erreurs ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Erreur globale:', err);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

// ── Démarrage ────────────────────────────────────────────────
const PORT = process.env.USER_SERVICE_PORT || 3001;
app.listen(PORT, () => {
  console.log(`👤 User Service démarré sur le port ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
});