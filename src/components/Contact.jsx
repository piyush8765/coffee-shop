
import React, { useState } from "react";
import "./Contact.css";
import coffeeImage from "../assets/coffee-about.png";

import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
  FaArrowRight,
  FaPaperPlane,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setSubmitted(false);
    setError("");

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Submit Contact Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setSubmitted(false);
    setError("");
    setLoading(true);

    try {
      const API_URL = (
        import.meta.env.VITE_API_URL || "http://localhost:5000/api"
      ).replace(/\/$/, "");

      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Message submission failed. Please try again."
        );
      }

      setSubmitted(true);

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      console.error("Contact Form Error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-shell">

        {/* Section Intro */}
        <div className="contact-intro">
          <span className="contact-kicker">
            <span></span>
            LET'S CONNECT
          </span>

          <h2>
            Every great coffee
            <br />
            starts with a <em>hello.</em>
          </h2>

          <p>
            Questions, reservations or just a little coffee talk?
            We're always happy to hear from you.
          </p>
        </div>

        {/* Main Contact Layout */}
        <div className="contact-grid">

          {/* Left Visual */}
          <div className="contact-visual">
            <img
              src={coffeeImage}
              alt="Freshly brewed coffee at our cafe"
            />

            <div className="contact-visual-shade"></div>

            <div className="contact-visual-content">
              <span className="visual-tag">
                YOUR COZY CORNER
              </span>

              <h3>
                Good coffee.
                <br />
                Great conversations.
              </h3>

              <p>
                Come in, slow down and enjoy a cup made just for you.
              </p>

              <a href="#contact-form" className="visual-link">
                TALK TO US
                <FaArrowRight />
              </a>
            </div>

            <div className="visual-bottom-note">
              <span>BREWED WITH LOVE</span>
              <span>EST. 2026</span>
            </div>
          </div>

          {/* Right Form */}
          <div className="contact-form-panel" id="contact-form">

            <div className="form-heading">
              <span>DROP US A MESSAGE</span>

              <h3>We'd love to hear from you.</h3>

              <p>
                Fill in the details below and we'll be in touch.
              </p>
            </div>

            {/* Success Message */}
            {submitted && (
              <div className="contact-success" role="status">
                <FaCheckCircle />
                <span>
                  Thank you! Your message has been received.
                </span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="contact-error" role="alert">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="contact-field-row">

                <div className="contact-field">
                  <label htmlFor="contact-name">
                    Your name
                  </label>

                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-email">
                    Email address
                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    maxLength={120}
                    autoComplete="email"
                    required
                  />
                </div>

              </div>

              <div className="contact-field">
                <label htmlFor="contact-subject">
                  Subject
                </label>

                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  placeholder="What would you like to talk about?"
                  value={formData.subject}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">
                  Your message
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder="Write your message here..."
                  value={formData.message}
                  onChange={handleChange}
                  maxLength={2000}
                  required
                />
              </div>

              <button
                type="submit"
                className="contact-submit"
                disabled={loading}
              >
                {loading ? (
                  "Sending..."
                ) : (
                  <>
                    Send Message
                    <FaPaperPlane />
                  </>
                )}
              </button>
            </form>

            <div className="contact-form-foot">
              <span>WE'LL GET BACK TO YOU SOON</span>
              <span>✦</span>
            </div>
          </div>
        </div>

        {/* Bottom Contact Information */}
        <div className="contact-bottom">

          <div className="contact-bottom-item">
            <div className="bottom-icon">
              <FaMapMarkerAlt />
            </div>

            <div>
              <span>COME VISIT</span>
              <h4>Your City, India</h4>
            </div>
          </div>

          <div className="contact-bottom-item">
            <div className="bottom-icon">
              <FaPhoneAlt />
            </div>

            <div>
              <span>GIVE US A CALL</span>
              <h4>+91 XXXXX XXXXX</h4>
            </div>
          </div>

          <div className="contact-bottom-item">
            <div className="bottom-icon">
              <FaEnvelope />
            </div>

            <div>
              <span>WRITE TO US</span>
              <h4>hello@coffeecorner.in</h4>
            </div>
          </div>

          <div className="contact-bottom-item">
            <div className="bottom-icon">
              <FaClock />
            </div>

            <div>
              <span>OPEN DAILY</span>
              <h4>08 AM – 10 PM</h4>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

export default Contact;
