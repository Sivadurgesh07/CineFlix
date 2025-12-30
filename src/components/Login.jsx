import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';

const Login = ({ onLogin, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', formData);
      // Pass the full response data (includes token and user) to parent
      onLogin(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Decorative background elements */}
      <div className="floating-elements">
        <div className="floating-icon">🎬</div>
        <div className="floating-icon">⭐</div>
        <div className="floating-icon">🎭</div>
        <div className="floating-icon">🎪</div>
        <div className="floating-icon">🎨</div>
        <div className="floating-icon">🌟</div>
      </div>

      {/* Main content */}
      <div className="login-content">
        <div className="login-card">
          {/* Header with enhanced styling */}
          <div className="login-header">
            <div className="logo-section">
              <div className="logo-icon">🎬</div>
              <h2>Cineflix</h2>
            </div>
            <h3 className="welcome-text">Welcome Back</h3>
            <p>Sign in to your account to continue your cinematic journey</p>
            <div className="decoration-line"></div>
          </div>
          
          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label htmlFor="username">
                <span className="label-icon">👤</span>
                Username or Email
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Enter your username or email"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">
                <span className="label-icon">🔒</span>
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
              />
            </div>
            
            <button 
              type="submit" 
              className="login-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Signing In...
                </>
              ) : (
                <>
                  <span className="button-icon">🎬</span>
                  Sign In
                </>
              )}
            </button>
          </form>
          
          <div className="login-footer">
            <div className="divider">
              <span className="divider-text">or</span>
            </div>
            <p>
              Don't have an account?{' '}
              <button 
                type="button" 
                className="link-button"
                onClick={onSwitchToRegister}
              >
                Sign up here
              </button>
            </p>
          </div>
        </div>

        {/* Side decoration panel */}
        <div className="side-decoration">
          <div className="movie-quotes">
            <div className="quote">
              <span className="quote-text">"Life is like a movie, write your own ending."</span>
              <span className="quote-author">- Kermit the Frog</span>
            </div>
            <div className="quote">
              <span className="quote-text">"Movies can and do have tremendous influence in shaping young lives."</span>
              <span className="quote-author">- Walt Disney</span>
            </div>
          </div>
          <div className="feature-list">
            <h3>🎬 Discover Amazing Movies</h3>
            <ul>
              <li>✨ Personalized recommendations</li>
              <li>🎭 Browse by genre & mood</li>
              <li>⭐ Rate & review films</li>
              <li>📱 Watch on any device</li>
              <li>🎪 Create watchlists</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login; 