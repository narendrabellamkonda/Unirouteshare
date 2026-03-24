import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripsAPI } from '../services/api';
import './CreateTrip.css';

const LOCATIONS = ['College', 'Railway Station', 'Bus Stand', 'Airport'];
const VEHICLE_TYPES = ['Cab', 'Auto', 'Any'];

const CreateTrip = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    source: '',
    destination: '',
    date: '',
    time: '',
    seatsAvailable: 3,
    vehicleType: 'Any',
    costPerPerson: '',
    notes: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await tripsAPI.create(formData);
      window.showToast('Trip created successfully!', 'success');
      navigate(`/trips/${response.data.trip._id}`);
    } catch (error) {
      window.showToast(error.response?.data?.message || 'Failed to create trip', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="create-trip-page">
      <div className="container">
        <div className="page-header">
          <h1>Create New Trip</h1>
          <p>Share your ride and help fellow students save money</p>
        </div>

        <div className="create-trip-form-container">
          <form onSubmit={handleSubmit} className="create-trip-form">
            {/* Route Selection */}
            <div className="form-section">
              <h3>Route Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">From</label>
                  <select
                    name="source"
                    className="form-select"
                    value={formData.source}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Source</option>
                    {LOCATIONS.map(loc => (
                      <option key={loc} value={loc} disabled={loc === formData.destination}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">To</label>
                  <select
                    name="destination"
                    className="form-select"
                    value={formData.destination}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Destination</option>
                    {LOCATIONS.map(loc => (
                      <option key={loc} value={loc} disabled={loc === formData.source}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="form-section">
              <h3>Date & Time</h3>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="date"
                    className="form-input"
                    value={formData.date}
                    onChange={handleChange}
                    min={today}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input
                    type="time"
                    name="time"
                    className="form-input"
                    value={formData.time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Trip Details */}
            <div className="form-section">
              <h3>Trip Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Available Seats</label>
                  <select
                    name="seatsAvailable"
                    className="form-select"
                    value={formData.seatsAvailable}
                    onChange={handleChange}
                    required
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'seat' : 'seats'}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Type</label>
                  <select
                    name="vehicleType"
                    className="form-select"
                    value={formData.vehicleType}
                    onChange={handleChange}
                    required
                  >
                    {VEHICLE_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Cost per Person (₹)</label>
                <input
                  type="number"
                  name="costPerPerson"
                  className="form-input"
                  placeholder="Enter amount in rupees"
                  value={formData.costPerPerson}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Additional Notes (Optional)</label>
                <textarea
                  name="notes"
                  className="form-input"
                  placeholder="Any additional details about the trip..."
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg submit-btn" disabled={loading}>
              {loading ? 'Creating Trip...' : 'Create Trip'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTrip;
