const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const Trip = require('../models/Trip');
const { protect } = require('../middleware/auth');

// @route   GET /api/chat/:tripId
// @desc    Get chat for a trip
// @access  Private (participants only)
router.get('/:tripId', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check if user is a participant
    const isParticipant = trip.passengers.some(
      p => p.toString() === req.user.id
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this trip'
      });
    }

    // Find or create chat
    let chat = await Chat.findOne({ trip: req.params.tripId })
      .populate('participants', 'name email collegeId collegeName')
      .populate('messages.sender', 'name email');

    if (!chat) {
      // Create new chat if doesn't exist
      chat = await Chat.create({
        trip: req.params.tripId,
        participants: trip.passengers,
        messages: []
      });
      
      chat = await Chat.findById(chat._id)
        .populate('participants', 'name email collegeId collegeName')
        .populate('messages.sender', 'name email');
    }

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chat',
      error: error.message
    });
  }
});

// @route   POST /api/chat/:tripId
// @desc    Send a message in trip chat
// @access  Private (participants only)
router.post('/:tripId', protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check if user is a participant
    const isParticipant = trip.passengers.some(
      p => p.toString() === req.user.id
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this trip'
      });
    }

    // Find or create chat
    let chat = await Chat.findOne({ trip: req.params.tripId });

    if (!chat) {
      chat = await Chat.create({
        trip: req.params.tripId,
        participants: trip.passengers,
        messages: []
      });
    }

    // Add message
    chat.messages.push({
      sender: req.user.id,
      content: content.trim()
    });

    await chat.save();

    // Populate and return
    chat = await Chat.findById(chat._id)
      .populate('participants', 'name email collegeId collegeName')
      .populate('messages.sender', 'name email');

    // Emit socket event for real-time messaging
    const io = req.app.get('io');
    if (io) {
      trip.passengers.forEach(participantId => {
        if (participantId.toString() !== req.user.id) {
          io.to(`user_${participantId}`).emit('new_message', {
            tripId: req.params.tripId,
            message: {
              sender: {
                _id: req.user.id,
                name: req.user.name
              },
              content: content.trim(),
              createdAt: new Date()
            }
          });
        }
      });
    }

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending message',
      error: error.message
    });
  }
});

module.exports = router;
