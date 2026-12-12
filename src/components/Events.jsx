
import { useEffect, useState } from "react";
import "./Events.css";
import { Link } from "react-router-dom";

import {
  FaMusic,
  FaMugHot,
  FaUsers,
  FaArrowRight,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTicketAlt,
  FaCoffee,
  FaGlassCheers,
  FaStar,
} from "react-icons/fa";

// API CONFIG
const API_BASE = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}`.replace(/\/$/, "");

// EVENT CATEGORIES
const categories = [
  { icon: <FaMusic />, name: "Live Music", count: "Every Saturday" },
  { icon: <FaMugHot />, name: "Coffee Workshops", count: "Learn & Explore" },
  { icon: <FaUsers />, name: "Community Meetups", count: "Meet & Connect" },
  { icon: <FaGlassCheers />, name: "Special Events", count: "Celebrate Together" },
];

// PAST EVENTS
const pastEvents = [
  {
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=700&q=85",
    title: "Acoustic Music Evening",
  },
  {
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&q=85",
    title: "Coffee Tasting Session",
  },
  {
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700&q=85",
    title: "Community Gathering",
  },
];

// FAQS
const faqs = [
  {
    question: "How can I book an event?",
    answer:
      "Choose your favourite event, check seat availability and click Book Seats to continue with your reservation.",
  },
  {
    question: "Do I need to book in advance?",
    answer:
      "Advance booking is recommended, especially for workshops and special events with limited seats.",
  },
  {
    question: "Can I host my own event at the cafe?",
    answer:
      "Yes! You can contact our team to discuss hosting birthdays, private gatherings and other special occasions.",
  },
  {
    question: "Are all events paid?",
    answer:
      "No. Some events are free to attend, while selected workshops and special experiences may have an entry fee.",
  },
];

// CATEGORY ICON
const getEventIcon = (category = "") => {
  const value = category.toLowerCase();

  if (value.includes("music")) return <FaMusic />;

  if (
    value.includes("coffee") ||
    value.includes("workshop")
  ) {
    return <FaMugHot />;
  }

  if (value.includes("community")) return <FaUsers />;

  return <FaGlassCheers />;
};

// DATE FORMAT
const formatEventDate = (date) => {
  if (!date) return "Date to be announced";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date to be announced";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// PRICE FORMAT
const formatPrice = (price) => {
  return Number(price) === 0
    ? "Free Entry"
    : `₹${price} / Person`;
};

// EVENTS COMPONENT
function Events() {
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState("");

  // FETCH PUBLISHED EVENTS
  useEffect(() => {
    const controller = new AbortController();

    const fetchPublicEvents = async () => {
      try {
        setLoadingEvents(true);
        setEventsError("");

        const response = await fetch(
          `${API_BASE}/public-events`,
          {
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load events."
          );
        }

        const eventList = Array.isArray(data)
          ? data
          : data.events || data.data || [];

        const publishedEvents = eventList.filter(
          (event) => event.status === "published"
        );

        setEvents(publishedEvents);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Public Events Error:", error);

        setEventsError(
          "Unable to load events. Please try again later."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingEvents(false);
        }
      }
    };

    fetchPublicEvents();

    return () => controller.abort();
  }, []);

  return (
    <section className="cafe-events" id="events">
      <div className="events-container">

        {/* EVENTS HERO */}
        <div className="events-hero">
          <div className="events-hero-content">
            <span className="events-eyebrow">
              <FaStar /> MORE THAN JUST A CAFE
            </span>

            <h2>
              Moments Worth
              <br />
              <em>Coming Together For.</em>
            </h2>

            <p>
              Great coffee, good music and wonderful people.
              Discover experiences, meet new faces and create
              beautiful memories at our cafe.
            </p>

            <div className="events-hero-actions">
              <Link
                to="/events/upcoming"
                className="events-primary-btn"
              >
                EXPLORE EVENTS <FaArrowRight />
              </Link>

              <Link
                to="/events/host"
                className="events-secondary-btn"
              >
                HOST AN EVENT
              </Link>
            </div>
          </div>

          <div className="events-hero-image">
            <img
              src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=1000&q=85"
              alt="Friends enjoying an event at a cafe"
            />

            <div className="events-image-note">
              <FaMugHot />

              <div>
                <strong>Good Coffee. Good Company.</strong>
                <span>Make every moment special</span>
              </div>
            </div>
          </div>
        </div>

        {/* EVENT CATEGORIES */}
        <div className="events-categories">
          <div className="events-section-heading">
            <span>EXPLORE EXPERIENCES</span>

            <h2>
              Something for <em>Everyone.</em>
            </h2>
          </div>

          <div className="events-category-grid">
            {categories.map((category) => (
              <Link
                to="/events/upcoming"
                className="events-category-card"
                key={category.name}
              >
                <div className="events-category-icon">
                  {category.icon}
                </div>

                <h3>{category.name}</h3>
                <p>{category.count}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* UPCOMING EVENTS - DYNAMIC FROM DATABASE */}
        <div
          className="upcoming-events"
          id="upcoming-events"
        >
          <div className="events-section-heading">
            <span>MARK YOUR CALENDAR</span>

            <h2>
              Upcoming <em>Events.</em>
            </h2>

            <p>
              Find your next favourite experience and join us
              for something special.
            </p>
          </div>

          {/* LOADING */}
          {loadingEvents && (
            <div className="events-empty">
              <FaMugHot />

              <h3>Loading Events...</h3>

              <p>
                Please wait while we find upcoming experiences.
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loadingEvents && eventsError && (
            <div className="events-empty">
              <FaCoffee />

              <h3>Events Temporarily Unavailable</h3>

              <p>{eventsError}</p>

              <button
                className="events-primary-btn"
                onClick={() => window.location.reload()}
              >
                TRY AGAIN <FaArrowRight />
              </button>
            </div>
          )}

          {/* NO EVENTS */}
          {!loadingEvents &&
            !eventsError &&
            events.length === 0 && (
              <div className="events-empty">
                <FaCalendarAlt />

                <h3>No Upcoming Events</h3>

                <p>
                  New experiences are coming soon.
                  Stay connected with us!
                </p>
              </div>
            )}

          {/* EVENT CARDS */}
          {!loadingEvents &&
            !eventsError &&
            events.length > 0 && (
              <div className="events-grid">
                {events.map((event) => {
                  const availableSeats = Math.max(
                    0,
                    Number(event.capacity || 0) -
                      Number(event.bookedSeats || 0)
                  );

                  const canBook =
                    event.bookingOpen === true &&
                    availableSeats > 0;

                  return (
                    <article
                      className="event-card"
                      key={event._id}
                    >
                      {/* EVENT IMAGE */}
                      <div className="event-image">
                        {event.image ? (
                          <img
                            src={event.image}
                            alt={event.title}
                            loading="lazy"
                          />
                        ) : (
                          <div className="event-image-placeholder">
                            <FaMugHot />
                          </div>
                        )}

                        <span className="event-image-category">
                          {event.category}
                        </span>
                      </div>

                      <div className="event-card-content">

                        {/* CARD TOP */}
                        <div className="event-card-top">
                          <div className="event-icon">
                            {getEventIcon(event.category)}
                          </div>

                          <span
                            className="event-number"
                            style={{
                              color: canBook
                                ? "#27865b"
                                : "#a34b40",
                            }}
                          >
                            {canBook
                              ? "BOOKING OPEN"
                              : "BOOKING CLOSED"}
                          </span>
                        </div>

                        {/* TITLE */}
                        <h3>{event.title}</h3>

                        {/* DESCRIPTION */}
                        <p className="event-description">
                          {event.description}
                        </p>

                        {/* EVENT DETAILS */}
                        <div className="event-details">

                          <div>
                            <FaCalendarAlt />
                            <span>
                              {formatEventDate(event.eventDate)}
                            </span>
                          </div>

                          <div>
                            <FaClock />
                            <span>
                              {event.startTime || "Time TBA"}
                              {" - "}
                              {event.endTime || "TBA"}
                            </span>
                          </div>

                          <div>
                            <FaMapMarkerAlt />
                            <span>
                              {event.venue || "Coffee House"}
                            </span>
                          </div>

                          <div>
                            <FaTicketAlt />
                            <span>
                              {formatPrice(event.price)}
                            </span>
                          </div>

                          <div>
                            <FaUsers />
                            <span>
                              {availableSeats} Seats Available
                            </span>
                          </div>

                        </div>

                        {/* INCLUDES */}
                        {Array.isArray(event.includes) &&
                          event.includes.length > 0 && (
                            <div className="event-includes">
                              <strong>What's Included</strong>

                              <ul>
                                {event.includes.map(
                                  (item, index) => (
                                    <li key={index}>
                                      {item}
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}

                        {/* EVENT ACTION */}
                        <Link
                          to={`/events/${event._id}`}
                          className="event-link"
                        >
                          {canBook
                            ? "BOOK SEATS"
                            : "VIEW DETAILS"}

                          <FaArrowRight />
                        </Link>

                      </div>
                    </article>
                  );
                })}
              </div>
            )}

          <div className="events-more-link">
            <Link
              to="/events/upcoming"
              className="events-primary-btn"
            >
              VIEW ALL UPCOMING EVENTS <FaArrowRight />
            </Link>
          </div>
        </div>

        {/* BOOKING PROCESS */}
        <div className="events-booking">
          <div className="events-section-heading">
            <span>YOUR EXPERIENCE STARTS HERE</span>

            <h2>
              How It <em>Works.</em>
            </h2>
          </div>

          <div className="events-booking-grid">

            <div className="booking-step">
              <span>01</span>
              <FaCalendarAlt />

              <h3>Choose an Event</h3>

              <p>
                Explore our upcoming events and find your
                favourite experience.
              </p>
            </div>

            <div className="booking-step">
              <span>02</span>
              <FaTicketAlt />

              <h3>Book Your Seats</h3>

              <p>
                Select your event and reserve your spot
                before seats are full.
              </p>
            </div>

            <div className="booking-step">
              <span>03</span>
              <FaCoffee />

              <h3>Enjoy the Moment</h3>

              <p>
                Show up, relax, enjoy great coffee and
                make wonderful memories.
              </p>
            </div>

          </div>

          <div className="events-more-link">
            <Link
              to="/events/booking-guide"
              className="events-primary-btn"
            >
              VIEW BOOKING GUIDE <FaArrowRight />
            </Link>
          </div>
        </div>

        {/* PAST EVENTS GALLERY */}
        <div className="past-events">
          <div className="events-section-heading">
            <span>MEMORIES WE MADE</span>

            <h2>
              Moments from <em>Our Cafe.</em>
            </h2>
          </div>

          <div className="past-events-grid">
            {pastEvents.map((event) => (
              <Link
                to="/events/gallery"
                className="past-event-card"
                key={event.title}
              >
                <img
                  src={event.image}
                  alt={event.title}
                  loading="lazy"
                />

                <div className="past-event-overlay">
                  <span>{event.title}</span>
                  <FaArrowRight />
                </div>
              </Link>
            ))}
          </div>

          <div className="events-more-link">
            <Link
              to="/events/gallery"
              className="events-primary-btn"
            >
              VIEW ALL MEMORIES <FaArrowRight />
            </Link>
          </div>
        </div>

        {/* HOST AN EVENT */}
        <div className="host-event" id="host-event">
          <div className="host-event-content">
            <span>MAKE IT YOUR OCCASION</span>

            <h2>
              Your Event.
              <br />
              <em>Our Perfect Space.</em>
            </h2>

            <p>
              Planning a birthday, private gathering or a
              special celebration? Let us make it memorable
              with great coffee, delicious food and a
              beautiful atmosphere.
            </p>

            <Link
              to="/events/host"
              className="events-primary-btn"
            >
              LET'S PLAN TOGETHER <FaArrowRight />
            </Link>
          </div>

          <div className="host-event-image">
            <img
              src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900&q=85"
              alt="A beautifully arranged private celebration"
              loading="lazy"
            />
          </div>
        </div>

        {/* FAQS */}
        <div className="events-faq">
          <div className="events-section-heading">
            <span>GOT QUESTIONS?</span>

            <h2>
              Frequently Asked <em>Questions.</em>
            </h2>
          </div>

          <div className="events-faq-list">
            {faqs.map((faq, index) => (
              <details
                className="events-faq-item"
                key={index}
              >
                <summary>
                  {faq.question}
                  <span>+</span>
                </summary>

                <p>{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="events-more-link">
            <Link
              to="/events/booking-guide"
              className="events-primary-btn"
            >
              VIEW BOOKING GUIDE & ALL FAQs
              <FaArrowRight />
            </Link>
          </div>
        </div>

        {/* BOTTOM BANNER */}
        <div className="events-bottom">
          <div>
            <span>GOOD TIMES START HERE</span>

            <h3>
              Make your next coffee moment special.
            </h3>
          </div>

          <Link
            to="/events/booking-guide"
            className="events-cta"
          >
            BOOKING GUIDE <FaArrowRight />
          </Link>
        </div>

      </div>
    </section>
  );
}

export default Events;
