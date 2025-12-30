import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';

const Register = ({ onRegister, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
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

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate password strength
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/auth/register', {
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      // Pass full response to parent (includes token + user)
      onRegister(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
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
            <h3 className="welcome-text">Create Account</h3>
            <p>Join us to discover amazing movies and start your cinematic adventure</p>
            <div className="decoration-line"></div>
          </div>
          
          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label htmlFor="username">
                <span className="label-icon">👤</span>
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Choose a username"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">
                <span className="label-icon">📧</span>
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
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
                placeholder="Create a password"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">
                <span className="label-icon">🔐</span>
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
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
                  Creating Account...
                </>
              ) : (
                <>
                  <span className="button-icon">🎬</span>
                  Create Account
                </>
              )}
            </button>
          </form>
          
          <div className="login-footer">
            <div className="divider">
              <span className="divider-text">or</span>
            </div>
            <p>
              Already have an account?{' '}
              <button 
                type="button" 
                className="link-button"
                onClick={onSwitchToLogin}
              >
                Sign in here
              </button>
            </p>
          </div>
        </div>

        {/* Side decoration panel */}
        <div className="side-decoration">
          <div className="movie-quotes">
            <div className="quote">
              <span className="quote-text">"The best way to predict the future is to create it."</span>
              <span className="quote-author">- Peter Drucker</span>
            </div>
            <div className="quote">
              <span className="quote-text">"Every great film should seem new every time you see it."</span>
              <span className="quote-author">- Roger Ebert</span>
            </div>
          </div>
          <div className="feature-list">
            <h3>🎬 Join the Community</h3>
            <ul>
              <li>✨ Get personalized recommendations</li>
              <li>🎭 Explore diverse genres</li>
              <li>⭐ Share your ratings</li>
              <li>📱 Access anywhere, anytime</li>
              <li>🎪 Build your movie collection</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register; 