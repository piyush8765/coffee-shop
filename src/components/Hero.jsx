
import React from "react";
import "./Hero.css";

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-glow hero-glow-one"></div>
      <div className="hero-glow hero-glow-two"></div>

      <div className="hero-container">
        <div className="hero-content">

          <span className="hero-subtitle">
            <span className="subtitle-line"></span>
            CRAFTED WITH PASSION
          </span>

          <h1>
            Every Cup Has
            <span>A Story.</span>
          </h1>

          <p className="hero-description">
            Discover the perfect blend of rich aromas,
            freshly roasted beans and handcrafted coffee.
            Make every moment a little more special.
          </p>

          <div className="hero-buttons">
            <a href="#menu" className="hero-btn primary-btn">
              Explore Our Menu <span>↗</span>
            </a>

            <a href="/events" className="hero-btn secondary-btn">
              Explore Events <span>↗</span>
            </a>
          </div>

          <div className="hero-bottom-text">
            <span className="hero-bottom-line"></span>
            <span>FRESHLY BREWED. PERFECTLY SERVED.</span>
          </div>

        </div>

        {/* Decorative Coffee Illustration */}
        <div className="hero-visual">
          <div className="coffee-orbit orbit-one"></div>
          <div className="coffee-orbit orbit-two"></div>

          <div className="coffee-bean bean-one"></div>
          <div className="coffee-bean bean-two"></div>
          <div className="coffee-bean bean-three"></div>

          <div className="coffee-steam steam-one"></div>
          <div className="coffee-steam steam-two"></div>
          <div className="coffee-steam steam-three"></div>

          <div className="coffee-cup">
            <div className="cup-handle"></div>
            <div className="cup-top">
              <div className="coffee-liquid">
                <span>☕</span>
              </div>
            </div>
            <div className="cup-body"></div>
          </div>

          <div className="coffee-saucer"></div>

          <div className="visual-label">
            <span>THE ART OF</span>
            <strong>COFFEE</strong>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
