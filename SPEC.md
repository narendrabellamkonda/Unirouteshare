# UniRouteShare - College Ride Sharing Platform

## Project Overview
- **Project Name**: UniRouteShare
- **Type**: Full-stack MERN Web Application
- **Core Functionality**: Ride-sharing and cost-splitting platform for college students to coordinate travel between college and city locations
- **Target Users**: College students, College Administrators

---

## Tech Stack
- **Frontend**: React.js with Vite, React Router, Context API
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io for notifications and chat
- **Styling**: Custom CSS with CSS Variables

---

## UI/UX Specification

### Color Palette
- **Primary**: `#1a1a2e` (Deep Navy)
- **Secondary**: `#16213e` (Dark Blue)
- **Accent**: `#e94560` (Coral Red)
- **Success**: `#4ecca3` (Mint Green)
- **Warning**: `#ffc93c` (Golden Yellow)
- **Background**: `#0f0f1a` (Near Black)
- **Surface**: `#1f1f2e` (Card Background)
- **Text Primary**: `#ffffff`
- **Text Secondary**: `#a0a0b0`
- **Border**: `#2a2a3e`

### Typography
- **Primary Font**: 'Outfit', sans-serif (Google Fonts)
- **Headings**: 700 weight
- **Body**: 400 weight
- **Font Sizes**:
  - H1: 2.5rem
  - H2: 2rem
  - H3: 1.5rem
  - Body: 1rem
  - Small: 0.875rem

### Layout Structure
- **Header**: Fixed top navigation with logo, nav links, user menu
- **Main Content**: Centered container with max-width 1200px
- **Footer**: Simple footer with links
- **Responsive Breakpoints**:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

### Visual Effects
- Card hover: translateY(-4px) with shadow increase
- Buttons: Scale 1.02 on hover with glow effect
- Page transitions: Fade in with slight slide
- Loading states: Pulsing skeleton screens

---

## Database Schema

### User Model
```
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  collegeId: String (required, unique),
  collegeName: String,
  phone: String,
  role: String (enum: 'student', 'admin'),
  createdAt: Date,
  updatedAt: Date
}
```

### Trip Model
```
{
  creator: ObjectId (ref: User),
  source: String (enum: ['College', 'Railway Station', 'Bus Stand', 'Airport']),
  destination: String (enum: ['College', 'Railway Station', 'Bus Stand', 'Airport']),
  date: Date (required),
  time: String (required),
  seatsAvailable: Number (required, min: 1, max: 8),
  seatsBooked: Number (default: 0),
  vehicleType: String (enum: ['Cab', 'Auto', 'Any']),
  costPerPerson: Number (required),
  status: String (enum: ['open', 'full', 'completed', 'cancelled']),
  notes: String,
  passengers: [ObjectId] (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

### Notification Model
```
{
  recipient: ObjectId (ref: User),
  sender: ObjectId (ref: User),
  trip: ObjectId (ref: Trip),
  type: String (enum: ['trip_created', 'trip_joined', 'trip_cancelled', 'trip_completed']),
  message: String,
  read: Boolean (default: false),
  createdAt: Date
}
```

### Chat Model
```
{
  trip: ObjectId (ref: Trip),
  participants: [ObjectId] (ref: User),
  messages: [{
    sender: ObjectId (ref: User),
    content: String,
    createdAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Trips
- `POST /api/trips` - Create new trip
- `GET /api/trips` - Get all trips (with filters)
- `GET /api/trips/:id` - Get trip details
- `PUT /api/trips/:id/join` - Join a trip
- `PUT /api/trips/:id/leave` - Leave a trip
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Cancel trip

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

### Chat
- `GET /api/chat/:tripId` - Get chat for trip
- `POST /api/chat/:tripId` - Send message

### Admin
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/trips` - Get all trips
- `DELETE /api/admin/trips/:id` - Delete trip

---

## Page Structure

### 1. Landing Page (`/`)
- Hero section with app description
- Feature highlights
- Call to action buttons (Login/Register)
- Statistics counter

### 2. Authentication Pages
- Login Page (`/login`)
- Register Page (`/register`)
- Form validation with error messages

### 3. Dashboard (`/dashboard`)
- Welcome message with user name
- Quick stats (my trips, joined trips)
- Recent trips list
- Quick action buttons

### 4. Trips Page (`/trips`)
- Search/filter section
- Trip cards grid
- Filter by source, destination, date
- Pagination

### 5. Create Trip Page (`/trips/create`)
- Form with all trip details
- Location dropdowns
- Date and time pickers
- Seat and cost inputs

### 6. Trip Details Page (`/trips/:id`)
- Full trip information
- Participant list
- Join/Leave button
- Chat section
- Share options

### 7. My Trips Page (`/my-trips`)
- Created trips tab
- Joined trips tab
- Trip management options

### 8. Notifications Page (`/notifications`)
- Notification list
- Mark as read functionality
- Filter by read/unread

### 9. Chat Page (`/chat/:tripId`)
- Message history
- Send message input
- Participant info

### 10. Admin Dashboard (`/admin`)
- User management
- Trip monitoring
- Statistics overview

---

## Components

### Common Components
- Navbar
- Sidebar
- Footer
- Button
- Input
- Select
- Card
- Modal
- Loader
- Toast/Alert
- Avatar
- Badge

### Feature Components
- TripCard
- TripFilters
- ParticipantList
- NotificationItem
- ChatMessage
- ChatInput
- UserCard
- StatCard

---

## Acceptance Criteria

### Authentication
- [ ] Users can register with college email/ID
- [ ] Users can login with email and password
- [ ] JWT tokens are properly managed
- [ ] Protected routes redirect to login

### Trip Management
- [ ] Users can create trips with all required fields
- [ ] Users can view all available trips
- [ ] Users can filter trips by location and date
- [ ] Users can join available trips
- [ ] Users can leave joined trips
- [ ] Trip creators can update/cancel trips
- [ ] Seat availability updates in real-time

### Notifications
- [ ] Users receive notifications for relevant trips
- [ ] Notifications appear for trip creation, join, leave
- [ ] Users can mark notifications as read

### Chat
- [ ] Users can send messages in trip chat
- [ ] Messages appear in real-time
- [ ] Chat history is preserved

### Admin
- [ ] Admins can view all users
- [ ] Admins can delete users
- [ ] Admins can view and manage trips

### UI/UX
- [ ] Responsive design works on all devices
- [ ] Loading states are shown
- [ ] Error messages are displayed
- [ ] Success actions show feedback
- [ ] Smooth animations and transitions

---

## Project Structure

```
unirouteshare1/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
├── SPEC.md
└── README.md
