import React, { useState } from 'react';
import axios from 'axios';
import './AdminLogin.css';

const AdminLogin = ({ onLogin, onBack }) => {
  const [credentials, setCredentials] = useState({
    username: 'admin',
    password: 'admin123'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', credentials);
      onLogin(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = () => {
    setCredentials({
      username: 'admin',
      password: 'admin123'
    });
  };

  return (
    <div className="admin-login">
      <div className="admin-login-container">
        <div className="admin-login-header">
          <h1>🔧 Admin Login</h1>
          <p>Access the admin panel to manage your movie website</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={credentials.username}
              onChange={(e) => setCredentials({...credentials, username: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials({...credentials, password: e.target.value})}
              required
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="admin-login-actions">
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Logging in...' : 'Login as Admin'}
            </button>
            
            <button type="button" className="quick-login-btn" onClick={handleQuickLogin}>
              Use Demo Credentials
            </button>
          </div>
        </form>

        <div className="admin-login-info">
          <h3>📋 Demo Admin Credentials:</h3>
          <div className="credentials">
            <p><strong>Username:</strong> admin</p>
            <p><strong>Password:</strong> admin123</p>
          </div>
          
          <div className="admin-features">
            <h4>🔧 Admin Features:</h4>
            <ul>
              <li>📊 View visitor analytics</li>
              <li>🎬 Manage movies (add, edit, delete)</li>
              <li>👥 Manage users</li>
              <li>📈 Track website statistics</li>
            </ul>
          </div>
        </div>

        <button onClick={onBack} className="back-btn">
          ← Back to Main
        </button>
      </div>
    </div>
  );
};

export default AdminLogin;
