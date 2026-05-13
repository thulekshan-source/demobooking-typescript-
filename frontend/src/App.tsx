import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import BookingForm from './components/BookingForm';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import Login from './components/Login';
import Signup from './components/Signup';
import './App.css';

const App: React.FC = () => {
  return (
    <Router>
      <div className="App">
        <Navigation />

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <div className="home-page">
                  <header className="App-header animate-reveal">
                    <h1>Experience the <span className="text-gradient">Future</span> of Booking</h1>
                    <p className="hero-subtitle">
                      Seamless, elegant, and efficient. Reserve luxury services with the world's most advanced booking platform.
                    </p>
                    <div className="cta-group">
                      <button className="btn-primary">Explore Services</button>
                      <button className="btn-secondary" style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid var(--glass-border)',
                        padding: '14px 28px',
                        color: 'var(--text-main)',
                        borderRadius: '12px'
                      }}>How it Works</button>
                    </div>
                  </header>
                  <BookingForm />
                </div>
              }
            />
            <Route path="/customer" element={<CustomerDashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </main>

        <footer className="footer">
          <p>&copy; 2026 Aura Booking. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
};

export default App;
