import React from 'react';

const MovieModal = ({ movie, onClose }) => {
  if (!movie) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        
        <div className="modal-body">
          <div className="modal-poster">
            <img src={movie.poster} alt={movie.title} />
          </div>
          
          <div className="modal-info">
            <h1>{movie.title}</h1>
            <div className="movie-details">
              <div className="detail-row">
                <span className="label">Rating:</span>
                <span className="value">⭐ {movie.rating}/10</span>
              </div>
              <div className="detail-row">
                <span className="label">Year:</span>
                <span className="value">{movie.year}</span>
              </div>
              <div className="detail-row">
                <span className="label">Director:</span>
                <span className="value">{movie.director}</span>
              </div>
              <div className="detail-row">
                <span className="label">Duration:</span>
                <span className="value">{movie.duration}</span>
              </div>
              <div className="detail-row">
                <span className="label">Language:</span>
                <span className="value">{movie.language}</span>
              </div>
              <div className="detail-row">
                <span className="label">Genres:</span>
                <div className="modal-genres">
                  {movie.genre.map(genre => (
                    <span key={genre} className="modal-genre-tag">{genre}</span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="movie-description">
              <h3>Description</h3>
              <p>{movie.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieModal;