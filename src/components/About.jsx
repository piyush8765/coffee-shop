
import React from "react";
import "./About.css";
import aboutImage from "../assets/coffee-about.png";

const About = () => {
  return (
<section id="about" className="about-section">      <div className="about-container">

        {/* LEFT CONTENT */}
        <div className="about-content">

          <span className="about-label">OUR STORY</span>

          <h2>
            More Than Coffee,
            <br />
            <span>It's an Experience.</span>
          </h2>

          <p className="about-intro">
            Every cup tells a story of passion, quality and love.
          </p>

          <p className="about-description">
            We believe coffee is more than just a beverage. It's a
            beautiful experience that brings people together.
            From carefully selected beans to every freshly brewed
            cup, we put our heart into everything we serve.
          </p>

          <div className="about-features">

            <div className="about-feature">
              <div className="about-feature-icon">✦</div>
              <div>
                <h3>Premium Quality</h3>
                <p>Finest coffee beans and fresh ingredients.</p>
              </div>
            </div>

            <div className="about-feature">
              <div className="about-feature-icon">☕</div>
              <div>
                <h3>Made With Passion</h3>
                <p>Every cup crafted with care and perfection.</p>
              </div>
            </div>

          </div>

          <a href="#menu" className="about-button">
            Discover Our Menu <span>↗</span>
          </a>

        </div>

        {/* RIGHT IMAGE */}
        <div className="about-visual">

          <div className="about-image-wrap">
            <img
              src={aboutImage}
              alt="Premium freshly brewed coffee"
            />

            <div className="about-image-overlay"></div>

            <div className="about-image-text">
              <span>THE PERFECT BLEND</span>
              <h3>Crafted with<br />Passion.</h3>
            </div>
          </div>

          <div className="about-experience-badge">
            <strong>10+</strong>
            <span>YEARS OF<br />PASSION</span>
          </div>

          <div className="about-image-decoration"></div>

        </div>

      </div>

      <div className="about-bottom">
        <span>GOOD COFFEE</span>
        <i>✦</i>
        <span>GOOD PEOPLE</span>
        <i>✦</i>
        <span>GOOD MOMENTS</span>
      </div>

    </section>
  );
};

export default About;
