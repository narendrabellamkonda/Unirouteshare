import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tripsAPI } from '../services/api';
import './Trips.css';

const LOCATIONS = ['College', 'Railway Station', 'Bus Stand', 'Airport'];

const Trips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    source: '',
    destination: '',
    date: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchTrips();
  }, [filters, pagination.page]);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const response = await tripsAPI.getAll({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      setTrips(response.data.trips);
      setPagination(prev => ({
        ...prev,
        ...response.data.pagination
      }));
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      open: 'badge-success',
      full: 'badge-warning',
      completed: 'badge-info',
      cancelled: 'badge-danger'
    };
    return statusMap[status] || 'badge-info';
  };

  return (
    <div className="trips-page">
      <div className="container">
        <div className="page-header">
          <h1>Find Available Rides</h1>
          <p>Browse trips and join rides going your way</p>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">From</label>
              <select
                name="source"
                className="form-select"
                value={filters.source}
                onChange={handleFilterChange}
              >
                <option value="">All Locations</option>
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">To</label>
              <select
                name="destination"
                className="form-select"
                value={filters.destination}
                onChange={handleFilterChange}
              >
                <option value="">All Locations</option>
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">Date</label>
              <input
                type="date"
                name="date"
                className="form-input"
                value={filters.date}
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </div>

        {/* Trips List */}
        {loading ? (
          <div className="trips-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="trip-card skeleton-card">
                <div className="skeleton" style={{ height: 24, width: '60%', marginBottom: 16 }}></div>
                <div className="skeleton" style={{ height: 16, width: '40%', marginBottom: 12 }}></div>
                <div className="skeleton" style={{ height: 16, width: '50%' }}></div>
              </div>
            ))}
          </div>
        ) : trips.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🚗</div>
            <h3 className="empty-state-title">No trips found</h3>
            <p className="empty-state-text">Try adjusting your filters or create a new trip</p>
            <Link to="/trips/create" className="btn btn-primary">Create Trip</Link>
          </div>
        ) : (
          <div className="trips-grid">
            {trips.map(trip => (
              <Link key={trip._id} to={`/trips/${trip._id}`} className="trip-card">
                <div className="trip-card-header">
                  <div className="trip-route-large">
                    <span className="location-dot from"></span>
                    <span className="route-text">{trip.source}</span>
                  </div>
                  <div className="trip-arrow">→</div>
                  <div className="trip-route-large">
                    <span className="location-dot to"></span>
                    <span className="route-text">{trip.destination}</span>
                  </div>
                </div>
                <div className="trip-card-body">
                  <div className="trip-info-row">
                    <span className="info-icon">📅</span>
                    <span>{formatDate(trip.date)}</span>
                  </div>
                  <div className="trip-info-row">
                    <span className="info-icon">🕐</span>
                    <span>{trip.time}</span>
                  </div>
                  <div className="trip-info-row">
                    <span className="info-icon">👥</span>
                    <span>{trip.seatsBooked}/{trip.seatsAvailable} seats</span>
                  </div>
                  <div className="trip-info-row">
                    <span className="info-icon">💰</span>
                    <span>₹{trip.costPerPerson}/person</span>
                  </div>
                  <div className="trip-info-row">
                    <span className="info-icon">🚗</span>
                    <span>{trip.vehicleType}</span>
                  </div>
                </div>
                <div className="trip-card-footer">
                  <div className="creator-info">
                    <div className="creator-avatar">
                      {trip.creator?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="creator-name">{trip.creator?.name}</span>
                  </div>
                  <span className={`badge ${getStatusBadge(trip.status)}`}>
                    {trip.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
            >
              ←
            </button>
            {[...Array(pagination.pages)].map((_, i) => (
              <button
                key={i + 1}
                className={`pagination-btn ${pagination.page === i + 1 ? 'active' : ''}`}
                onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="pagination-btn"
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page === pagination.pages}
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Trips;
