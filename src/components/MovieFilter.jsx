import React from 'react';

const MovieFilter = ({ 
  filters, 
  onFilterChange, 
  languages, 
  genres,
  onClearFilters 
}) => {
  const handleGenreToggle = (genre) => {
    const currentGenres = filters.genres || [];
    const newGenres = currentGenres.includes(genre)
      ? currentGenres.filter(g => g !== genre)
      : [...currentGenres, genre];
    
    onFilterChange('genres', newGenres);
  };

  return (
    <div className="movie-filter">
      <div className="filter-header">
        <h3>Filters</h3>
        <button onClick={onClearFilters} className="clear-filters-btn">
          Clear All
        </button>
      </div>
      
      <div className="filter-section">
        <label>Search Movies</label>
        <input
          type="text"
          placeholder="Search by title, description, or director..."
          value={filters.search || ''}
          onChange={(e) => onFilterChange('search', e.target.value)}
          className="search-input"
        />
      </div>

      <div className="filter-section">
        <label>Language</label>
        <select 
          value={filters.language || 'all'} 
          onChange={(e) => onFilterChange('language', e.target.value)}
        >
          <option value="all">All Languages</option>
          {languages.map(lang => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <label>Minimum Rating</label>
        <input
          type="range"
          min="0"
          max="10"
          step="0.1"
          value={filters.minRating || 0}
          onChange={(e) => onFilterChange('minRating', e.target.value)}
        />
        <span className="range-value">{filters.minRating || 0}/10</span>
      </div>

      <div className="filter-section">
        <label>Maximum Rating</label>
        <input
          type="range"
          min="0"
          max="10"
          step="0.1"
          value={filters.maxRating || 10}
          onChange={(e) => onFilterChange('maxRating', e.target.value)}
        />
        <span className="range-value">{filters.maxRating || 10}/10</span>
      </div>

      <div className="filter-section">
        <label>Genres</label>
        <div className="genre-filters">
          {genres.map(genre => (
            <button
              key={genre}
              className={`genre-filter ${
                (filters.genres || []).includes(genre) ? 'active' : ''
              }`}
              onClick={() => handleGenreToggle(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MovieFilter;