import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import MovieCard from './components/MovieCard';
import MovieFilter from './components/MovieFilter';
import MovieModal from './components/MovieModal';
import RecommendationSection from './components/RecommendationSection';
import Login from './components/Login';
import Register from './components/Register';
import UserProfile from './components/UserProfile';
import MovieDetails from './components/MovieDetails';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import './App.css';

const API_BASE_URL = '/api';

function App() {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationBasedOn, setRecommendationBasedOn] = useState('');
  const [languages, setLanguages] = useState([]);
  const [genres, setGenres] = useState([]);
  const [filters, setFilters] = useState({
    language: 'all',
    minRating: 0,
    maxRating: 10,
    genres: [],
    search: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Authentication state
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showMovieDetails, setShowMovieDetails] = useState(false);
  const [selectedMovieForDetails, setSelectedMovieForDetails] = useState(null);
  const prevAdminPanelRef = useRef(false);

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetchMovies();
    fetchGenres();
    fetchLanguages();
  }, []);

  // Refetch movies when returning from admin panel
  useEffect(() => {
    // Only refetch if we're transitioning from admin panel (true) to main page (false)
    if (prevAdminPanelRef.current && !showAdminPanel) {
      // Refetch movies when admin panel is closed
      fetchMovies();
      fetchGenres();
      fetchLanguages();
    }
    // Update the ref for next comparison
    prevAdminPanelRef.current = showAdminPanel;
  }, [showAdminPanel]);

  // Apply filters when they change
  useEffect(() => {
    applyFilters();
  }, [filters, movies]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/movies`);
      if (Array.isArray(response.data)) {
        setMovies(response.data);
        setFilteredMovies(response.data);
        setError(null);
      } else {
        setMovies([]);
        setFilteredMovies([]);
        setError('Invalid data received from server');
      }
    } catch (err) {
      setError('Failed to fetch movies. Make sure the server is running.');
      console.error('Error fetching movies:', err);
      setMovies([]);
      setFilteredMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchGenres = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/genres`);
      setGenres(response.data);
    } catch (err) {
      console.error('Error fetching genres:', err);
    }
  };

  const fetchLanguages = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/languages`);
      setLanguages(response.data);
    } catch (err) {
      console.error('Error fetching languages:', err);
    }
  };

  // Authentication handlers
  const handleLogin = (authResponse) => {
    // authResponse is expected to be { token, user }
    const token = authResponse.token || authResponse?.data?.token;
    const userData = authResponse.user || authResponse?.data?.user || authResponse;

    if (token && userData) {
      setUser(userData);
      setShowLogin(false);
      setShowRegister(false);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      console.warn('Login called without expected token/user payload', authResponse);
    }
  };

  const handleRegister = (authResponse) => {
    // authResponse is expected to be { token, user }
    const token = authResponse.token || authResponse?.data?.token;
    const userData = authResponse.user || authResponse?.data?.user || authResponse;

    if (token && userData) {
      setUser(userData);
      setShowLogin(false);
      setShowRegister(false);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      console.warn('Register called without expected token/user payload', authResponse);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setShowUserProfile(false);
    setShowDashboard(false);
    setShowAdminPanel(false);
    setShowAdminLogin(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const openMovieDetails = (movie) => {
    setSelectedMovieForDetails(movie);
    setShowMovieDetails(true);
  };

  const closeMovieDetails = () => {
    setShowMovieDetails(false);
    setSelectedMovieForDetails(null);
  };

  const addToWatchlist = (movie) => {
    if (user) {
      // This would typically be an API call
      const watchlist = JSON.parse(localStorage.getItem(`watchlist_${user.id}`) || '[]');
      if (!watchlist.find(m => m.id === movie.id)) {
        watchlist.push(movie);
        localStorage.setItem(`watchlist_${user.id}`, JSON.stringify(watchlist));
        alert('Added to watchlist!');
      } else {
        alert('Already in watchlist!');
      }
    } else {
      alert('Please login to add movies to watchlist');
    }
  };

  const markAsWatched = (movie) => {
    if (user) {
      // This would typically be an API call
      const watched = JSON.parse(localStorage.getItem(`watchedMovies_${user.id}`) || '[]');
      if (!watched.find(m => m.id === movie.id)) {
        watched.push({ ...movie, watchedAt: new Date().toISOString() });
        localStorage.setItem(`watchedMovies_${user.id}`, JSON.stringify(watched));
        alert('Marked as watched!');
      } else {
        alert('Already marked as watched!');
      }
    } else {
      alert('Please login to mark movies as watched');
    }
  };

  const applyFilters = async () => {
    try {
      const { language, minRating, maxRating, genres, search } = filters;
      
      // Ensure movies is an array
      if (!Array.isArray(movies)) {
        setFilteredMovies([]);
        return;
      }
      
      let filtered = movies;
      
      // Filter by language
      if (language && language !== 'all') {
        filtered = filtered.filter(movie => 
          movie.language.toLowerCase() === language.toLowerCase()
        );
      }
      
      // Filter by rating range
      if (minRating) {
        filtered = filtered.filter(movie => 
          movie.rating >= parseFloat(minRating)
        );
      }
      
      if (maxRating) {
        filtered = filtered.filter(movie => 
          movie.rating <= parseFloat(maxRating)
        );
      }
      
      // Filter by genres
      if (genres && genres.length > 0) {
        filtered = filtered.filter(movie =>
          genres.some(genre => 
            movie.genre.some(movieGenre => 
              movieGenre.toLowerCase().includes(genre.toLowerCase())
            )
          )
        );
      }
      
      // Search by title, description, or director
      if (search) {
        filtered = filtered.filter(movie =>
          movie.title.toLowerCase().includes(search.toLowerCase()) ||
          movie.description.toLowerCase().includes(search.toLowerCase()) ||
          movie.director.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      setFilteredMovies(filtered);
    } catch (error) {
      console.error('Error applying filters:', error);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      [field]: value
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      language: 'all',
      minRating: 0,
      maxRating: 10,
      genres: [],
      search: ''
    });
  };

  const handleMovieClick = (movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  const handleGetRecommendations = async (movieId) => {
    try {
      const movie = movies.find(m => m.id === movieId);
      const response = await axios.get(`${API_BASE_URL}/recommendations/${movieId}`);
      setRecommendations(response.data);
      setRecommendationBasedOn(movie?.title || '');
    } catch (err) {
      console.error('Error fetching recommendations:', err);
    }
  };

  const handleClearRecommendations = () => {
    setRecommendations([]);
    setRecommendationBasedOn('');
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading movies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchMovies} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show authentication screens
  if (showLogin) {
    return (
      <Login 
        onLogin={handleLogin}
        onSwitchToRegister={() => {
          setShowLogin(false);
          setShowRegister(true);
        }}
      />
    );
  }

  if (showRegister) {
    return (
      <Register 
        onRegister={handleRegister}
        onSwitchToLogin={() => {
          setShowRegister(false);
          setShowLogin(true);
        }}
      />
    );
  }

  // Show user profile
  if (showUserProfile) {
    return (
      <UserProfile 
        user={user}
        onLogout={handleLogout}
        onBack={() => setShowUserProfile(false)}
      />
    );
  }

  // Show dashboard
  if (showDashboard) {
    return (
      <Dashboard 
        user={user}
        movies={movies}
        onBack={() => setShowDashboard(false)}
      />
    );
  }

  // Show admin login
  if (showAdminLogin) {
    return (
      <AdminLogin 
        onLogin={handleLogin}
        onBack={() => setShowAdminLogin(false)}
      />
    );
  }

  // Show admin panel
  if (showAdminPanel) {
    return (
      <AdminPanel 
        user={user}
        onBack={() => setShowAdminPanel(false)}
      />
    );
  }

  return (
    <div className="app">
      {/* Floating decorative elements */}
      <div className="floating-elements">
        <div className="floating-icon">🎬</div>
        <div className="floating-icon">⭐</div>
        <div className="floating-icon">🎭</div>
        <div className="floating-icon">🎪</div>
        <div className="floating-icon">🎨</div>
        <div className="floating-icon">🌟</div>
        <div className="floating-icon">🎥</div>
        <div className="floating-icon">🎞️</div>
      </div>

      <header className="app-header">
        <div className="header-content">
          <h1>🎬 Cineflix</h1>
          <p>Discover your next favorite movie</p>
          <div className="header-actions">
            {user ? (
              <>
                <button 
                  className="header-button"
                  onClick={() => setShowDashboard(true)}
                >
                  📊 Dashboard
                </button>
                {user.role === 'admin' && (
                  <button 
                    className="header-button admin"
                    onClick={() => setShowAdminPanel(true)}
                  >
                    🔧 Admin
                  </button>
                )}
                <button 
                  className="header-button"
                  onClick={() => setShowUserProfile(true)}
                >
                  👤 {user.username}
                </button>
                <button 
                  className="header-button logout"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="header-button"
                  onClick={() => setShowDashboard(true)}
                >
                  📊 Dashboard
                </button>
                <button 
                  className="header-button"
                  onClick={() => setShowLogin(true)}
                >
                  Login
                </button>
                <button 
                  className="header-button"
                  onClick={() => setShowRegister(true)}
                >
                  Register
                </button>
                <button 
                  className="header-button admin"
                  onClick={() => setShowAdminLogin(true)}
                >
                  🔧 Admin Login
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="app-content">
        <aside className="sidebar">
          <MovieFilter
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            languages={languages}
            genres={genres}
          />
          
          {/* Additional sidebar content */}
          <div className="sidebar-stats">
            <div className="stat-card">
              <h3>📊 Statistics</h3>
              <div className="stat-item">
                <span className="stat-label">Total Movies:</span>
                <span className="stat-value">{movies.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Filtered:</span>
                <span className="stat-value">{Array.isArray(filteredMovies) ? filteredMovies.length : 0}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Genres:</span>
                <span className="stat-value">{genres.length}</span>
              </div>
            </div>
            
            <div className="quick-tips">
              <h3>💡 Quick Tips</h3>
              <ul>
                <li>Use filters to find specific movies</li>
                <li>Click on movies for details</li>
                <li>Get personalized recommendations</li>
                <li>Create your watchlist</li>
              </ul>
            </div>
          </div>
        </aside>

        <main className="main-content">
          {recommendations.length > 0 && (
            <RecommendationSection
              recommendations={recommendations}
              basedOn={recommendationBasedOn}
              onMovieClick={handleMovieClick}
              onRecommendations={handleGetRecommendations}
              onClearRecommendations={handleClearRecommendations}
            />
          )}

          <div className="movies-section">
            <div className="section-header">
              <h2>
                {filters.search ? `Search Results (${Array.isArray(filteredMovies) ? filteredMovies.length : 0})` : 
                 `All Movies (${Array.isArray(filteredMovies) ? filteredMovies.length : 0})`}
              </h2>
              {Array.isArray(filteredMovies) && filteredMovies.length > 0 && (
                <div className="section-subtitle">
                  <span>🎬 Discover amazing stories</span>
                  <span>⭐ Rate and review films</span>
                  <span>📱 Watch anywhere, anytime</span>
                </div>
              )}
            </div>

            {!Array.isArray(filteredMovies) || filteredMovies.length === 0 ? (
              <div className="no-results">
                <h3>No movies found</h3>
                <p>Try adjusting your filters or search criteria</p>
                <div className="no-results-suggestions">
                  <h4>💡 Suggestions:</h4>
                  <ul>
                    <li>Try different keywords</li>
                    <li>Adjust rating range</li>
                    <li>Select different genres</li>
                    <li>Clear all filters</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="movies-grid">
                {Array.isArray(filteredMovies) && filteredMovies.map(movie => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onClick={handleMovieClick}
                    onRecommendations={handleGetRecommendations}
                    user={user}
                    onAddToWatchlist={addToWatchlist}
                    onMarkAsWatched={markAsWatched}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <MovieModal 
        movie={selectedMovie} 
        onClose={handleCloseModal} 
      />

      {showMovieDetails && selectedMovieForDetails && (
        <MovieDetails
          movie={selectedMovieForDetails}
          onClose={closeMovieDetails}
          user={user}
          onAddToWatchlist={addToWatchlist}
          onMarkAsWatched={markAsWatched}
        />
      )}
    </div>
  );
}

export default App;