import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css';

const Landing = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="hero-gradient"></div>
          <div className="hero-pattern"></div>
        </div>
        <div className="hero-content container">
          <div className="hero-badge animate-fadeIn">
            🎓 For College Students
          </div>
          <h1 className="hero-title animate-slideUp">
            Share Rides,<br />
            <span className="highlight">Split Costs</span>,<br />
            Save Money
          </h1>
          <p className="hero-description animate-slideUp">
            Connect with fellow students traveling the same route. 
            Save money on cabs and autos while making new friends.
          </p>
          <div className="hero-actions animate-slideUp">
            {isAuthenticated ? (
              <Link to="/trips" className="btn btn-primary btn-lg">
                Find a Ride
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Free
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Login
                </Link>
              </>
            )}
          </div>
          <div className="hero-stats animate-fadeIn">
            <div className="stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label">Students</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">1000+</span>
              <span className="stat-label">Trips Shared</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">50%</span>
              <span className="stat-label">Cost Saved</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-card card-1">
            <span className="route-icon">🏫</span>
            <span>College</span>
          </div>
          <div className="floating-card card-2">
            <span className="route-icon">🚂</span>
            <span>Railway Station</span>
          </div>
          <div className="floating-card card-3">
            <span className="route-icon">🚌</span>
            <span>Bus Stand</span>
          </div>
          <div className="floating-card card-4">
            <span className="route-icon">✈️</span>
            <span>Airport</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose UniRouteShare?</h2>
          <p className="section-subtitle">
            The smart way for students to travel together
          </p>
          <div className="features-grid stagger-children">
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Save Money</h3>
              <p>Split cab and auto fares with fellow students. Save up to 70% on travel costs.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Quick Matching</h3>
              <p>Find trips matching your route and time. Get notified instantly when rides are available.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Verified Users</h3>
              <p>Only college students with valid IDs can join. Travel with verified peers.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Easy Communication</h3>
              <p>Built-in chat for trip coordination. No need to share personal numbers.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h3>Predefined Routes</h3>
              <p>Simple routes between college and city hotspots. No complicated addresses.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌍</div>
              <h3>Eco-Friendly</h3>
              <p>Reduce carbon footprint by sharing rides. Every shared trip makes a difference.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Create or Find a Trip</h3>
              <p>Post your travel plans or browse available rides matching your route.</p>
            </div>
            <div className="step-connector"></div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Join & Connect</h3>
              <p>Join a trip that fits your schedule. Chat with the driver and passengers.</p>
            </div>
            <div className="step-connector"></div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Travel Together</h3>
              <p>Meet at the pickup point, share the ride, and split the cost fairly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="locations">
        <div className="container">
          <h2 className="section-title">Popular Routes</h2>
          <p className="section-subtitle">
            Connect between these key locations
          </p>
          <div className="locations-grid">
            <div className="location-card">
              <span className="location-icon">🏫</span>
              <h3>College Campus</h3>
              <p>Your starting point</p>
            </div>
            <div className="location-arrow">→</div>
            <div className="location-card">
              <span className="location-icon">🚂</span>
              <h3>Railway Station</h3>
              <p>For train travelers</p>
            </div>
            <div className="location-arrow">→</div>
            <div className="location-card">
              <span className="location-icon">🚌</span>
              <h3>Bus Stand</h3>
              <p>For bus connections</p>
            </div>
            <div className="location-arrow">→</div>
            <div className="location-card">
              <span className="location-icon">✈️</span>
              <h3>Airport</h3>
              <p>For flight travelers</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Sharing Rides?</h2>
            <p>Join thousands of students saving money on daily commutes</p>
            {!isAuthenticated && (
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Free Account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="brand-icon">🚗</span>
              <span className="brand-text">UniRouteShare</span>
            </div>
            <p className="footer-tagline">
              Making student travel affordable and convenient
            </p>
            <div className="footer-links">
              <span>© 2024 UniRouteShare. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
