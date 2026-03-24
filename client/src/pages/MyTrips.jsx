import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tripsAPI } from '../services/api';
import './MyTrips.css';

const MyTrips = () => {
  const [trips, setTrips] = useState({ createdTrips: [], joinedTrips: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('created');

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await tripsAPI.getMy({ type: 'all' });
      setTrips(response.data);
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="my-trips-page">
        <div className="container">
          <div className="skeleton" style={{ height: 400 }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-trips-page">
      <div className="container">
        <div className="page-header">
          <h1>My Trips</h1>
          <p>Manage your created and joined trips</p>
        </div>

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'created' ? 'active' : ''}`}
            onClick={() => setActiveTab('created')}
          >
            Created Trips ({trips.createdTrips.length})
          </button>
          <button 
            className={`tab ${activeTab === 'joined' ? 'active' : ''}`}
            onClick={() => setActiveTab('joined')}
          >
            Joined Trips ({trips.joinedTrips.length})
          </button>
        </div>

        {activeTab === 'created' && (
          <div className="trips-section">
            {trips.createdTrips.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🚗</div>
                <h3 className="empty-state-title">No trips created</h3>
                <p className="empty-state-text">Create your first trip and start helping fellow students!</p>
                <Link to="/trips/create" className="btn btn-primary">Create Trip</Link>
              </div>
            ) : (
              <div className="trips-list">
                {trips.createdTrips.map(trip => (
                  <div key={trip._id} className="my-trip-card">
                    <div className="trip-main">
                      <div className="trip-route">
                        <span className="route-from">{trip.source}</span>
                        <span className="route-arrow">→</span>
                        <span className="route-to">{trip.destination}</span>
                      </div>
                      <div className="trip-info">
                        <span>📅 {formatDate(trip.date)}</span>
                        <span>🕐 {trip.time}</span>
                        <span>👥 {trip.seatsBooked}/{trip.seatsAvailable}</span>
                        <span>💰 ₹{trip.costPerPerson}</span>
                      </div>
                    </div>
                    <div className="trip-actions">
                      <span className={`badge badge-${trip.status === 'open' ? 'success' : trip.status === 'full' ? 'warning' : 'danger'}`}>
                        {trip.status}
                      </span>
                      <Link to={`/trips/${trip._id}`} className="btn btn-sm btn-secondary">
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'joined' && (
          <div className="trips-section">
            {trips.joinedTrips.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">👥</div>
                <h3 className="empty-state-title">No joined trips</h3>
                <p className="empty-state-text">Find trips and join fellow students on their rides!</p>
                <Link to="/trips" className="btn btn-primary">Find Rides</Link>
              </div>
            ) : (
              <div className="trips-list">
                {trips.joinedTrips.map(trip => (
                  <div key={trip._id} className="my-trip-card">
                    <div className="trip-main">
                      <div className="trip-route">
                        <span className="route-from">{trip.source}</span>
                        <span className="route-arrow">→</span>
                        <span className="route-to">{trip.destination}</span>
                      </div>
                      <div className="trip-info">
                        <span>📅 {formatDate(trip.date)}</span>
                        <span>🕐 {trip.time}</span>
                        <span>👥 {trip.seatsBooked}/{trip.seatsAvailable}</span>
                        <span>💰 ₹{trip.costPerPerson}</span>
                      </div>
                    </div>
                    <div className="trip-actions">
                      <span className="badge badge-info">Joined</span>
                      <Link to={`/trips/${trip._id}`} className="btn btn-sm btn-secondary">
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTrips;
