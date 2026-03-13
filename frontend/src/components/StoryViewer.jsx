import { useState, useEffect } from 'react';
import './StoryViewer.css';

export default function StoryViewer({ stories, initialStoryId, userId, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  // Trouver l'index de la story de départ
  useEffect(() => {
    if (initialStoryId && stories.length > 0) {
      const index = stories.findIndex(s => s._id === initialStoryId);
      if (index >= 0) {
        setCurrentIndex(index);
      }
    }
  }, [initialStoryId, stories]);

  // Barre de progression
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          // Aller à la prochaine story
          if (currentIndex < stories.length - 1) {
            setCurrentIndex(currentIndex + 1);
            return 0;
          } else {
            // Fermer après la dernière
            onClose();
            return 100;
          }
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [currentIndex, stories.length, onClose]);

  if (!stories || stories.length === 0) {
    return null;
  }

  const currentStory = stories[currentIndex];

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setProgress(0);
    }
  };

  return (
    <div className="story-viewer-overlay" onClick={onClose}>
      <div className="story-viewer" onClick={e => e.stopPropagation()}>
        {/* Barre de progression */}
        <div className="story-progress-container">
          {stories.map((_, idx) => (
            <div key={idx} className="story-progress-bar">
              <div
                className="story-progress-fill"
                style={{
                  width: idx === currentIndex ? `${progress}%` : idx < currentIndex ? '100%' : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Image de la story */}
        <img
          src={currentStory.imageUrl}
          alt="story"
          className="story-image"
        />

        {/* Info utilisateur */}
        <div className="story-header">
          <div className="story-user-info">
            <div className="story-avatar">
              {currentStory.userId?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="story-username">
                {currentStory.userId?.username || 'Utilisateur'}
              </div>
              <div className="story-time">
                {new Date(currentStory.createdAt).toLocaleTimeString('fr-FR')}
              </div>
            </div>
          </div>
          <button className="story-close" onClick={onClose}>✕</button>
        </div>

        {/* Navigation */}
        <div className="story-nav-left" onClick={handlePrev} />
        <div className="story-nav-right" onClick={handleNext} />

        {/* Compteur */}
        <div className="story-counter">
          {currentIndex + 1} / {stories.length}
        </div>
      </div>
    </div>
  );
}
