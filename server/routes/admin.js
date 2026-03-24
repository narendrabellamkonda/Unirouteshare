const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Trip = require('../models/Trip');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');

// Apply protect and adminOnly middleware to all routes
router.use(protect, adminOnly);

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Admin
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    let query = {};
    
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { collegeId: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Admin
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete all trips created by this user
    await Trip.deleteMany({ creator: req.params.id });
    
    // Remove user from all trips they were passengers in
    await Trip.updateMany(
      { passengers: req.params.id },
      { 
        $pull: { passengers: req.params.id },
        $inc: { seatsBooked: -1 }
      }
    );

    // Delete all notifications
    await Notification.deleteMany({
      $or: [{ recipient: req.params.id }, { sender: req.params.id }]
    });

    // Delete user
    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
});

// @route   GET /api/admin/trips
// @desc    Get all trips
// @access  Admin
router.get('/trips', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, source, destination } = req.query;

    let query = {};

    if (status) query.status = status;
    if (source) query.source = source;
    if (destination) query.destination = destination;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const trips = await Trip.find(query)
      .populate('creator', 'name email collegeId collegeName')
      .populate('passengers', 'name email collegeId collegeName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Trip.countDocuments(query);

    res.json({
      success: true,
      trips,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get trips error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trips',
      error: error.message
    });
  }
});

// @route   DELETE /api/admin/trips/:id
// @desc    Delete a trip
// @access  Admin
router.delete('/trips/:id', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Notify all passengers
    const notifications = trip.passengers.map(passenger => ({
      recipient: passenger,
      sender: trip.creator,
      trip: trip._id,
      type: 'trip_cancelled',
      message: `Trip from ${trip.source} to ${trip.destination} has been cancelled by admin`
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    // Delete trip
    await Trip.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Trip deleted successfully'
    });
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting trip',
      error: error.message
    });
  }
});

// @route   GET /api/admin/stats
// @desc    Get admin statistics
// @access  Admin
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalTrips = await Trip.countDocuments();
    const activeTrips = await Trip.countDocuments({ status: { $in: ['open', 'full'] } });
    const completedTrips = await Trip.countDocuments({ status: 'completed' });

    // Get recent activity
    const recentTrips = await Trip.find()
      .populate('creator', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('name email collegeId createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalTrips,
        activeTrips,
        completedTrips,
        recentTrips,
        recentUsers
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stats',
      error: error.message
    });
  }
});

module.exports = router;
