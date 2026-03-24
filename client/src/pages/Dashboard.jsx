import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tripsAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState({ createdTrips: [], joinedTrips: [] });
  const [loading, setLoading] = useState(true);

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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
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
      <div className="dashboard loading">
        <div className="skeleton" style={{ height: 100, marginBottom: 20 }}></div>
        <div className="skeleton" style={{ height: 200 }}></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        {/* Welcome Section */}
        <section className="welcome-section animate-slideUp">
          <div className="welcome-content">
            <h1>{getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
            <p>Ready to share some rides today?</p>
          </div>
          <div className="welcome-actions">
            <Link to="/trips/create" className="btn btn-primary">
              Create Trip
            </Link>
            <Link to="/trips" className="btn btn-secondary">
              Find Rides
            </Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className="stats-section">
          <div className="stat-card animate-slideUp" style={{ animationDelay: '0.1s' }}>
            <div className="stat-icon">🚗</div>
            <div className="stat-value">{trips.createdTrips.length}</div>
            <div className="stat-label">Trips Created</div>
          </div>
          <div className="stat-card animate-slideUp" style={{ animationDelay: '0.2s' }}>
            <div className="stat-icon">👥</div>
            <div className="stat-value">{trips.joinedTrips.length}</div>
            <div className="stat-label">Trips Joined</div>
          </div>
          <div className="stat-card animate-slideUp" style={{ animationDelay: '0.3s' }}>
            <div className="stat-icon">💰</div>
            <div className="stat-value">
              ₹{((trips.createdTrips.length + trips.joinedTrips.length) * 150).toLocaleString()}
            </div>
            <div className="stat-label">Estimated Savings</div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions animate-slideUp" style={{ animationDelay: '0.4s' }}>
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/trips/create" className="action-card">
              <span className="action-icon">➕</span>
              <span className="action-text">Create New Trip</span>
            </Link>
            <Link to="/trips" className="action-card">
              <span className="action-icon">🔍</span>
              <span className="action-text">Find Available Rides</span>
            </Link>
            <Link to="/my-trips" className="action-card">
              <span className="action-icon">📋</span>
              <span className="action-text">My Trips</span>
            </Link>
            <Link to="/notifications" className="action-card">
              <span className="action-icon">🔔</span>
              <span className="action-text">Notifications</span>
            </Link>
          </div>
        </section>

        {/* Recent Trips */}
        <section className="recent-trips animate-slideUp" style={{ animationDelay: '0.5s' }}>
          <div className="section-header">
            <h2>Your Recent Trips</h2>
            <Link to="/my-trips" className="view-all">View All →</Link>
          </div>
          
          {trips.createdTrips.length === 0 && trips.joinedTrips.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🚗</div>
              <h3 className="empty-state-title">No trips yet</h3>
              <p className="empty-state-text">Create your first trip or join an existing one to start saving!</p>
              <Link to="/trips" className="btn btn-primary">Find Rides</Link>
            </div>
          ) : (
            <div className="trips-grid">
              {trips.createdTrips.slice(0, 3).map(trip => (
                <div key={trip._id} className="trip-card-mini">
                  <div className="trip-route">
                    <span className="route-from">{trip.source}</span>
                    <span className="route-arrow">→</span>
                    <span className="route-to">{trip.destination}</span>
                  </div>
                  <div className="trip-details">
                    <span className="trip-date">{formatDate(trip.date)}</span>
                    <span className="trip-time">{trip.time}</span>
                  </div>
                  <div className="trip-meta">
                    <span className="badge badge-success">{trip.status}</span>
                    <span className="seats">{trip.seatsBooked}/{trip.seatsAvailable} seats</span>
                  </div>
                  <Link to={`/trips/${trip._id}`} className="trip-link">View Details →</Link>
                </div>
              ))}
              {trips.joinedTrips.slice(0, 3).map(trip => (
                <div key={trip._id} className="trip-card-mini">
                  <div className="trip-route">
                    <span className="route-from">{trip.source}</span>
                    <span className="route-arrow">→</span>
                    <span className="route-to">{trip.destination}</span>
                  </div>
                  <div className="trip-details">
                    <span className="trip-date">{formatDate(trip.date)}</span>
                    <span className="trip-time">{trip.time}</span>
                  </div>
                  <div className="trip-meta">
                    <span className="badge badge-info">Joined</span>
                    <span className="seats">{trip.seatsBooked}/{trip.seatsAvailable} seats</span>
                  </div>
                  <Link to={`/trips/${trip._id}`} className="trip-link">View Details →</Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
