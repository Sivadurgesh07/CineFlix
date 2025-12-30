import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MovieDetails.css';

const MovieDetails = ({ movie, onClose, user, onAddToWatchlist, onMarkAsWatched }) => {
  const [similarMovies, setSimilarMovies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    if (movie) {
      fetchSimilarMovies();
      fetchReviews();
    }
  }, [movie]);

  const fetchSimilarMovies = async () => {
    try {
      const response = await axios.get(`/api/recommendations/${movie.id}`);
      setSimilarMovies(response.data);
    } catch (error) {
      console.error('Error fetching similar movies:', error);
    }
  };

  const fetchReviews = async () => {
    // In a real app, this would fetch from an API
    // For now, we'll use localStorage
    const savedReviews = localStorage.getItem(`reviews_${movie.id}`);
    if (savedReviews) {
      setReviews(JSON.parse(savedReviews));
    }
  };

  const submitReview = () => {
    if (!user) {
      alert('Please login to submit a review');
      return;
    }

    if (!newReview.comment.trim()) {
      alert('Please enter a comment');
      return;
    }

    const review = {
      id: Date.now(),
      userId: user.id,
      username: user.username,
      movieId: movie.id,
      rating: newReview.rating,
      comment: newReview.comment,
      date: new Date().toISOString()
    };

    const updatedReviews = [...reviews, review];
    setReviews(updatedReviews);
    localStorage.setItem(`reviews_${movie.id}`, JSON.stringify(updatedReviews));
    
    setNewReview({ rating: 5, comment: '' });
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return movie.rating;
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  const renderStars = (rating) => {
    return '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
  };

  return (
    <div className="movie-details-overlay" onClick={onClose}>
      <div className="movie-details-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>×</button>
        
        <div className="movie-details-header">
          <div className="movie-poster">
            <img src={movie.poster} alt={movie.title} />
          </div>
          <div className="movie-info">
            <h1>{movie.title}</h1>
            <div className="movie-meta">
              <span className="year">{movie.year}</span>
              <span className="duration">{movie.duration}</span>
              <span className="rating">{getAverageRating()}/10</span>
            </div>
            <div className="movie-genres">
              {movie.genre.map(genre => (
                <span key={genre} className="genre-tag">{genre}</span>
              ))}
            </div>
            <p className="director">Director: {movie.director}</p>
            <p className="language">Language: {movie.language}</p>
            <p className="description">{movie.description}</p>
            
            {user && (
              <div className="movie-actions">
                <button 
                  onClick={() => onAddToWatchlist(movie)}
                  className="action-button primary"
                >
                  Add to Watchlist
                </button>
                <button 
                  onClick={() => onMarkAsWatched(movie)}
                  className="action-button secondary"
                >
                  Mark as Watched
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="movie-details-tabs">
          <button 
            className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Details
          </button>
          <button 
            className={`tab-button ${activeTab === 'similar' ? 'active' : ''}`}
            onClick={() => setActiveTab('similar')}
          >
            Similar Movies
          </button>
          <button 
            className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'details' && (
            <div className="details-content">
              <div className="detail-section">
                <h3>Plot Summary</h3>
                <p>{movie.description}</p>
              </div>
              
              <div className="detail-section">
                <h3>Technical Details</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <strong>Release Year:</strong> {movie.year}
                  </div>
                  <div className="detail-item">
                    <strong>Runtime:</strong> {movie.duration}
                  </div>
                  <div className="detail-item">
                    <strong>Language:</strong> {movie.language}
                  </div>
                  <div className="detail-item">
                    <strong>Director:</strong> {movie.director}
                  </div>
                  <div className="detail-item">
                    <strong>Genres:</strong> {movie.genre.join(', ')}
                  </div>
                  <div className="detail-item">
                    <strong>Rating:</strong> {movie.rating}/10
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'similar' && (
            <div className="similar-content">
              <h3>Movies You Might Like</h3>
              <div className="similar-movies-grid">
                {similarMovies.map(similarMovie => (
                  <div key={similarMovie.id} className="similar-movie-card">
                    <img src={similarMovie.poster} alt={similarMovie.title} />
                    <h4>{similarMovie.title}</h4>
                    <p>{similarMovie.year} • {similarMovie.rating}/10</p>
                    <div className="similarity-score">
                      Match: {Math.round(similarMovie.score)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-content">
              <h3>User Reviews</h3>
              
              {user && (
                <div className="add-review">
                  <h4>Add Your Review</h4>
                  <div className="review-form">
                    <div className="rating-input">
                      <label>Rating:</label>
                      <select 
                        value={newReview.rating} 
                        onChange={(e) => setNewReview({
                          ...newReview,
                          rating: parseInt(e.target.value)
                        })}
                      >
                        {[1, 2, 3, 4, 5].map(num => (
                          <option key={num} value={num}>{num} Stars</option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      placeholder="Write your review..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({
                        ...newReview,
                        comment: e.target.value
                      })}
                    />
                    <button onClick={submitReview} className="submit-review-button">
                      Submit Review
                    </button>
                  </div>
                </div>
              )}

              <div className="reviews-list">
                {reviews.length === 0 ? (
                  <p>No reviews yet. Be the first to review this movie!</p>
                ) : (
                  reviews.map(review => (
                    <div key={review.id} className="review-item">
                      <div className="review-header">
                        <span className="reviewer">{review.username}</span>
                        <span className="review-rating">{renderStars(review.rating)}</span>
                        <span className="review-date">
                          {new Date(review.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="review-comment">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetails; 