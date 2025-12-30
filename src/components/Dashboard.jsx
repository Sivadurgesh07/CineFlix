import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const Dashboard = ({ user, movies = [], onBack }) => {
  const [stats, setStats] = useState({
    totalMovies: 0,
    totalGenres: 0,
    totalLanguages: 0,
    averageRating: 0,
    topGenres: [],
    topLanguages: [],
    ratingDistribution: {},
    highestRated: null,
    minYear: null,
    maxYear: null
  });

  useEffect(() => {
    calculateStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movies]);

  const calculateStats = () => {
    // Handle empty movies array
    if (!movies || movies.length === 0) {
      setStats({
        totalMovies: 0,
        totalGenres: 0,
        totalLanguages: 0,
        averageRating: 0,
        topGenres: [],
        topLanguages: [],
        ratingDistribution: {},
        highestRated: null,
        minYear: null,
        maxYear: null
      });
      return;
    }

    // Calculate total movies
    const totalMovies = movies.length;

    // Calculate total genres and languages
    const allGenres = new Set();
    const allLanguages = new Set();
    movies.forEach(movie => {
      if (movie.genre && Array.isArray(movie.genre)) {
        movie.genre.forEach(genre => allGenres.add(genre));
      }
      if (movie.language) {
        allLanguages.add(movie.language);
      }
    });

    // Calculate average rating
    const totalRating = movies.reduce((sum, movie) => sum + (movie.rating || 0), 0);
    const averageRating = totalMovies > 0 ? (totalRating / totalMovies).toFixed(1) : '0.0';

    // Calculate top genres
    const genreCount = {};
    movies.forEach(movie => {
      if (movie.genre && Array.isArray(movie.genre)) {
        movie.genre.forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      }
    });
    const topGenres = Object.entries(genreCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    // Calculate top languages
    const languageCount = {};
    movies.forEach(movie => {
      if (movie.language) {
        languageCount[movie.language] = (languageCount[movie.language] || 0) + 1;
      }
    });
    const topLanguages = Object.entries(languageCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([language, count]) => ({ language, count }));

    // Calculate rating distribution
    const ratingDistribution = {};
    movies.forEach(movie => {
      if (movie.rating != null) {
        const rating = Math.floor(movie.rating);
        ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
      }
    });

    // Calculate highest rated movie
    const highestRated = movies.reduce((highest, movie) => {
      if (!highest || (movie.rating && movie.rating > (highest.rating || 0))) {
        return movie;
      }
      return highest;
    }, null);

    // Calculate year range
    const years = movies
      .map(movie => movie.year)
      .filter(year => year != null && !isNaN(year));
    const minYear = years.length > 0 ? Math.min(...years) : null;
    const maxYear = years.length > 0 ? Math.max(...years) : null;

    setStats({
      totalMovies,
      totalGenres: allGenres.size,
      totalLanguages: allLanguages.size,
      averageRating,
      topGenres,
      topLanguages,
      ratingDistribution,
      highestRated,
      minYear,
      maxYear
    });
  };

  return (
    <div className="dashboard-container">
      {/* Animated Background */}
      <div className="dashboard-background">
        <div className="bg-gradient-1"></div>
        <div className="bg-gradient-2"></div>
        <div className="bg-gradient-3"></div>
      </div>

      <div className="dashboard-wrapper">
        {/* Header Section */}
        <header className="dashboard-header">
          {onBack && (
            <button onClick={onBack} className="back-button">
              <span className="back-icon">←</span>
              <span>Back to Movies</span>
            </button>
          )}
          <div className="header-content">
            <h1 className="dashboard-title">
              <span className="title-icon">📊</span>
              Movie Analytics Dashboard
            </h1>
            <p className="dashboard-subtitle">Comprehensive insights into your movie collection</p>
          </div>
        </header>

        {/* Stats Cards Grid */}
        <div className="stats-grid">
          <div className="stat-card stat-card-1">
            <div className="stat-icon-wrapper">
              <div className="stat-icon">🎬</div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalMovies}</div>
              <div className="stat-label">Total Movies</div>
            </div>
            <div className="stat-glow"></div>
          </div>

          <div className="stat-card stat-card-2">
            <div className="stat-icon-wrapper">
              <div className="stat-icon">🎭</div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalGenres}</div>
              <div className="stat-label">Genres</div>
            </div>
            <div className="stat-glow"></div>
          </div>

          <div className="stat-card stat-card-3">
            <div className="stat-icon-wrapper">
              <div className="stat-icon">🌍</div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalLanguages}</div>
              <div className="stat-label">Languages</div>
            </div>
            <div className="stat-glow"></div>
          </div>

          <div className="stat-card stat-card-4">
            <div className="stat-icon-wrapper">
              <div className="stat-icon">⭐</div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.averageRating}</div>
              <div className="stat-label">Avg Rating</div>
            </div>
            <div className="stat-glow"></div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="dashboard-content">
          {/* Rating Distribution */}
          <section className="dashboard-section rating-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">📈</span>
                Rating Distribution
              </h3>
            </div>
            <div className="section-body">
              {Object.keys(stats.ratingDistribution).length > 0 ? (
                <div className="rating-list">
                  {Object.entries(stats.ratingDistribution)
                    .sort(([a], [b]) => parseInt(b, 10) - parseInt(a, 10))
                    .map(([rating, count]) => {
                      const percentage = stats.totalMovies ? (count / stats.totalMovies * 100) : 0;
                      return (
                        <div key={rating} className="rating-item">
                          <div className="rating-label">
                            <span className="rating-star">★</span>
                            <span className="rating-number">{rating}</span>
                          </div>
                          <div className="rating-bar-container">
                            <div 
                              className="rating-bar-fill"
                              style={{ width: `${percentage}%` }}
                            >
                              <span className="rating-bar-glow"></span>
                            </div>
                          </div>
                          <div className="rating-count">
                            {count} <span className="rating-percentage">({percentage.toFixed(1)}%)</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="empty-state">No rating data available</div>
              )}
            </div>
          </section>

          {/* Top Genres */}
          <section className="dashboard-section genre-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">🎨</span>
                Top Genres
              </h3>
            </div>
            <div className="section-body">
              {stats.topGenres.length > 0 ? (
                <div className="genre-list">
                  {stats.topGenres.map((gd, index) => {
                    const percentage = stats.totalMovies ? (gd.count / stats.totalMovies * 100) : 0;
                    return (
                      <div key={gd.genre} className="genre-item">
                        <div className="genre-rank">{index + 1}</div>
                        <div className="genre-info">
                          <div className="genre-name">{gd.genre}</div>
                          <div className="genre-bar-container">
                            <div 
                              className="genre-bar-fill"
                              style={{ width: `${percentage}%` }}
                            >
                              <span className="genre-bar-glow"></span>
                            </div>
                          </div>
                        </div>
                        <div className="genre-count">
                          {gd.count} <span className="genre-percentage">({percentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">No genres available</div>
              )}
            </div>
          </section>

          {/* Language Distribution */}
          <section className="dashboard-section language-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">🗣️</span>
                Language Distribution
              </h3>
            </div>
            <div className="section-body">
              {stats.topLanguages.length > 0 ? (
                <div className="language-list">
                  {stats.topLanguages.map((lang, index) => {
                    const percentage = stats.totalMovies ? (lang.count / stats.totalMovies * 100) : 0;
                    return (
                      <div key={lang.language} className="language-item">
                        <div className="language-flag">🌐</div>
                        <div className="language-info">
                          <div className="language-name">{lang.language}</div>
                          <div className="language-bar-container">
                            <div 
                              className="language-bar-fill"
                              style={{ width: `${percentage}%` }}
                            >
                              <span className="language-bar-glow"></span>
                            </div>
                          </div>
                        </div>
                        <div className="language-count">{lang.count}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">No language data available</div>
              )}
            </div>
          </section>

          {/* Recent Additions */}
          <section className="dashboard-section recent-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">🆕</span>
                Recent Additions
              </h3>
            </div>
            <div className="section-body">
              {movies && movies.length > 0 ? (
                <div className="recent-movies-list">
                  {movies
                    .slice()
                    .sort((a, b) => (b.year || 0) - (a.year || 0))
                    .slice(0, 6)
                    .map(movie => (
                      <div key={movie.id || Math.random()} className="recent-movie-card">
                        <div className="movie-poster-wrapper">
                          {movie.poster ? (
                            <img
                              src={movie.poster}
                              alt={movie.title || 'Movie'}
                              className="movie-poster"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div className="movie-poster-placeholder" style={{ display: movie.poster ? 'none' : 'flex' }}>
                            🎬
                          </div>
                        </div>
                        <div className="movie-info">
                          <div className="movie-title">{movie.title || 'Untitled'}</div>
                          <div className="movie-meta">
                            <span className="movie-year">{movie.year || 'N/A'}</span>
                            <span className="movie-separator">•</span>
                            <span className="movie-rating">⭐ {movie.rating || 'N/A'}/10</span>
                          </div>
                          {movie.language && (
                            <div className="movie-language-badge">{movie.language}</div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="empty-state">No recent additions</div>
              )}
            </div>
          </section>

          {/* Quality Insights */}
          <section className="dashboard-section insights-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">💡</span>
                Quality Insights
              </h3>
            </div>
            <div className="section-body">
              <div className="insights-list">
                <div className="insight-card insight-1">
                  <div className="insight-icon">🏆</div>
                  <div className="insight-content">
                    <div className="insight-label">Highest Rated</div>
                    <div className="insight-value">
                      {stats.highestRated ? `${stats.highestRated.title}` : 'N/A'}
                    </div>
                    {stats.highestRated && (
                      <div className="insight-rating">⭐ {stats.highestRated.rating}/10</div>
                    )}
                  </div>
                </div>

                <div className="insight-card insight-2">
                  <div className="insight-icon">🎯</div>
                  <div className="insight-content">
                    <div className="insight-label">Top Genre</div>
                    <div className="insight-value">{stats.topGenres[0]?.genre || 'N/A'}</div>
                    <div className="insight-count">{stats.topGenres[0]?.count || 0} movies</div>
                  </div>
                </div>

                <div className="insight-card insight-3">
                  <div className="insight-icon">🌐</div>
                  <div className="insight-content">
                    <div className="insight-label">Language Coverage</div>
                    <div className="insight-value">{stats.totalLanguages}</div>
                    <div className="insight-count">languages represented</div>
                  </div>
                </div>

                <div className="insight-card insight-4">
                  <div className="insight-icon">📅</div>
                  <div className="insight-content">
                    <div className="insight-label">Year Range</div>
                    <div className="insight-value">
                      {stats.minYear && stats.maxYear ? `${stats.minYear} - ${stats.maxYear}` : 'N/A'}
                    </div>
                    <div className="insight-count">
                      {stats.minYear && stats.maxYear ? `${stats.maxYear - stats.minYear} years` : ''}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;