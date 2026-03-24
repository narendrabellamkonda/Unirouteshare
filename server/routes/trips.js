const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   POST /api/trips
// @desc    Create a new trip
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { source, destination, date, time, seatsAvailable, vehicleType, costPerPerson, notes } = req.body;

    // Validate source and destination are different
    if (source === destination) {
      return res.status(400).json({
        success: false,
        message: 'Source and destination must be different'
      });
    }

    const trip = await Trip.create({
      creator: req.user.id,
      source,
      destination,
      date,
      time,
      seatsAvailable,
      vehicleType: vehicleType || 'Any',
      costPerPerson,
      notes: notes || '',
      passengers: [req.user.id] // Creator is also a passenger
    });

    // Populate creator details
    await trip.populate('creator', 'name email collegeId collegeName');
    await trip.populate('passengers', 'name email collegeId collegeName');

    // Find users interested in similar routes (for notification)
    const interestedUsers = await User.find({
      _id: { $ne: req.user.id },
      role: 'student'
    }).select('_id name');

    // Create notifications for users
    const notifications = interestedUsers.map(user => ({
      recipient: user._id,
      sender: req.user.id,
      trip: trip._id,
      type: 'trip_created',
      message: `New trip from ${source} to ${destination} on ${new Date(date).toLocaleDateString()}`
    }));

    await Notification.insertMany(notifications);

    // Emit socket event for real-time notification
    const io = req.app.get('io');
    if (io) {
      interestedUsers.forEach(user => {
        io.to(`user_${user._id}`).emit('new_notification', {
          tripId: trip._id,
          message: `New trip from ${source} to ${destination}`
        });
      });
    }

    res.status(201).json({
      success: true,
      trip
    });
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating trip',
      error: error.message
    });
  }
});

// @route   GET /api/trips
// @desc    Get all trips with filters
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { source, destination, date, status, page = 1, limit = 10 } = req.query;

    // Build query
    let query = { status: 'open' };

    if (source) query.source = source;
    if (destination) query.destination = destination;
    if (status) query.status = status;

    // Filter by date if provided
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get trips with populated creator and passenger details
    const trips = await Trip.find(query)
      .populate('creator', 'name email collegeId collegeName phone')
      .populate('passengers', 'name email collegeId collegeName phone')
      .sort({ date: 1, time: 1 })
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

// @route   GET /api/trips/my
// @desc    Get current user's trips (created and joined)
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const { type = 'all' } = req.query;

    let createdTrips = [];
    let joinedTrips = [];

    if (type === 'all' || type === 'created') {
      createdTrips = await Trip.find({ creator: req.user.id })
        .populate('creator', 'name email collegeId collegeName')
        .populate('passengers', 'name email collegeId collegeName phone')
        .sort({ createdAt: -1 });
    }

    if (type === 'all' || type === 'joined') {
      joinedTrips = await Trip.find({ 
        passengers: req.user.id,
        creator: { $ne: req.user.id }
      })
        .populate('creator', 'name email collegeId collegeName')
        .populate('passengers', 'name email collegeId collegeName phone')
        .sort({ date: 1, time: 1 });
    }

    res.json({
      success: true,
      createdTrips,
      joinedTrips
    });
  } catch (error) {
    console.error('Get my trips error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your trips',
      error: error.message
    });
  }
});

// @route   GET /api/trips/:id
// @desc    Get trip by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('creator', 'name email collegeId collegeName phone')
      .populate('passengers', 'name email collegeId collegeName phone');

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error('Get trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trip',
      error: error.message
    });
  }
});

// @route   PUT /api/trips/:id/join
// @desc    Join a trip
// @access  Private
router.put('/:id/join', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('creator', 'name email')
      .populate('passengers', 'name email');

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check if trip is open
    if (trip.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Trip is not available for joining'
      });
    }

    // Check if user is already in the trip
    if (trip.passengers.some(p => p._id.toString() === req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already in this trip'
      });
    }

    // Check if seats are available
    if (trip.seatsBooked >= trip.seatsAvailable) {
      return res.status(400).json({
        success: false,
        message: 'No seats available'
      });
    }

    // Add user to trip
    trip.passengers.push(req.user.id);
    trip.seatsBooked += 1;

    // Update status if full
    if (trip.seatsBooked >= trip.seatsAvailable) {
      trip.status = 'full';
    }

    await trip.save();

    // Notify trip creator
    const notification = await Notification.create({
      recipient: trip.creator._id,
      sender: req.user.id,
      trip: trip._id,
      type: 'trip_joined',
      message: `${req.user.name} joined your trip from ${trip.source} to ${trip.destination}`
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${trip.creator._id}`).emit('new_notification', {
        tripId: trip._id,
        message: `${req.user.name} joined your trip`
      });
    }

    // Populate and return
    await trip.populate('creator', 'name email collegeId collegeName phone');
    await trip.populate('passengers', 'name email collegeId collegeName phone');

    res.json({
      success: true,
      trip,
      message: 'Successfully joined the trip'
    });
  } catch (error) {
    console.error('Join trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error joining trip',
      error: error.message
    });
  }
});

// @route   PUT /api/trips/:id/leave
// @desc    Leave a trip
// @access  Private
router.put('/:id/leave', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('creator', 'name email');

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check if user is in the trip
    const passengerIndex = trip.passengers.findIndex(p => p.toString() === req.user.id);
    
    if (passengerIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'You are not in this trip'
      });
    }

    // Creator cannot leave their own trip (they should cancel instead)
    if (trip.creator.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Trip creator cannot leave. Please cancel the trip instead.'
      });
    }

    // Remove user from trip
    trip.passengers.splice(passengerIndex, 1);
    trip.seatsBooked -= 1;

    // Update status if was full
    if (trip.status === 'full' && trip.seatsBooked < trip.seatsAvailable) {
      trip.status = 'open';
    }

    await trip.save();

    // Notify trip creator
    await Notification.create({
      recipient: trip.creator,
      sender: req.user.id,
      trip: trip._id,
      type: 'trip_left',
      message: `${req.user.name} left your trip from ${trip.source} to ${trip.destination}`
    });

    // Populate and return
    await trip.populate('creator', 'name email collegeId collegeName phone');
    await trip.populate('passengers', 'name email collegeId collegeName phone');

    res.json({
      success: true,
      trip,
      message: 'Successfully left the trip'
    });
  } catch (error) {
    console.error('Leave trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error leaving trip',
      error: error.message
    });
  }
});

// @route   PUT /api/trips/:id
// @desc    Update trip
// @access  Private (creator only)
router.put('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Only creator can update
    if (trip.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this trip'
      });
    }

    const { source, destination, date, time, seatsAvailable, vehicleType, costPerPerson, notes } = req.body;

    // Update fields
    if (source) trip.source = source;
    if (destination) trip.destination = destination;
    if (date) trip.date = date;
    if (time) trip.time = time;
    if (seatsAvailable) {
      // Ensure seats available is not less than already booked
      if (seatsAvailable < trip.seatsBooked) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce seats below already booked ${trip.seatsBooked}`
        });
      }
      trip.seatsAvailable = seatsAvailable;
      // Update status if seats available changed
      if (trip.seatsBooked >= trip.seatsAvailable) {
        trip.status = 'full';
      } else {
        trip.status = 'open';
      }
    }
    if (vehicleType) trip.vehicleType = vehicleType;
    if (costPerPerson !== undefined) trip.costPerPerson = costPerPerson;
    if (notes !== undefined) trip.notes = notes;

    await trip.save();

    // Populate and return
    await trip.populate('creator', 'name email collegeId collegeName phone');
    await trip.populate('passengers', 'name email collegeId collegeName phone');

    res.json({
      success: true,
      trip,
      message: 'Trip updated successfully'
    });
  } catch (error) {
    console.error('Update trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating trip',
      error: error.message
    });
  }
});

// @route   DELETE /api/trips/:id
// @desc    Cancel/delete trip
// @access  Private (creator only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Only creator can delete
    if (trip.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this trip'
      });
    }

    // Notify all passengers
    const notifications = trip.passengers
      .filter(p => p.toString() !== req.user.id)
      .map(passenger => ({
        recipient: passenger,
        sender: req.user.id,
        trip: trip._id,
        type: 'trip_cancelled',
        message: `Trip from ${trip.source} to ${trip.destination} has been cancelled`
      }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    // Delete trip
    await Trip.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Trip cancelled successfully'
    });
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling trip',
      error: error.message
    });
  }
});

module.exports = router;
