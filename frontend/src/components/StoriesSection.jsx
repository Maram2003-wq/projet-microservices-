import { useEffect, useState } from 'react';
import { storyAPI } from '../api/client';
import StoryViewer from './StoryViewer';

export default function StoriesSection({ userId, stories = [] }) {
  const [viewedStories, setViewedStories] = useState(new Set());
  const [selectedStoryId, setSelectedStoryId] = useState(null);

  // Trier les stories: d'abord celle de l'utilisateur actuel, puis les autres
  const sortedStories = [...stories].sort((a, b) => {
    const aIsOwn = a.userId?._id === userId || a.userId === userId ? -1 : 1;
    const bIsOwn = b.userId?._id === userId || b.userId === userId ? -1 : 1;
    return aIsOwn - bIsOwn;
  });

  const handleStoryClick = async (story) => {
    setSelectedStoryId(story._id);
    if (!viewedStories.has(story._id)) {
      try {
        await storyAPI.view(story._id, userId);
        setViewedStories(new Set([...viewedStories, story._id]));
      } catch (err) {
        console.error('Erreur:', err);
      }
    }
  };

  const getUsernameInitial = (story) => {
    if (story.userId?.username) {
      return story.userId.username.charAt(0).toUpperCase();
    }
    return '?';
  };

  return (
    <>
      <div className="stories-container">
        <div className="story-item" onClick={() => window.dispatchEvent(new Event('openStoryModal'))} style={{ cursor: 'pointer' }}>
          <span>➕</span>
        </div>

        {sortedStories.map(story => (
          <div
            key={story._id}
            className={`story-item ${viewedStories.has(story._id) ? 'viewed' : ''}`}
            onClick={() => handleStoryClick(story)}
            title={story.userId?.username || 'Anonymous'}
          >
            {getUsernameInitial(story)}
          </div>
        ))}
      </div>

      {selectedStoryId && (
        <StoryViewer
          stories={sortedStories}
          initialStoryId={selectedStoryId}
          userId={userId}
          onClose={() => setSelectedStoryId(null)}
        />
      )}
    </>
  );
}
