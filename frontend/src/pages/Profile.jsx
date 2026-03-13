import { useState, useEffect } from 'react';
import { postAPI, userAPI } from '../api/client';
import Sidebar from '../components/Sidebar';
import PostCardInstagram from '../components/PostCardInstagram';

export default function ProfilePage() {
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username');
  const [userPosts, setUserPosts] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFollowersList, setShowFollowersList] = useState(false);
  const [showFollowingList, setShowFollowingList] = useState(false);

  useEffect(() => {
    fetchUserPosts();
    fetchFollowers();
    fetchFollowing();
  }, []);

  const fetchUserPosts = async () => {
    try {
      const postsRes = await postAPI.getAll();
      const allPosts = postsRes.data;
      const myPosts = allPosts.filter(p => 
        p.userId._id === userId || p.userId === userId
      );
      setUserPosts(myPosts);
    } catch (err) {
      console.error('Erreur fetch user posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowers = async () => {
    try {
      const res = await userAPI.getFollowers(userId);
      setFollowers(res.data);
    } catch (err) {
      console.error('Erreur followers:', err);
    }
  };

  const fetchFollowing = async () => {
    try {
      const res = await userAPI.getFollowing(userId);
      setFollowing(res.data);
    } catch (err) {
      console.error('Erreur following:', err);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await postAPI.delete(postId);
      fetchUserPosts();
    } catch (err) {
      console.error('Erreur suppression:', err);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <div className="feed" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '24px' }}>⏳ Chargement...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar />

      <div className="main-content">
        <div className="feed">
          {/* Profile Header */}
          <div style={{ padding: '24px 16px', borderBottom: '1px solid #dbdbdb', background: 'white' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '24px' }}>
              <div style={{
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '64px',
                fontWeight: '600',
                flexShrink: 0
              }}>
                {username?.charAt(0).toUpperCase()}
              </div>
              
              <div>
                <h2 style={{ margin: '0 0 16px 0', fontSize: '28px' }}>{username}</h2>
                
                <div style={{ display: 'flex', gap: '40px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ fontSize: '24px', fontWeight: '700' }}>{userPosts.length}</div>
                    <div style={{ color: '#65676b', fontSize: '14px' }}>Publications</div>
                  </div>
                  <div style={{ cursor: 'pointer' }} onClick={() => setShowFollowersList(!showFollowersList)}>
                    <div style={{ fontSize: '24px', fontWeight: '700' }}>{followers.length}</div>
                    <div style={{ color: '#65676b', fontSize: '14px' }}>Abonnés</div>
                  </div>
                  <div style={{ cursor: 'pointer' }} onClick={() => setShowFollowingList(!showFollowingList)}>
                    <div style={{ fontSize: '24px', fontWeight: '700' }}>{following.length}</div>
                    <div style={{ color: '#65676b', fontSize: '14px' }}>Abonnements</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Listes déroulantes */}
            {showFollowersList && (
              <div style={{ marginTop: '16px', padding: '12px', background: '#f0f0f0', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Abonnés ({followers.length})</h4>
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {followers.length > 0 ? (
                    followers.map(follower => (
                      <div key={follower._id} style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>
                        {follower.username}
                      </div>
                    ))
                  ) : (
                    <div style={{ color: '#65676b' }}>Pas d'abonnés</div>
                  )}
                </div>
              </div>
            )}

            {showFollowingList && (
              <div style={{ marginTop: '16px', padding: '12px', background: '#f0f0f0', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Abonnements ({following.length})</h4>
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {following.length > 0 ? (
                    following.map(followedUser => (
                      <div key={followedUser._id} style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>
                        {followedUser.username}
                      </div>
                    ))
                  ) : (
                    <div style={{ color: '#65676b' }}>Tu ne suis personne</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Posts Grid */}
          <div style={{ padding: '16px' }}>
            {userPosts.length > 0 ? (
              userPosts.map(post => (
                <PostCardInstagram key={post._id} post={post} userId={userId} onDelete={handleDeletePost} />
              ))
            ) : (
              <div style={{ padding: '40px 16px', textAlign: 'center', color: '#65676b' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                <div>Tu n'as pas encore publié de posts</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
