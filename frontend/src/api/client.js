import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';
const STORY_SERVICE = 'http://localhost:3003/api';
const COMMENT_SERVICE = 'http://localhost:3004/api';
const LIKE_SERVICE = 'http://localhost:3005/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Ajouter le token JWT aux requêtes
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Services utilisateur
export const userAPI = {
  register: (username, email, password) =>
    client.post('/auth/register', { username, email, password }),
  login: (email, password) =>
    client.post('/auth/login', { email, password }),
  getAll: () =>
    axios.get('http://localhost:3001/api/users', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getById: (userId) =>
    axios.get(`http://localhost:3001/api/users/${userId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  follow: (userIdToFollow, currentUserId) =>
    axios.post(`http://localhost:3001/api/users/${userIdToFollow}/follow`, { currentUserId }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  unfollow: (userIdToUnfollow, currentUserId) =>
    axios.post(`http://localhost:3001/api/users/${userIdToUnfollow}/unfollow`, { currentUserId }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getFollowers: (userId) =>
    axios.get(`http://localhost:3001/api/users/${userId}/followers`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getFollowing: (userId) =>
    axios.get(`http://localhost:3001/api/users/${userId}/following`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getSuggestions: (userId) =>
    axios.get(`http://localhost:3001/api/users/${userId}/suggestions`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
};

// Services bookmarks
export const bookmarkAPI = {
  save: (userId, postId) =>
    axios.post('http://localhost:3001/api/bookmarks/save', { userId, postId }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getAll: (userId) =>
    axios.get(`http://localhost:3001/api/bookmarks/user/${userId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  check: (userId, postId) =>
    axios.get(`http://localhost:3001/api/bookmarks/check/${userId}/${postId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  remove: (userId, postId) =>
    axios.delete('http://localhost:3001/api/bookmarks/remove', {
      data: { userId, postId },
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
};

// Services post
export const postAPI = {
  create: (content, imageUrl) =>
    client.post('/posts', { content, image: imageUrl }),
  getAll: () =>
    client.get('/feed'),
  getById: (postId) =>
    client.get(`/posts/${postId}`),
  update: (postId, content) =>
    // À implémenter dans le BFF si nécessaire
    axios.put(`http://localhost:3002/api/posts/${postId}`, { content }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  delete: (postId) =>
    // À implémenter dans le BFF si nécessaire
    axios.delete(`http://localhost:3002/api/posts/${postId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  like: (postId) =>
    client.post(`/posts/${postId}/like`, {})
};

// Services story (appels directs au microservice)
export const storyAPI = {
  create: (userId, imageUrl) =>
    // Créer via microservice directement
    axios.post(`${STORY_SERVICE}/stories`, { userId, imageUrl }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getAll: () =>
    axios.get(`${STORY_SERVICE}/stories`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  view: (storyId, userId) =>
    axios.put(`${STORY_SERVICE}/stories/${storyId}/view`, { userId }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  delete: (storyId) =>
    axios.delete(`${STORY_SERVICE}/stories/${storyId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
};

// Services comment (appels directs au microservice)
export const commentAPI = {
  create: (postId, userId, content) =>
    axios.post(`${COMMENT_SERVICE}/comments`, { postId, userId, content }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getByPost: (postId) =>
    axios.get(`${COMMENT_SERVICE}/comments/post/${postId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  update: (commentId, content) =>
    axios.put(`${COMMENT_SERVICE}/comments/${commentId}`, { content }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  delete: (commentId) =>
    axios.delete(`${COMMENT_SERVICE}/comments/${commentId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
};

// Services like (appels directs au microservice)
export const likeAPI = {
  create: (postId, userId) =>
    axios.post(`${LIKE_SERVICE}/likes`, { postId, userId }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getByPost: (postId) =>
    axios.get(`${LIKE_SERVICE}/likes/post/${postId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getCount: (postId) =>
    axios.get(`${LIKE_SERVICE}/likes/post/${postId}/count`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  delete: (postId, userId) =>
    axios.delete(`${LIKE_SERVICE}/likes`, {
      data: { postId, userId },
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
};

// Services messages
export const messageAPI = {
  sendMessage: (senderId, recipientId, text, image = '') =>
    axios.post('http://localhost:3001/api/messages/send', { senderId, recipientId, text, image }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getConversations: (userId) =>
    axios.get(`http://localhost:3001/api/messages/conversations/${userId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  getMessages: (conversationId) =>
    axios.get(`http://localhost:3001/api/messages/conversation/${conversationId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  markAsRead: (conversationId, userId) =>
    axios.put(`http://localhost:3001/api/messages/read/${conversationId}`, { userId }, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  deleteMessage: (messageId) =>
    axios.delete(`http://localhost:3001/api/messages/${messageId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
};

export default client;
