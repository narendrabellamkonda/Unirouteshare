import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import './Admin.css';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTrips: 0,
    activeTrips: 0,
    totalSavings: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, tripsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getTrips()
      ]);
      setUsers(usersRes.data.users);
      setTrips(tripsRes.data.trips);
      
      // Calculate stats
      const activeTrips = tripsRes.data.trips.filter(t => t.status === 'open' || t.status === 'full').length;
      setStats({
        totalUsers: usersRes.data.users.length,
        totalTrips: tripsRes.data.trips.length,
        activeTrips,
        totalSavings: tripsRes.data.trips.length * 150
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(userId);
      setUsers(prev => prev.filter(u => u._id !== userId));
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
      window.showToast('User deleted successfully', 'success');
    } catch (error) {
      window.showToast('Failed to delete user', 'error');
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (!confirm('Are you sure you want to delete this trip?')) return;
    try {
      await adminAPI.deleteTrip(tripId);
      setTrips(prev => prev.filter(t => t._id !== tripId));
      setStats(prev => ({ ...prev, totalTrips: prev.totalTrips - 1 }));
      window.showToast('Trip deleted successfully', 'success');
    } catch (error) {
      window.showToast('Failed to delete trip', 'error');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="container">
          <div className="skeleton" style={{ height: 400 }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="container">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Manage users and monitor platform activity</p>
        </div>

        {/* Stats */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-icon">🚗</div>
            <div className="stat-value">{stats.totalTrips}</div>
            <div className="stat-label">Total Trips</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.activeTrips}</div>
            <div className="stat-label">Active Trips</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-value">₹{stats.totalSavings.toLocaleString()}</div>
            <div className="stat-label">Est. Savings</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
          <button 
            className={`tab ${activeTab === 'trips' ? 'active' : ''}`}
            onClick={() => setActiveTab('trips')}
          >
            Trips ({trips.length})
          </button>
        </div>

        {/* Users Table */}
        {activeTab === 'users' && (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>College ID</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.collegeId}</td>
                    <td>
                      <span className={`badge badge-${user.role === 'admin' ? 'warning' : 'info'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteUser(user._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Trips Table */}
        {activeTab === 'trips' && (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Date</th>
                  <th>Creator</th>
                  <th>Seats</th>
                  <th>Cost</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {trips.map(trip => (
                  <tr key={trip._id}>
                    <td>{trip.source} → {trip.destination}</td>
                    <td>{formatDate(trip.date)}</td>
                    <td>{trip.creator?.name || 'Unknown'}</td>
                    <td>{trip.seatsBooked}/{trip.seatsAvailable}</td>
                    <td>₹{trip.costPerPerson}</td>
                    <td>
                      <span className={`badge badge-${
                        trip.status === 'open' ? 'success' : 
                        trip.status === 'full' ? 'warning' : 
                        trip.status === 'cancelled' ? 'danger' : 'info'
                      }`}>
                        {trip.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/trips/${trip._id}`} className="btn btn-sm btn-secondary">
                          View
                        </Link>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteTrip(trip._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
