
import React, { useState, useEffect } from "react";
import "./Navbar.css";

import { Link, useNavigate, useLocation } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCartShopping,
  faChevronDown,
  faUser,
} from "@fortawesome/free-solid-svg-icons";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [eventsMenuOpen, setEventsMenuOpen] = useState(false);
  const [coffeeMenuOpen, setCoffeeMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const { cartCount } = useCart();
  const { user, logout, isLoggedIn } = useAuth();

  const dashboardPath =
    user?.role === "admin" ? "/admin" : "/customer-dashboard";

  // LOCK BACKGROUND SCROLL ON MOBILE
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // CLOSE ALL MENUS
  const closeMenu = () => {
    setMenuOpen(false);
    setEventsMenuOpen(false);
    setCoffeeMenuOpen(false);
  };

  // SCROLL TO HOME TOP
  const handleHomeClick = () => {
    closeMenu();

    if (location.pathname !== "/") {
      navigate("/");
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // LOGO CLICK
  const handleLogoClick = () => {
    closeMenu();

    if (location.pathname !== "/") {
      navigate("/");
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // HOME SECTION NAVIGATION
  const handleHomeSection = (sectionId) => {
    closeMenu();

    if (location.pathname !== "/") {
      navigate("/", {
        state: {
          scrollTo: sectionId,
        },
      });
    } else {
      const section = document.getElementById(sectionId);

      if (section) {
        const navbarHeight = 100;

        const sectionPosition =
          section.getBoundingClientRect().top +
          window.scrollY -
          navbarHeight;

        window.scrollTo({
          top: sectionPosition,
          behavior: "smooth",
        });
      }
    }
  };

  // COFFEE CATEGORY NAVIGATION
  const handleCoffeeCategory = (category) => {
    closeMenu();

    navigate("/", {
      state: {
        scrollTo: "menu",
        menuCategory: category,
      },
    });
  };

  // LOGOUT
  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  // CART
  const handleCartClick = () => {
    closeMenu();
    navigate("/cart");
  };

  // DASHBOARD
  const handleDashboardClick = () => {
    closeMenu();
    navigate(dashboardPath);
  };

  return (
    <header className="navbar">

      <nav className="navbar-container">

        {/* LOGO */}
        <Link
          to="/"
          className="navbar-logo"
          onClick={handleLogoClick}
        >
          <span className="logo-icon">
            <svg
              viewBox="0 0 64 64"
              width="28"
              height="28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g
                stroke="#F5F0E1"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 27H46V40C46 49 39 55 30 55C21 55 14 49 14 40V27Z" />
                <path d="M46 31H50C59 31 59 45 50 45H46" />
                <path d="M20 21C16 16 24 13 20 8" />
                <path d="M31 21C27 16 35 13 31 8" />
                <path d="M42 21C38 16 46 13 42 8" />
                <path d="M9 58H55" />
              </g>
            </svg>
          </span>

          <span className="logo-text">
            <strong>Coffee</strong>
            <span>HOUSE</span>
          </span>
        </Link>

        {/* MOBILE HEADER ACTIONS */}
        <div className="mobile-header-actions">

          {/* DASHBOARD ICON */}
          {isLoggedIn && (
            <button
              className="mobile-dashboard-btn"
              onClick={handleDashboardClick}
              type="button"
              aria-label="Open Dashboard"
              title="Dashboard"
            >
              <FontAwesomeIcon icon={faUser} />
            </button>
          )}

          {/* CART ICON */}
          <button
            className="mobile-cart-btn"
            onClick={handleCartClick}
            type="button"
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <FontAwesomeIcon icon={faCartShopping} />
            <span className="mobile-cart-count">
              {cartCount}
            </span>
          </button>

          {/* HAMBURGER */}
          <button
            className={`menu-toggle ${menuOpen ? "active" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            type="button"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

        </div>

        {/* BACKDROP */}
        <div
          className={`navbar-backdrop ${menuOpen ? "show" : ""}`}
          onClick={closeMenu}
          aria-hidden="true"
        />

        {/* NAVIGATION PANEL */}
        <div className={`navbar-dropdown ${menuOpen ? "show" : ""}`}>

          <ul className="navbar-links">

            {/* HOME */}
            <li>
              <Link
                to="/"
                onClick={handleHomeClick}
              >
                Home
              </Link>
            </li>

            {/* ABOUT */}
            <li>
              <a
                href="/#about"
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeSection("about");
                }}
              >
                About
              </a>
            </li>

            {/* COFFEE MENU DROPDOWN */}
            <li className="events-nav-item menu-nav-item">

              <div className="events-nav-link">

                <a
                  href="/#menu"
                  onClick={(e) => {
                    e.preventDefault();
                    handleHomeSection("menu");
                  }}
                >
                  Menu
                </a>

                <button
                  className={`events-dropdown-toggle ${
                    coffeeMenuOpen ? "active" : ""
                  }`}
                  type="button"
                  onClick={() => {
                    setCoffeeMenuOpen(!coffeeMenuOpen);
                    setEventsMenuOpen(false);
                  }}
                  aria-label="Toggle Coffee Menu submenu"
                  aria-expanded={coffeeMenuOpen}
                >
                  <FontAwesomeIcon icon={faChevronDown} />
                </button>

              </div>

              <ul
                className={`events-submenu ${
                  coffeeMenuOpen ? "events-submenu-show" : ""
                }`}
              >
                {[
                  "All Coffee",
                  "Hot Coffee",
                  "Cold Coffee",
                  "Black Coffee",
                  "Special Coffee",
                ].map((category, index) => (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => handleCoffeeCategory(category)}
                    >
                      <span>0{index + 1}</span>
                      {category}
                    </button>
                  </li>
                ))}
              </ul>

            </li>

            {/* GALLERY */}
            <li>
              <a
                href="/#gallery"
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeSection("gallery");
                }}
              >
                Gallery
              </a>
            </li>

            {/* EVENTS DROPDOWN */}
            <li className="events-nav-item">

              <div className="events-nav-link">

                <Link
                  to="/events"
                  onClick={closeMenu}
                >
                  Events
                </Link>

                <button
                  className={`events-dropdown-toggle ${
                    eventsMenuOpen ? "active" : ""
                  }`}
                  type="button"
                  onClick={() => {
                    setEventsMenuOpen(!eventsMenuOpen);
                    setCoffeeMenuOpen(false);
                  }}
                  aria-label="Toggle Events submenu"
                  aria-expanded={eventsMenuOpen}
                >
                  <FontAwesomeIcon icon={faChevronDown} />
                </button>

              </div>

              <ul
                className={`events-submenu ${
                  eventsMenuOpen ? "events-submenu-show" : ""
                }`}
              >

                <li>
                  <Link to="/events" onClick={closeMenu}>
                    <span>01</span> Events Home
                  </Link>
                </li>

                <li>
                  <Link to="/events/upcoming" onClick={closeMenu}>
                    <span>02</span> Upcoming Events
                  </Link>
                </li>

                <li>
                  <Link to="/events/gallery" onClick={closeMenu}>
                    <span>03</span> Event Gallery
                  </Link>
                </li>

                <li>
                  <Link to="/events/host" onClick={closeMenu}>
                    <span>04</span> Host an Event
                  </Link>
                </li>

                <li>
                  <Link to="/events/booking-guide" onClick={closeMenu}>
                    <span>05</span> Booking Guide & FAQs
                  </Link>
                </li>

              </ul>

            </li>

            {/* CONTACT */}
            <li>
              <a
                href="/#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeSection("contact");
                }}
              >
                Contact
              </a>
            </li>

          </ul>

          {/* MOBILE USER PROFILE */}
          {isLoggedIn && (
            <div className="mobile-user-profile">

              <div className="mobile-user-avatar">
                <FontAwesomeIcon icon={faUser} />
              </div>

              <div className="mobile-user-details">
                <strong>Hi, {user?.name}</strong>

                <span>
                  {user?.role === "admin"
                    ? "Administrator"
                    : "Customer"}
                </span>
              </div>

            </div>
          )}

          {/* USER ACTIONS */}
          <div className="navbar-actions">

            {isLoggedIn ? (
              <>
                <span className="user-name">
                  Hi, {user?.name}
                </span>

                {user?.role === "admin" && (
                  <button
                    className="login-btn"
                    onClick={handleDashboardClick}
                    type="button"
                  >
                    Admin Dashboard
                  </button>
                )}

                {user?.role === "customer" && (
                  <button
                    className="login-btn"
                    onClick={handleDashboardClick}
                    type="button"
                  >
                    My Dashboard
                  </button>
                )}

                <button
                  className="login-btn"
                  onClick={handleLogout}
                  type="button"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                className="login-btn"
                onClick={() => {
                  closeMenu();
                  navigate("/login");
                }}
                type="button"
              >
                Login
              </button>
            )}

            {/* DESKTOP CART */}
            <button
              className="cart-btn"
              onClick={handleCartClick}
              type="button"
            >
              <FontAwesomeIcon icon={faCartShopping} />
              Cart
              <span className="cart-count">
                {cartCount}
              </span>
            </button>

          </div>

        </div>

      </nav>

    </header>
  );
};

export default Navbar;
