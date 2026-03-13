import { useState, useEffect } from 'react';
import { storyAPI } from '../api/client';

export default function StoryCard({ story, userId }) {
  const [views, setViews] = useState(story.views?.length || 0);
  const [isViewed, setIsViewed] = useState(story.views?.some(v => v === userId));

  useEffect(() => {
    if (!isViewed) {
      viewStory();
    }
  }, []);

  const viewStory = async () => {
    try {
      await storyAPI.view(story._id, userId);
      setIsViewed(true);
      setViews(views + 1);
    } catch (err) {
      console.error('Erreur view story:', err);
    }
  };

  return (
    <div style={{
      display: 'inline-block',
      width: '120px',
      margin: '10px',
      textAlign: 'center',
      cursor: 'pointer'
    }}>
      <div style={{
        width: '100%',
        aspectRatio: '9/16',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        overflow: 'hidden',
        border: isViewed ? '2px solid #999' : '2px solid #667eea'
      }}>
        <img src={story.imageUrl} alt="story" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <small>{story.userId?.username}</small>
      <div style={{ fontSize: '12px', color: '#666' }}>👁️ {views}</div>
    </div>
  );
}
