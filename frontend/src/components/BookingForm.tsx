import React, { useState } from 'react';
import axios from 'axios';
import { BookingFormData, User } from '../types';
import './Bookingfrom.css';

type SubmitStatus = '' | 'loading' | 'success' | 'error';

const BookingForm: React.FC = () => {
  const user: User | null = JSON.parse(localStorage.getItem('currentUser') ?? 'null');

  const [formData, setFormData] = useState<BookingFormData>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    date: '',
    time: '',
    service: 'Consultation'
  });

  const [message, setMessage] = useState<string>('');
  const [status, setStatus] = useState<SubmitStatus>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setStatus('loading');
    try {
      await axios.post('http://localhost:5000/api/bookings', formData);
      setMessage('Booking confirmed! We have sent a confirmation to your email.');
      setStatus('success');
      setFormData({
        name: '',
        email: '',
        date: '',
        time: '',
        service: 'Consultation'
      });
    } catch (error) {
      setMessage('Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return (
    <div className="booking-section">
      <div className="booking-content">
        <h2>Experience the Future of Booking</h2>
        <p>Select your service and choose a time that fits your schedule.</p>

        <form onSubmit={handleSubmit} className="booking-form-card">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Preferred Date</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Preferred Time</label>
              <input type="time" name="time" value={formData.time} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Service Category</label>
            <select name="service" value={formData.service} onChange={handleChange}>
              <option value="Consultation">Consultation</option>
              <option value="Haircut">Haircut &amp; Styling</option>
              <option value="Spa">Luxury Spa Experience</option>
              <option value="Massage">Deep Tissue Massage</option>
            </select>
          </div>

          <button type="submit" className={`submit-btn ${status}`} disabled={status === 'loading'}>
            {status === 'loading' ? 'Processing...' : 'Reserve Now'}
          </button>

          {message && <div className={`feedback-message ${status}`}>{message}</div>}
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
