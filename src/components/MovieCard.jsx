import React from 'react';

const MovieCard = ({ movie, onClick, onRecommendations, user, onAddToWatchlist, onMarkAsWatched }) => {
  const handleRecommendations = (e) => {
    e.stopPropagation();
    onRecommendations(movie.id);
  };

  const getPlatformIcon = (platform) => {
    const icons = {
      netflix: '🎬',
      prime: '📦',
      hotstar: '⭐',
      disney: '🏰',
      apple: '🍎',
      hulu: '🟢',
      hbo: '📺',
      peacock: '🦚',
      paramount: '🏔️',
      mubi: '🎭',
      criterion: '🎨'
    };
    return icons[platform] || '📺';
  };

  const getPlatformName = (platform) => {
    const names = {
      netflix: 'Netflix',
      prime: 'Prime',
      hotstar: 'Hotstar',
      disney: 'Disney+',
      apple: 'Apple TV+',
      hulu: 'Hulu',
      hbo: 'HBO Max',
      peacock: 'Peacock',
      paramount: 'Paramount+',
      mubi: 'MUBI',
      criterion: 'Criterion'
    };
    return names[platform] || platform;
  };

  return (
    <div 
      className="movie-card"
      onClick={() => onClick(movie)}
    >
      <div className="movie-card-content">
        {/* Small Poster */}
        <div className="movie-poster-small">
          <img src={movie.poster} alt={movie.title} />
          <div className="movie-overlay">
            <button 
              className="recommend-btn"
              onClick={handleRecommendations}
            >
              Get Similar
            </button>
          </div>
        </div>
        
        {/* Movie Info */}
        <div className="movie-info">
          <div className="movie-info-top">
            <h3 className="movie-title">{movie.title}</h3>
            
            {/* Rating - Prominent */}
            <div className="movie-rating-section">
              <span className="movie-rating">
                <span className="rating-star">⭐</span>
                <span className="rating-value">{movie.rating}</span>
                <span className="rating-max">/10</span>
              </span>
            </div>
            
            {/* Year and Genre */}
            <div className="movie-details-row">
              <span className="movie-year">
                <span className="detail-icon">📅</span>
                {movie.year}
              </span>
              <div className="movie-genres">
                {movie.genre.map(genre => (
                  <span key={genre} className="movie-genre">{genre}</span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="movie-info-bottom">
            {/* Additional Details */}
            <div className="movie-additional-details">
              {movie.director && (
                <div className="movie-detail-item">
                  <span className="detail-label">🎬 Director:</span>
                  <span className="detail-value">{movie.director}</span>
                </div>
              )}
              {movie.duration && (
                <div className="movie-detail-item">
                  <span className="detail-label">⏱️ Duration:</span>
                  <span className="detail-value">{movie.duration}</span>
                </div>
              )}
              {movie.language && (
                <div className="movie-detail-item">
                  <span className="detail-label">🌐 Language:</span>
                  <span className="detail-value">{movie.language}</span>
                </div>
              )}
            </div>
            
            {/* OTT Platforms */}
            {movie.platforms && movie.platforms.length > 0 && (
              <div className="movie-platforms">
                <span className="platforms-label">Available on:</span>
                <div className="platforms-list">
                  {movie.platforms.map(platform => (
                    <span key={platform} className={`platform-tag ${platform}`}>
                      {getPlatformIcon(platform)} {getPlatformName(platform)}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            <p className="movie-description">
              {movie.description.substring(0, 150)}...
            </p>
            
            {/* Action Buttons */}
            {user && (
              <div className="movie-actions">
                <button 
                  className="action-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToWatchlist(movie);
                  }}
                >
                  📝 Watchlist
                </button>
                <button 
                  className="action-btn watched"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsWatched(movie);
                  }}
                >
                  ✅ Watched
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;