import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminPanel.css';

const AdminPanel = ({ user, onBack }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [movies, setMovies] = useState([]);
  const [users, setUsers] = useState([]);
  const [visitorStats, setVisitorStats] = useState(null);
  const [movieStats, setMovieStats] = useState(null);
  const [newMovie, setNewMovie] = useState({
    title: '',
    year: new Date().getFullYear(),
    director: '',
    description: '',
    rating: 7,
    duration: '120 min',
    language: 'English',
    genre: ['Drama'],
    poster: '',
    platforms: []
  });
  const [editingMovie, setEditingMovie] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGenre, setFilterGenre] = useState('all');
  const [filterLanguage, setFilterLanguage] = useState('all');
  const [selectedMovies, setSelectedMovies] = useState([]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchMovies();
      fetchUsers();
      fetchVisitorStats();
      calculateMovieStats();
    }
  }, [user, movies]);

  // Filter movies based on search and filters
  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movie.director.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = filterGenre === 'all' || movie.genre.includes(filterGenre);
    const matchesLanguage = filterLanguage === 'all' || movie.language === filterLanguage;
    
    return matchesSearch && matchesGenre && matchesLanguage;
  });

  const fetchMovies = async () => {
    try {
      const response = await axios.get('/api/movies');
      setMovies(response.data);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/auth/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchVisitorStats = async () => {
    try {
      const response = await axios.get('/api/stats/visitors');
      setVisitorStats(response.data);
    } catch (error) {
      console.error('Error fetching visitor stats:', error);
    }
  };

  const resetVisitorStats = async () => {
    if (window.confirm('Are you sure you want to reset all visitor statistics? This action cannot be undone.')) {
      try {
        await axios.post('/api/stats/reset');
        setMessage('Visitor statistics reset successfully!');
        fetchVisitorStats();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error resetting visitor statistics: ' + error.response?.data?.error || 'Unknown error');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  const calculateMovieStats = () => {
    if (!movies || movies.length === 0) return;
    
    const stats = {
      totalMovies: movies.length,
      averageRating: (movies.reduce((sum, m) => sum + m.rating, 0) / movies.length).toFixed(1),
      topRatedMovies: movies
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 5),
      genreDistribution: {},
      languageDistribution: {},
      yearDistribution: {},
      recentMovies: movies
        .sort((a, b) => b.year - a.year)
        .slice(0, 5)
    };

    // Calculate genre distribution
    movies.forEach(movie => {
      movie.genre.forEach(genre => {
        stats.genreDistribution[genre] = (stats.genreDistribution[genre] || 0) + 1;
      });
    });

    // Calculate language distribution
    movies.forEach(movie => {
      stats.languageDistribution[movie.language] = (stats.languageDistribution[movie.language] || 0) + 1;
    });

    // Calculate year distribution
    movies.forEach(movie => {
      stats.yearDistribution[movie.year] = (stats.yearDistribution[movie.year] || 0) + 1;
    });

    setMovieStats(stats);
  };

  const handleUserRoleChange = async (userId, newRole) => {
    try {
      await axios.put(`/api/auth/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      setMessage(`User role updated to ${newRole}!`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating user role: ' + error.response?.data?.error || 'Unknown error');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleBulkDeleteMovies = async (movieIds) => {
    if (window.confirm(`Are you sure you want to delete ${movieIds.length} movies? This action cannot be undone.`)) {
      try {
        await Promise.all(movieIds.map(id => axios.delete(`/api/movies/${id}`)));
        setMovies(movies.filter(m => !movieIds.includes(m.id)));
        setMessage(`${movieIds.length} movies deleted successfully!`);
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error deleting movies: ' + error.response?.data?.error || 'Unknown error');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  const handleAddMovie = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('/api/movies', newMovie);
      setMovies([...movies, response.data]);
      setNewMovie({
        title: '',
        year: new Date().getFullYear(),
        director: '',
        description: '',
        rating: 7,
        duration: '120 min',
        language: 'English',
        genre: ['Drama'],
        poster: '',
        platforms: []
      });
      setMessage('Movie added successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error adding movie: ' + error.response?.data?.error || 'Unknown error');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMovie = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.put(`/api/movies/${editingMovie.id}`, editingMovie);
      setMovies(movies.map(m => m.id === editingMovie.id ? response.data : m));
      setEditingMovie(null);
      setMessage('Movie updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating movie: ' + error.response?.data?.error || 'Unknown error');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = async (movieId) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await axios.delete(`/api/movies/${movieId}`);
        setMovies(movies.filter(m => m.id !== movieId));
        setMessage('Movie deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error deleting movie: ' + error.response?.data?.error || 'Unknown error');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/auth/users/${userId}`);
        setUsers(users.filter(u => u.id !== userId));
        setMessage('User deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error deleting user: ' + error.response?.data?.error || 'Unknown error');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="admin-panel">
        <div className="admin-error">
          <h2>Access Denied</h2>
          <p>You need admin privileges to access this panel.</p>
          <button onClick={onBack} className="back-button">Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <div className="admin-brand">
          <span className="brand-icon">🎬</span>
          <h1>Cineflix Admin Panel</h1>
        </div>
        <p>Manage your movie website</p>
        <button onClick={onBack} className="back-button">← Back to Main</button>
      </div>

      {message && (
        <div className={`admin-message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <div className="admin-tabs">
        <button 
          className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`tab-button ${activeTab === 'movies' ? 'active' : ''}`}
          onClick={() => setActiveTab('movies')}
        >
          🎬 Manage Movies
        </button>
        <button 
          className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Manage Users
        </button>
        <button 
          className={`tab-button ${activeTab === 'add-movie' ? 'active' : ''}`}
          onClick={() => setActiveTab('add-movie')}
        >
          ➕ Add Movie
        </button>
        <button 
          className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📊 Analytics
        </button>
        <button 
          className={`tab-button ${activeTab === 'movie-stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('movie-stats')}
        >
          🎬 Movie Stats
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'dashboard' && (
          <div className="admin-dashboard">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>{movies.length}</h3>
                <p>Total Movies</p>
              </div>
              <div className="stat-card">
                <h3>{users.length}</h3>
                <p>Total Users</p>
              </div>
              <div className="stat-card">
                <h3>{users.filter(u => u.role === 'admin').length}</h3>
                <p>Admin Users</p>
              </div>
              <div className="stat-card">
                <h3>{movies.reduce((sum, m) => sum + m.rating, 0) / movies.length || 0}</h3>
                <p>Avg Rating</p>
              </div>
              {visitorStats && (
                <>
                  <div className="stat-card">
                    <h3>{visitorStats.totalVisits}</h3>
                    <p>Total Visits</p>
                  </div>
                  <div className="stat-card">
                    <h3>{visitorStats.uniqueVisitors}</h3>
                    <p>Unique Visitors</p>
                  </div>
                  <div className="stat-card">
                    <h3>{visitorStats.todayVisits}</h3>
                    <p>Today's Visits</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'movies' && (
          <div className="manage-movies">
            <h3>Movie Management</h3>
            
            {/* Search and Filter Controls */}
            <div className="movie-controls">
              <div className="search-filter">
                <input
                  type="text"
                  placeholder="Search movies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <select
                  value={filterGenre}
                  onChange={(e) => setFilterGenre(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Genres</option>
                  {Object.keys(movieStats?.genreDistribution || {}).map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
                <select
                  value={filterLanguage}
                  onChange={(e) => setFilterLanguage(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Languages</option>
                  {Object.keys(movieStats?.languageDistribution || {}).map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>
              
              <div className="bulk-actions">
                <button 
                  onClick={() => handleBulkDeleteMovies(selectedMovies)}
                  className="bulk-delete-btn"
                  disabled={selectedMovies.length === 0}
                >
                  🗑️ Delete Selected ({selectedMovies.length})
                </button>
              </div>
            </div>

            <div className="movies-table">
              <table>
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedMovies(filteredMovies.map(m => m.id));
                          } else {
                            setSelectedMovies([]);
                          }
                        }}
                      />
                    </th>
                    <th>Poster</th>
                    <th>Title</th>
                    <th>Year</th>
                    <th>Director</th>
                    <th>Rating</th>
                    <th>Genre</th>
                    <th>Language</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovies.map(movie => (
                    <tr key={movie.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedMovies.includes(movie.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedMovies([...selectedMovies, movie.id]);
                            } else {
                              setSelectedMovies(selectedMovies.filter(id => id !== movie.id));
                            }
                          }}
                        />
                      </td>
                      <td>
                        <img src={movie.poster} alt={movie.title} className="movie-poster-thumb" />
                      </td>
                      <td>{movie.title}</td>
                      <td>{movie.year}</td>
                      <td>{movie.director}</td>
                      <td>{movie.rating}/10</td>
                      <td>{movie.genre.join(', ')}</td>
                      <td>{movie.language}</td>
                      <td>
                        <button 
                          onClick={() => setEditingMovie(movie)}
                          className="action-button edit"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteMovie(movie.id)}
                          className="action-button delete"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="manage-users">
            <h3>User Management</h3>
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <select
                          value={user.role}
                          onChange={(e) => handleUserRoleChange(user.id, e.target.value)}
                          className={`role-select ${user.role}`}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        {user.role !== 'admin' && (
                          <button 
                            onClick={() => handleDeleteUser(user.id)}
                            className="action-button delete"
                          >
                            Delete
                          </button>
                        )}
                        <button 
                          onClick={() => setEditingUser(user)}
                          className="action-button edit"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'add-movie' && (
          <div className="add-movie">
            <h3>Add New Movie</h3>
            <form onSubmit={handleAddMovie} className="movie-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    value={newMovie.title}
                    onChange={(e) => setNewMovie({...newMovie, title: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Year *</label>
                  <input
                    type="number"
                    value={newMovie.year}
                    onChange={(e) => setNewMovie({...newMovie, year: parseInt(e.target.value)})}
                    min="1900"
                    max={new Date().getFullYear() + 5}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Director *</label>
                  <input
                    type="text"
                    value={newMovie.director}
                    onChange={(e) => setNewMovie({...newMovie, director: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Rating (1-10)</label>
                  <input
                    type="number"
                    value={newMovie.rating}
                    onChange={(e) => setNewMovie({...newMovie, rating: parseInt(e.target.value)})}
                    min="1"
                    max="10"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    value={newMovie.duration}
                    onChange={(e) => setNewMovie({...newMovie, duration: e.target.value})}
                    placeholder="e.g., 120 min"
                  />
                </div>
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={newMovie.language}
                    onChange={(e) => setNewMovie({...newMovie, language: e.target.value})}
                  >
                    <option value="English">English</option>
                    <option value="French">French</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Korean">Korean</option>
                    <option value="Spanish">Spanish</option>
                    <option value="Tamil">Tamil</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Genres</label>
                <div className="genre-checkboxes">
                  {['Action', 'Drama', 'Comedy', 'Thriller', 'Romance', 'Sci-Fi', 'Horror', 'Animation'].map(genre => (
                    <label key={genre} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={newMovie.genre.includes(genre)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewMovie({...newMovie, genre: [...newMovie.genre, genre]});
                          } else {
                            setNewMovie({...newMovie, genre: newMovie.genre.filter(g => g !== genre)});
                          }
                        }}
                      />
                      {genre}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Poster URL</label>
                <input
                  type="url"
                  value={newMovie.poster}
                  onChange={(e) => setNewMovie({...newMovie, poster: e.target.value})}
                  placeholder="https://example.com/poster.jpg"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newMovie.description}
                  onChange={(e) => setNewMovie({...newMovie, description: e.target.value})}
                  rows="4"
                  placeholder="Enter movie description..."
                />
              </div>

              <button type="submit" className="submit-button" disabled={loading}>
                {loading ? 'Adding Movie...' : 'Add Movie'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <div className="analytics-header">
              <h3>📊 Visitor Analytics</h3>
              <button onClick={resetVisitorStats} className="reset-stats-btn">
                🔄 Reset Stats
              </button>
            </div>
            
            {visitorStats ? (
              <div className="analytics-content">
                <div className="analytics-grid">
                  <div className="analytics-card">
                    <h4>📈 Overview</h4>
                    <div className="stat-item">
                      <span>Total Visits:</span>
                      <strong>{visitorStats.totalVisits}</strong>
                    </div>
                    <div className="stat-item">
                      <span>Unique Visitors:</span>
                      <strong>{visitorStats.uniqueVisitors}</strong>
                    </div>
                    <div className="stat-item">
                      <span>Today's Visits:</span>
                      <strong>{visitorStats.todayVisits}</strong>
                    </div>
                  </div>
                  
                  <div className="analytics-card">
                    <h4>🔥 Top Pages</h4>
                    {visitorStats.topPages.length > 0 ? (
                      <div className="top-pages">
                        {visitorStats.topPages.map((page, index) => (
                          <div key={page.page} className="page-stat">
                            <span className="page-name">{page.page}</span>
                            <span className="page-views">{page.views} views</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No page views recorded yet.</p>
                    )}
                  </div>
                  
                  <div className="analytics-card">
                    <h4>📅 Daily Visits</h4>
                    {Object.keys(visitorStats.dailyVisits).length > 0 ? (
                      <div className="daily-visits">
                        {Object.entries(visitorStats.dailyVisits)
                          .sort(([a], [b]) => new Date(b) - new Date(a))
                          .slice(0, 7)
                          .map(([date, visits]) => (
                            <div key={date} className="daily-stat">
                              <span className="date">{new Date(date).toLocaleDateString()}</span>
                              <span className="visits">{visits} visits</span>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p>No daily visits recorded yet.</p>
                    )}
                  </div>
                  
                  <div className="analytics-card">
                    <h4>📊 Page Views Breakdown</h4>
                    {Object.keys(visitorStats.pageViews).length > 0 ? (
                      <div className="page-views-breakdown">
                        {Object.entries(visitorStats.pageViews)
                          .sort(([,a], [,b]) => b - a)
                          .map(([page, views]) => (
                            <div key={page} className="page-view-item">
                              <span className="page-name">{page}</span>
                              <span className="view-count">{views}</span>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p>No page views recorded yet.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="loading-stats">
                <p>Loading visitor statistics...</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'movie-stats' && (
          <div className="movie-stats-section">
            <h3>🎬 Movie Statistics</h3>
            
            {movieStats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <h4>📊 Overview</h4>
                  <div className="stat-item">
                    <span>Total Movies:</span>
                    <strong>{movieStats.totalMovies}</strong>
                  </div>
                  <div className="stat-item">
                    <span>Average Rating:</span>
                    <strong>{movieStats.averageRating}/10</strong>
                  </div>
                </div>

                <div className="stat-card">
                  <h4>🏆 Top Rated Movies</h4>
                  <div className="top-movies">
                    {movieStats.topRatedMovies.map((movie, index) => (
                      <div key={movie.id} className="movie-stat">
                        <span className="rank">#{index + 1}</span>
                        <span className="title">{movie.title}</span>
                        <span className="rating">⭐ {movie.rating}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="stat-card">
                  <h4>🎭 Genre Distribution</h4>
                  <div className="genre-stats">
                    {Object.entries(movieStats.genreDistribution)
                      .sort(([,a], [,b]) => b - a)
                      .map(([genre, count]) => (
                        <div key={genre} className="genre-stat">
                          <span className="genre-name">{genre}</span>
                          <span className="genre-count">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="stat-card">
                  <h4>🌍 Language Distribution</h4>
                  <div className="language-stats">
                    {Object.entries(movieStats.languageDistribution)
                      .sort(([,a], [,b]) => b - a)
                      .map(([language, count]) => (
                        <div key={language} className="language-stat">
                          <span className="language-name">{language}</span>
                          <span className="language-count">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="stat-card">
                  <h4>📅 Recent Movies</h4>
                  <div className="recent-movies">
                    {movieStats.recentMovies.map((movie, index) => (
                      <div key={movie.id} className="movie-stat">
                        <span className="year">{movie.year}</span>
                        <span className="title">{movie.title}</span>
                        <span className="rating">⭐ {movie.rating}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="stat-card">
                  <h4>📈 Year Distribution</h4>
                  <div className="year-stats">
                    {Object.entries(movieStats.yearDistribution)
                      .sort(([a], [b]) => b - a)
                      .slice(0, 10)
                      .map(([year, count]) => (
                        <div key={year} className="year-stat">
                          <span className="year-name">{year}</span>
                          <span className="year-count">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="loading-stats">
                <p>Loading movie statistics...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Movie Modal */}
      {editingMovie && (
        <div className="edit-modal-overlay" onClick={() => setEditingMovie(null)}>
          <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Edit Movie: {editingMovie.title}</h3>
            <form onSubmit={handleUpdateMovie} className="movie-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    value={editingMovie.title}
                    onChange={(e) => setEditingMovie({...editingMovie, title: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Year *</label>
                  <input
                    type="number"
                    value={editingMovie.year}
                    onChange={(e) => setEditingMovie({...editingMovie, year: parseInt(e.target.value)})}
                    min="1900"
                    max={new Date().getFullYear() + 5}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Director *</label>
                  <input
                    type="text"
                    value={editingMovie.director}
                    onChange={(e) => setEditingMovie({...editingMovie, director: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Rating (1-10)</label>
                  <input
                    type="number"
                    value={editingMovie.rating}
                    onChange={(e) => setEditingMovie({...editingMovie, rating: parseInt(e.target.value)})}
                    min="1"
                    max="10"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    value={editingMovie.duration}
                    onChange={(e) => setEditingMovie({...editingMovie, duration: e.target.value})}
                    placeholder="e.g., 120 min"
                  />
                </div>
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={editingMovie.language}
                    onChange={(e) => setEditingMovie({...editingMovie, language: e.target.value})}
                  >
                    <option value="English">English</option>
                    <option value="French">French</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Korean">Korean</option>
                    <option value="Spanish">Spanish</option>
                    <option value="Tamil">Tamil</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Genres</label>
                <div className="genre-checkboxes">
                  {['Action', 'Drama', 'Comedy', 'Thriller', 'Romance', 'Sci-Fi', 'Horror', 'Animation'].map(genre => (
                    <label key={genre} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={editingMovie.genre.includes(genre)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditingMovie({...editingMovie, genre: [...editingMovie.genre, genre]});
                          } else {
                            setEditingMovie({...editingMovie, genre: editingMovie.genre.filter(g => g !== genre)});
                          }
                        }}
                      />
                      {genre}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Poster URL</label>
                <input
                  type="url"
                  value={editingMovie.poster}
                  onChange={(e) => setEditingMovie({...editingMovie, poster: e.target.value})}
                  placeholder="https://example.com/poster.jpg"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editingMovie.description}
                  onChange={(e) => setEditingMovie({...editingMovie, description: e.target.value})}
                  rows="4"
                  placeholder="Enter movie description..."
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="submit-button" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Movie'}
                </button>
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={() => setEditingMovie(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel; 