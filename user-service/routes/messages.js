const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

// ── POST /api/messages/send ──────────────────────────────────
// Envoyer un message
router.post('/send', async (req, res) => {
  try {
    const { senderId, recipientId, text, image } = req.body;

    if (!senderId || !recipientId || !text.trim()) {
      return res.status(400).json({ error: 'Données manquantes' });
    }

    // Trouver ou créer une conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, recipientId] }
    });

    if (!conversation) {
      conversation = new Conversation({
        participants: [senderId, recipientId]
      });
    }

    // Créer le message
    const message = new Message({
      conversationId: conversation._id,
      senderId,
      text,
      image
    });

    await message.save();

    // Mettre à jour la conversation
    conversation.lastMessage = message._id;
    conversation.lastMessageText = text;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    // Peupler les données
    await message.populate('senderId', 'username');

    res.status(201).json(message);
  } catch (err) {
    console.error('Erreur send message:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/messages/conversations/:userId ──────────────────
// Lister les conversations d'un utilisateur
router.get('/conversations/:userId', async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.params.userId
    })
      .populate('participants', 'username avatar')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 });

    res.json(conversations);
  } catch (err) {
    console.error('Erreur get conversations:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/messages/conversation/:conversationId ───────────
// Récupérer les messages d'une conversation
router.get('/conversation/:conversationId', async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId
    })
      .populate('senderId', 'username avatar')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error('Erreur get messages:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/messages/read/:conversationId ───────────────────
// Marquer les messages comme lus
router.put('/read/:conversationId', async (req, res) => {
  try {
    const { userId } = req.body;

    await Message.updateMany(
      {
        conversationId: req.params.conversationId,
        senderId: { $ne: userId },
        isRead: false
      },
      { isRead: true }
    );

    res.json({ message: 'Messages marqués comme lus' });
  } catch (err) {
    console.error('Erreur mark as read:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/messages/:messageId ──────────────────────────
// Supprimer un message
router.delete('/:messageId', async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.messageId);
    res.json({ message: 'Message supprimé' });
  } catch (err) {
    console.error('Erreur delete message:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
