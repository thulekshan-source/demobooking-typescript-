import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { SignupFormData } from '../types';
import './Auth.css';

const Signup: React.FC = () => {
  const [formData, setFormData] = useState<SignupFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    category: 'Haircut'
  });
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const setCategory = (category: SignupFormData['category']): void => {
    setFormData({ ...formData, category });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          category: formData.category
        }),
      });

      const data: { message?: string } = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? 'Signup failed');
      }

      console.log('Signup successful:', data);
      navigate('/login');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  };

  const categories: { value: SignupFormData['category']; icon: string; label: string }[] = [
    { value: 'Haircut', icon: '✂️', label: 'Haircut' },
    { value: 'Styling', icon: '🎨', label: 'Styling' },
    { value: 'Spa', icon: '🧖', label: 'Spa' },
    { value: 'Massage', icon: '💆', label: 'Massage' }
  ];

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Sign Up</h2>
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>I am a:</label>
            <div className="role-grid single-option">
              <div className="role-option selected">
                <div className="role-icon">👤</div>
                <div className="role-text">
                  <strong>Customer</strong>
                  <span>Book services</span>
                </div>
              </div>
            </div>
          </div>
          <div className="form-group">
            <label>I am interested in:</label>
            <div className="role-grid category-grid">
              {categories.map(({ value, icon, label }) => (
                <div
                  key={value}
                  className={`role-option ${formData.category === value ? 'selected' : ''}`}
                  onClick={() => setCategory(value)}
                >
                  <div className="role-icon">{icon}</div>
                  <div className="role-text">
                    <strong>{label}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button type="submit" className="auth-btn">Sign Up</button>
        </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
};

export default Signup;
