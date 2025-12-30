import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UserProfile.css';

const UserProfile = ({ user, onLogout }) => {
  const [preferences, setPreferences] = useState({
    favoriteGenres: [],
    preferredLanguages: [],
    maxRating: 10,
    minRating: 0,
    notifications: true
  });
  const [watchlist, setWatchlist] = useState([]);
  const [watchedMovies, setWatchedMovies] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Load user preferences from localStorage or API
    const savedPreferences = localStorage.getItem(`userPreferences_${user.id}`);
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
    
    // Load watchlist and watched movies
    const savedWatchlist = localStorage.getItem(`watchlist_${user.id}`);
    if (savedWatchlist) {
      setWatchlist(JSON.parse(savedWatchlist));
    }
    
    const savedWatched = localStorage.getItem(`watchedMovies_${user.id}`);
    if (savedWatched) {
      setWatchedMovies(JSON.parse(savedWatched));
    }
  }, [user.id]);

  const savePreferences = () => {
    localStorage.setItem(`userPreferences_${user.id}`, JSON.stringify(preferences));
    setMessage('Preferences saved successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const addToWatchlist = (movie) => {
    if (!watchlist.find(m => m.id === movie.id)) {
      const newWatchlist = [...watchlist, movie];
      setWatchlist(newWatchlist);
      localStorage.setItem(`watchlist_${user.id}`, JSON.stringify(newWatchlist));
    }
  };

  const removeFromWatchlist = (movieId) => {
    const newWatchlist = watchlist.filter(m => m.id !== movieId);
    setWatchlist(newWatchlist);
    localStorage.setItem(`watchlist_${user.id}`, JSON.stringify(newWatchlist));
  };

  const markAsWatched = (movie) => {
    if (!watchedMovies.find(m => m.id === movie.id)) {
      const newWatched = [...watchedMovies, { ...movie, watchedAt: new Date().toISOString() }];
      setWatchedMovies(newWatched);
      localStorage.setItem(`watchedMovies_${user.id}`, JSON.stringify(newWatched));
      
      // Remove from watchlist if it's there
      removeFromWatchlist(movie.id);
    }
  };

  const removeFromWatched = (movieId) => {
    const newWatched = watchedMovies.filter(m => m.id !== movieId);
    setWatchedMovies(newWatched);
    localStorage.setItem(`watchedMovies_${user.id}`, JSON.stringify(newWatched));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    onLogout();
  };

  return (
    <div className="user-profile">
      <div className="profile-header">
        <h2>Welcome, {user.username}!</h2>
        <p>Role: {user.role}</p>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>

      <div className="profile-tabs">
        <button 
          className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile
        </button>
        <button 
          className={`tab-button ${activeTab === 'preferences' ? 'active' : ''}`}
          onClick={() => setActiveTab('preferences')}
        >
          Preferences
        </button>
        <button 
          className={`tab-button ${activeTab === 'watchlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('watchlist')}
        >
          Watchlist ({watchlist.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'watched' ? 'active' : ''}`}
          onClick={() => setActiveTab('watched')}
        >
          Watched ({watchedMovies.length})
        </button>
      </div>

      {message && <div className="message">{message}</div>}

      <div className="tab-content">
        {activeTab === 'profile' && (
          <div className="profile-info">
            <h3>Account Information</h3>
            <div className="info-item">
              <strong>Username:</strong> {user.username}
            </div>
            <div className="info-item">
              <strong>Email:</strong> {user.email}
            </div>
            <div className="info-item">
              <strong>Account Type:</strong> {user.role}
            </div>
            <div className="info-item">
              <strong>Member Since:</strong> {new Date().toLocaleDateString()}
            </div>
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="preferences">
            <h3>Movie Preferences</h3>
            
            <div className="preference-group">
              <label>Favorite Genres:</label>
              <div className="checkbox-group">
                {['Action', 'Drama', 'Comedy', 'Thriller', 'Romance', 'Sci-Fi', 'Horror', 'Animation'].map(genre => (
                  <label key={genre} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={preferences.favoriteGenres.includes(genre)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPreferences({
                            ...preferences,
                            favoriteGenres: [...preferences.favoriteGenres, genre]
                          });
                        } else {
                          setPreferences({
                            ...preferences,
                            favoriteGenres: preferences.favoriteGenres.filter(g => g !== genre)
                          });
                        }
                      }}
                    />
                    {genre}
                  </label>
                ))}
              </div>
            </div>

            <div className="preference-group">
              <label>Preferred Languages:</label>
              <div className="checkbox-group">
                {['English', 'French', 'Japanese', 'Korean', 'Spanish', 'Tamil'].map(lang => (
                  <label key={lang} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={preferences.preferredLanguages.includes(lang)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPreferences({
                            ...preferences,
                            preferredLanguages: [...preferences.preferredLanguages, lang]
                          });
                        } else {
                          setPreferences({
                            ...preferences,
                            preferredLanguages: preferences.preferredLanguages.filter(l => l !== lang)
                          });
                        }
                      }}
                    />
                    {lang}
                  </label>
                ))}
              </div>
            </div>

            <div className="preference-group">
              <label>Rating Range:</label>
              <div className="range-group">
                <span>{preferences.minRating}</span>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={preferences.minRating}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    minRating: parseInt(e.target.value)
                  })}
                />
                <span>{preferences.maxRating}</span>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={preferences.maxRating}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    maxRating: parseInt(e.target.value)
                  })}
                />
              </div>
            </div>

            <div className="preference-group">
              <label>
                <input
                  type="checkbox"
                  checked={preferences.notifications}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    notifications: e.target.checked
                  })}
                />
                Enable notifications for new movies
              </label>
            </div>

            <button onClick={savePreferences} className="save-button">
              Save Preferences
            </button>
          </div>
        )}

        {activeTab === 'watchlist' && (
          <div className="watchlist">
            <h3>My Watchlist</h3>
            {watchlist.length === 0 ? (
              <p>Your watchlist is empty. Add movies from the main page!</p>
            ) : (
              <div className="movie-grid">
                {watchlist.map(movie => (
                  <div key={movie.id} className="movie-card">
                    <img src={movie.poster} alt={movie.title} />
                    <h4>{movie.title}</h4>
                    <p>{movie.year} • {movie.rating}/10</p>
                    <div className="movie-actions">
                      <button onClick={() => markAsWatched(movie)} className="action-button">
                        Mark as Watched
                      </button>
                      <button onClick={() => removeFromWatchlist(movie.id)} className="action-button remove">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'watched' && (
          <div className="watched">
            <h3>Watched Movies</h3>
            {watchedMovies.length === 0 ? (
              <p>You haven't watched any movies yet.</p>
            ) : (
              <div className="movie-grid">
                {watchedMovies.map(movie => (
                  <div key={movie.id} className="movie-card">
                    <img src={movie.poster} alt={movie.title} />
                    <h4>{movie.title}</h4>
                    <p>{movie.year} • {movie.rating}/10</p>
                    <p className="watched-date">
                      Watched: {new Date(movie.watchedAt).toLocaleDateString()}
                    </p>
                    <button onClick={() => removeFromWatched(movie.id)} className="action-button remove">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile; 