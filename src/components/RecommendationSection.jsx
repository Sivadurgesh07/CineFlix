import React from 'react';
import MovieCard from './MovieCard';

const RecommendationSection = ({ 
  recommendations, 
  basedOn, 
  onMovieClick, 
  onRecommendations,
  onClearRecommendations 
}) => {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="recommendation-section">
      <div className="recommendation-header">
        <h2>Because you viewed "{basedOn}"</h2>
        <button 
          onClick={onClearRecommendations}
          className="clear-recommendations-btn"
        >
          Clear Recommendations
        </button>
      </div>
      
      <div className="movies-grid recommendation-grid">
        {recommendations.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onClick={onMovieClick}
            onRecommendations={onRecommendations}
          />
        ))}
      </div>
    </div>
  );
};

export default RecommendationSection;