import Link from "next/link";

const destinations = [
  {
    name: "Calangute Beach",
    location: "North Goa",
    category: "BEACH ESCAPE",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=85",
    description: "Golden sands, beautiful sunsets and unforgettable moments.",
  },
  {
    name: "Fort Aguada",
    location: "Candolim, Goa",
    category: "HISTORICAL",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900&q=85",
    description: "Discover history with breathtaking coastal views.",
  },
  {
    name: "Vagator Beach",
    location: "North Goa",
    category: "SCENIC ESCAPE",
    image:
      "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=900&q=85",
    description: "A peaceful coastal retreat surrounded by natural beauty.",
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <nav className="home-navbar">
        <Link href="/" className="brand-logo">
          wanderly<span>.</span>
        </Link>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <a href="#destinations">Destinations</a>
          <Link href="/itinerary">My Itinerary</Link>
          <a href="#about">About</a>
        </div>

        <Link href="/itinerary" className="nav-cta">
          Plan Your Trip <span>↗</span>
        </Link>
      </nav>

      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-eyebrow">
            ✦ YOUR NEXT ADVENTURE STARTS HERE
          </span>

          <h1>
            Find your
            <br />
            <em>own paradise.</em>
          </h1>

          <p>
            Discover beautiful destinations, explore hidden gems
            and create journeys worth remembering.
          </p>

          <div className="hero-actions">
            <Link href="/itinerary" className="hero-primary">
              Explore Goa <span>→</span>
            </Link>

            <a href="#destinations" className="hero-secondary">
              Discover destinations
            </a>
          </div>

          <div className="hero-note">
            <span>✦</span> Curated journeys. Meaningful experiences.
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-image-overlay" />

          <div className="hero-image-caption">
            <span>FEATURED DESTINATION</span>
            <h2>Goa, India</h2>
            <p>Where every moment feels like a getaway.</p>
          </div>

          <div className="hero-floating-card">
            <span className="floating-icon">☀</span>
            <div>
              <strong>3 Days</strong>
              <small>Perfect little escape</small>
            </div>
          </div>
        </div>
      </section>

      <section className="intro-strip" id="about">
        <div>
          <span className="section-eyebrow">TRAVEL, YOUR WAY</span>
          <h2>More than a destination. It's a feeling.</h2>
        </div>

        <p>
          From relaxing beaches to historic landmarks, discover
          places that make every journey special.
        </p>
      </section>

      <section className="destinations-section" id="destinations">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">A LITTLE INSPIRATION</span>
            <h2>Places worth discovering<span>.</span></h2>
            <p>Explore some of our favourite Goa destinations.</p>
          </div>

          <Link href="/itinerary" className="view-all">
            Explore itinerary <span>→</span>
          </Link>
        </div>

        <div className="destination-grid">
          {destinations.map((destination, index) => (
            <Link
              href="/itinerary"
              className="destination-card"
              key={destination.name}
            >
              <div className="destination-image">
                <img src={destination.image} alt={destination.name} />
                <span className="destination-number">
                  0{index + 1}
                </span>
              </div>

              <div className="destination-info">
                <span className="destination-category">
                  {destination.category}
                </span>
                <h3>{destination.name}</h3>
                <p className="destination-location">
                  {destination.location}
                </p>
                <p className="destination-description">
                  {destination.description}
                </p>
                <span className="destination-link">
                  Explore place <span>↗</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="journey-banner">
        <div>
          <span className="section-eyebrow">YOUR JOURNEY AWAITS</span>
          <h2>Let's make your next trip unforgettable.</h2>
          <p>
            Explore our three-day Goa itinerary and find your
            next favourite destination.
          </p>
        </div>

        <Link href="/itinerary" className="banner-button">
          Start exploring <span>→</span>
        </Link>
      </section>

      <footer className="home-footer">
        <Link href="/" className="brand-logo">
          wanderly<span>.</span>
        </Link>

        <p>Discover. Explore. Experience.</p>

        <span>© 2026 Wanderly. Made for curious travellers.</span>
      </footer>
    </main>
  );
}