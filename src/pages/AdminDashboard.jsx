
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  FaBoxOpen,
  FaShoppingBag,
  FaUsers,
  FaHourglassHalf,
  FaMoneyBillWave,
  FaArrowRight,
  FaStar,
  FaCalendarAlt,
  FaEnvelopeOpenText,
  FaCalendarCheck,
  FaTicketAlt,
} from "react-icons/fa";

const AdminDashboard = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setStats(response.data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Dashboard data load nahi ho paya."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchStats();
    } else {
      setError("Please login as Admin.");
      setLoading(false);
    }
  }, [token]);

  const cards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: <FaBoxOpen />,
      color: "#3F181C",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: <FaShoppingBag />,
      color: "#EA8D15",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: <FaUsers />,
      color: "#765B50",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      icon: <FaHourglassHalf />,
      color: "#B7791F",
    },
    {
      title: "Total Revenue",
      value: `₹${stats.totalRevenue}`,
      icon: <FaMoneyBillWave />,
      color: "#27845B",
    },
  ];

  const actions = [
    {
      title: "Manage Products",
      icon: <FaBoxOpen />,
      path: "/admin/products",
      background: "#3F181C",
      color: "#FFFFFF",
    },
    {
      title: "Manage Orders",
      icon: <FaShoppingBag />,
      path: "/admin/orders",
      background: "#EA8D15",
      color: "#291914",
    },
    {
      title: "Manage Reviews",
      icon: <FaStar />,
      path: "/admin/reviews",
      background: "#765B50",
      color: "#FFFFFF",
    },
    {
      title: "Manage Event Enquiries",
      icon: <FaCalendarAlt />,
      path: "/admin/event-enquiries",
      background: "#3F181C",
      color: "#FFFFFF",
    },
    {
      title: "Manage Public Events",
      icon: <FaCalendarCheck />,
      path: "/admin/public-events",
      background: "#27845B",
      color: "#FFFFFF",
    },
    {
      title: "Manage Event Bookings",
      icon: <FaTicketAlt />,
      path: "/admin/bookings",
      background: "#EA8D15",
      color: "#291914",
    },
    {
      title: "Manage Contact Enquiries",
      icon: <FaEnvelopeOpenText />,
      path: "/admin/contact-enquiries",
      background: "#765B50",
      color: "#FFFFFF",
    },
  ];

  const cardStyle = {
    background: "#FFFFFF",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 4px 15px rgba(41,25,20,0.07)",
    border: "1px solid rgba(118,91,80,0.08)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F5F0E1",
        padding: "120px 5% 50px",
        color: "#291914",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "auto" }}>
        {/* Dashboard Heading */}
        <div style={{ marginBottom: "35px" }}>
          <h1
            style={{
              fontSize: "36px",
              marginBottom: "8px",
              fontWeight: "700",
            }}
          >
            Admin Dashboard
          </h1>

          <p style={{ color: "#765B50", fontSize: "17px" }}>
            Welcome back! Here's your coffee shop overview.
          </p>
        </div>

        {loading ? (
          <p>Loading dashboard...</p>
        ) : error ? (
          <p style={{ color: "#D32F2F" }}>{error}</p>
        ) : (
          <>
            {/* Dashboard Statistics */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(210px, 1fr))",
                gap: "22px",
              }}
            >
              {cards.map((card) => (
                <div
                  key={card.title}
                  style={cardStyle}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-5px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 25px rgba(41,25,20,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 15px rgba(41,25,20,0.07)";
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "12px",
                      background: `${card.color}15`,
                      color: card.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "23px",
                      marginBottom: "18px",
                    }}
                  >
                    {card.icon}
                  </div>

                  <p
                    style={{
                      color: "#765B50",
                      marginBottom: "8px",
                      fontSize: "16px",
                    }}
                  >
                    {card.title}
                  </p>

                  <h2
                    style={{
                      fontSize: "29px",
                      margin: 0,
                      color: "#3F181C",
                    }}
                  >
                    {card.value}
                  </h2>
                </div>
              ))}
            </div>

            {/* Store Overview */}
            <div
              style={{
                marginTop: "35px",
                padding: "30px",
                background: "#FFFFFF",
                borderRadius: "16px",
                boxShadow: "0 4px 15px rgba(41,25,20,0.06)",
              }}
            >
              <h2
                style={{
                  fontSize: "27px",
                  color: "#3F181C",
                  marginBottom: "8px",
                }}
              >
                Store Overview
              </h2>

              <p style={{ color: "#765B50", fontSize: "16px" }}>
                Your admin dashboard is connected to the backend
                and MongoDB database.
              </p>

              {/* Management Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "14px",
                  flexWrap: "wrap",
                  marginTop: "28px",
                }}
              >
                {actions.map((action) => (
                  <button
                    key={action.title}
                    onClick={() => navigate(action.path)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      background: action.background,
                      color: action.color,
                      border: "none",
                      padding: "16px 22px",
                      borderRadius: "9px",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "15px",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-3px)";
                      e.currentTarget.style.boxShadow =
                        "0 6px 15px rgba(41,25,20,0.18)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    {action.icon}
                    {action.title}
                    <FaArrowRight size={12} />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
