import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { chatAPI, tripsAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import './Chat.css';

const Chat = () => {
  const { tripId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [trip, setTrip] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchTrip();
    fetchMessages();
    
    if (socket) {
      socket.emit('join_room', { tripId, userId: user?.id });
      
      socket.on('new_message', (data) => {
        if (data.tripId === tripId) {
          setMessages(prev => [...prev, data.message]);
          scrollToBottom();
        }
      });
    }

    return () => {
      if (socket) {
        socket.emit('leave_room', { tripId, userId: user?.id });
        socket.off('new_message');
      }
    };
  }, [tripId, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchTrip = async () => {
    try {
      const response = await tripsAPI.getById(tripId);
      setTrip(response.data.trip);
    } catch (error) {
      console.error('Error fetching trip:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await chatAPI.getMessages(tripId);
      // API returns { success: true, chat: { messages: [...] } }
      setMessages(response.data.chat?.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const response = await chatAPI.sendMessage(tripId, { content: newMessage });
      // Server returns full chat object, get the last message
      const updatedMessages = response.data.chat?.messages || [];
      const newMsg = updatedMessages[updatedMessages.length - 1];
      if (newMsg) {
        setMessages(prev => [...prev, newMsg]);
      }
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      console.error('Error sending message:', error);
      window.showToast('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isParticipant = trip?.passengers?.some(p => p._id === user?.id || p === user?.id);

  if (loading) {
    return (
      <div className="chat-page">
        <div className="container">
          <div className="skeleton" style={{ height: 500 }}></div>
        </div>
      </div>
    );
  }

  if (!isParticipant) {
    return (
      <div className="chat-page">
        <div className="container">
          <div className="not-participant">
            <h2>Access Denied</h2>
            <p>You must be a participant to view this chat.</p>
            <Link to={`/trips/${tripId}`} className="btn btn-primary">Back to Trip</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-page">
      <div className="container">
        <div className="chat-container">
          {/* Chat Header */}
          <div className="chat-header">
            <Link to={`/trips/${tripId}`} className="back-link">← Back</Link>
            <div className="trip-info">
              <span className="trip-route">
                {trip?.source} → {trip?.destination}
              </span>
              <span className="trip-date">
                {new Date(trip?.date).toLocaleDateString()} at {trip?.time}
              </span>
            </div>
          </div>

          {/* Participants */}
          <div className="chat-participants">
            <span className="participants-label">Participants:</span>
            <div className="participants-list">
              {trip?.passengers?.map((p, index) => (
                <div key={index} className="participant-badge">
                  <div className="participant-avatar">
                    {p.name?.charAt(0).toUpperCase()}
                  </div>
                  <span>{p.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="no-messages">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`message ${msg.sender?._id === user?.id || msg.sender === user?.id ? 'sent' : 'received'}`}
                >
                  <div className="message-content">
                    <div className="message-header">
                      <span className="sender-name">
                        {msg.sender?.name || 'Unknown'}
                      </span>
                      <span className="message-time">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                    <p className="message-text">{msg.content}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form className="chat-input" onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={sending}
            />
            <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
              {sending ? '...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;
