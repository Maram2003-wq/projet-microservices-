const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  avatar: String
}, { collection: 'users' });

module.exports = mongoose.model('User', userSchema);
