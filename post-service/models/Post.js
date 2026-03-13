const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  content: {
    type: String,
    required: true,
    maxlength: 500
  },
  image: {
    type: String,
    default: null
  },
  likesCount: {
    type: Number,
    default: 0
  },
  visibility: {
    type: String,
    enum: ['public', 'friends', 'private'],
    default: 'public'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index pour accélérer les requêtes
postSchema.index({ userId: 1 });
postSchema.index({ createdAt: -1 });

// Incrémenter les likes
postSchema.methods.incrementLikes = function() {
  this.likesCount += 1;
  return this.save();
};

// Décrémenter les likes
postSchema.methods.decrementLikes = function() {
  if (this.likesCount > 0) {
    this.likesCount -= 1;
  }
  return this.save();
};

module.exports = mongoose.model('Post', postSchema);