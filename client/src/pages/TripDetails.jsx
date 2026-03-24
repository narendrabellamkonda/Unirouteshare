import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tripsAPI } from '../services/api';
import './TripDetails.css';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchTrip();
  }, [id]);

  const fetchTrip = async () => {
    try {
      const response = await tripsAPI.getById(id);
      setTrip(response.data.trip);
    } catch (error) {
      window.showToast('Trip not found', 'error');
      navigate('/trips');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    setActionLoading(true);
    try {
      await tripsAPI.join(id);
      window.showToast('Successfully joined the trip!', 'success');
      fetchTrip();
    } catch (error) {
      window.showToast(error.response?.data?.message || 'Failed to join trip', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    setActionLoading(true);
    try {
      await tripsAPI.leave(id);
      window.showToast('Successfully left the trip', 'success');
      fetchTrip();
    } catch (error) {
      window.showToast(error.response?.data?.message || 'Failed to leave trip', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this trip?')) return;
    setActionLoading(true);
    try {
      await tripsAPI.delete(id);
      window.showToast('Trip cancelled successfully', 'success');
      navigate('/my-trips');
    } catch (error) {
      window.showToast(error.response?.data?.message || 'Failed to cancel trip', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isCreator = trip?.creator?._id === user?.id || trip?.creator === user?.id;
  const isPassenger = trip?.passengers?.some(p => p._id === user?.id || p === user?.id);
  const canJoin = !isCreator && !isPassenger && trip?.status === 'open' && trip?.availableSeats > 0;

  if (loading) {
    return (
      <div className="trip-details-page">
        <div className="container">
          <div className="skeleton" style={{ height: 400 }}></div>
        </div>
      </div>
    );
  }

  if (!trip) return null;

  return (
    <div className="trip-details-page">
      <div className="container">
        <div className="trip-details-card">
          {/* Header */}
          <div className="trip-details-header">
            <div className="route-info">
              <div className="route-point">
                <span className="location-icon">📍</span>
                <span className="location-name">{trip.source}</span>
              </div>
              <div className="route-line">
                <div className="line"></div>
                <span className="arrow">→</span>
              </div>
              <div className="route-point">
                <span className="location-icon">🎯</span>
                <span className="location-name">{trip.destination}</span>
              </div>
            </div>
            <span className={`badge badge-${trip.status === 'open' ? 'success' : trip.status === 'full' ? 'warning' : 'danger'}`}>
              {trip.status}
            </span>
          </div>

          {/* Details */}
          <div className="trip-details-body">
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-icon">📅</span>
                <div className="detail-content">
                  <span className="detail-label">Date</span>
                  <span className="detail-value">{formatDate(trip.date)}</span>
                </div>
              </div>
              <div className="detail-item">
                <span className="detail-icon">🕐</span>
                <div className="detail-content">
                  <span className="detail-label">Time</span>
                  <span className="detail-value">{trip.time}</span>
                </div>
              </div>
              <div className="detail-item">
                <span className="detail-icon">👥</span>
                <div className="detail-content">
                  <span className="detail-label">Seats</span>
                  <span className="detail-value">{trip.seatsBooked}/{trip.seatsAvailable} available</span>
                </div>
              </div>
              <div className="detail-item">
                <span className="detail-icon">💰</span>
                <div className="detail-content">
                  <span className="detail-label">Cost per Person</span>
                  <span className="detail-value">₹{trip.costPerPerson}</span>
                </div>
              </div>
              <div className="detail-item">
                <span className="detail-icon">🚗</span>
                <div className="detail-content">
                  <span className="detail-label">Vehicle</span>
                  <span className="detail-value">{trip.vehicleType}</span>
                </div>
              </div>
            </div>

            {trip.notes && (
              <div className="trip-notes">
                <h4>Notes</h4>
                <p>{trip.notes}</p>
              </div>
            )}

            {/* Creator */}
            <div className="creator-section">
              <h4>Trip Creator</h4>
              <div className="creator-card">
                <div className="creator-avatar-large">
                  {trip.creator?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="creator-info">
                  <span className="creator-name">{trip.creator?.name}</span>
                  <span className="creator-college">{trip.creator?.collegeName}</span>
                  <span className="creator-id">ID: {trip.creator?.collegeId}</span>
                </div>
              </div>
            </div>

            {/* Passengers */}
            <div className="passengers-section">
              <h4>Passengers ({trip.passengers?.length || 0})</h4>
              <div className="passengers-list">
                {trip.passengers?.map((passenger, index) => (
                  <div key={index} className="passenger-item">
                    <div className="passenger-avatar">
                      {passenger.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="passenger-info">
                      <span className="passenger-name">{passenger.name}</span>
                      <span className="passenger-college">{passenger.collegeName}</span>
                    </div>
                    {passenger._id === trip.creator?._id || passenger === trip.creator && (
                      <span className="badge badge-info">Creator</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="trip-details-actions">
            {canJoin && (
              <button className="btn btn-success btn-lg" onClick={handleJoin} disabled={actionLoading}>
                {actionLoading ? 'Joining...' : 'Join Trip'}
              </button>
            )}
            {isPassenger && !isCreator && (
              <button className="btn btn-danger" onClick={handleLeave} disabled={actionLoading}>
                {actionLoading ? 'Leaving...' : 'Leave Trip'}
              </button>
            )}
            {isCreator && (
              <button className="btn btn-danger" onClick={handleCancel} disabled={actionLoading}>
                {actionLoading ? 'Cancelling...' : 'Cancel Trip'}
              </button>
            )}
            {isPassenger && (
              <Link to={`/chat/${trip._id}`} className="btn btn-secondary">
                💬 Chat
              </Link>
            )}
            <Link to="/trips" className="btn btn-outline">
              Back to Trips
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetails;
