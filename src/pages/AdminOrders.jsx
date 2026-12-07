
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/admin/orders`;
const AdminOrders = () => {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState("");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Orders load nahi ho paye."
      );
    } finally {
      setLoading(false);
    }
  };

  // UPDATE ORDER STATUS
  const handleOrderStatus = async (orderId, orderStatus) => {
    try {
      setUpdating(`${orderId}-order`);
      setError("");
      setMessage("");

      await axios.put(
        `${API_URL}/${orderId}/status`,
        { orderStatus },
        authConfig
      );

      setMessage("Order status updated successfully!");
      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Order status update nahi ho paya."
      );
    } finally {
      setUpdating("");
    }
  };

  // UPDATE PAYMENT STATUS
  const handlePaymentStatus = async (orderId, paymentStatus) => {
    try {
      setUpdating(`${orderId}-payment`);
      setError("");
      setMessage("");

      await axios.put(
        `${API_URL}/${orderId}/payment`,
        { paymentStatus },
        authConfig
      );

      setMessage("Payment status updated successfully!");
      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Payment status update nahi ho paya."
      );
    } finally {
      setUpdating("");
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // ORDER STATUS COLOR
  const getOrderStatusClass = (status) => {
    return (status || "pending").toLowerCase();
  };

  // PAYMENT STATUS COLOR
  const getPaymentStatusClass = (status) => {
    return (status || "pending").toLowerCase();
  };

  // FETCH ON LOGIN
  useEffect(() => {
    if (token) {
      fetchOrders();
    } else {
      setError("Please login as Admin.");
      setLoading(false);
    }
  }, [token]);

  return (
    <div className="admin-orders">

      <style>{`
        .admin-orders {
          min-height: 100vh;
          width: 100%;
          box-sizing: border-box;
          padding: 160px 5% 60px;
          background: #F5F0E1;
          color: #291914;
        }

        .admin-orders * {
          box-sizing: border-box;
        }

        .admin-orders-container {
          width: 100%;
          max-width: 1350px;
          margin: 0 auto;
        }

        /* HEADER */
        .admin-orders-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .admin-orders-header h1 {
          margin: 0 0 8px;
          font-family: 'Playfair Display', serif;
          font-size: 34px;
          color: #3F181C;
        }

        .admin-orders-header p {
          color: #765B50;
          margin: 0;
          line-height: 1.6;
        }

        .admin-refresh-btn {
          background: #EA8D15;
          color: #291914;
          border: none;
          padding: 13px 20px;
          border-radius: 8px;
          cursor: pointer;
          font: inherit;
          font-weight: 700;
          transition: .2s ease;
        }

        .admin-refresh-btn:hover {
          background: #d77b0b;
        }

        .admin-refresh-btn:disabled {
          opacity: .6;
          cursor: wait;
        }

        /* ORDER COUNT */
        .admin-order-count {
          background: #3F181C;
          color: white;
          padding: 15px 20px;
          border-radius: 9px;
          font-weight: 600;
          margin-bottom: 25px;
        }

        /* MESSAGES */
        .admin-message {
          padding: 14px 17px;
          border-radius: 8px;
          margin-bottom: 20px;
          background: #e4f4e5;
          color: #216b31;
          line-height: 1.5;
        }

        .admin-error {
          background: #fbe5e5;
          color: #a52a2a;
        }

        /* CARD GRID */
        .admin-orders-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 22px;
  align-items: start;
  width: 100%;
}

        .admin-order-card {
          min-width: 0;
          background: white;
          border: 1px solid #eadfce;
          border-radius: 15px;
          overflow: hidden;
          box-shadow: 0 5px 20px rgba(41,25,20,.07);
          transition: .25s ease;
        }

        .admin-order-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 9px 25px rgba(41,25,20,.12);
        }

        /* CARD HEADER */
        .admin-order-card-header {
          background: #3F181C;
          color: white;
          padding: 21px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }

        .admin-order-id {
          color: #EA8D15;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 7px;
        }

        .admin-order-card-header h3 {
          margin: 0;
          font-family: 'Playfair Display', serif;
          font-size: 23px;
          color: white;
        }

        .admin-order-type {
          background: #EA8D15;
          color: #291914;
          padding: 8px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        /* CARD BODY */
        .admin-order-card-body {
          padding: 21px;
        }

        .admin-order-section-title {
          font-family: 'Playfair Display', serif;
          font-size: 17px;
          color: #3F181C;
          margin: 0 0 15px;
        }

        .admin-order-customer {
          font-weight: 700;
          font-size: 16px;
          color: #291914;
          margin-bottom: 8px;
        }

        .admin-order-small {
          font-size: 13px;
          color: #765B50;
          margin-top: 6px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .admin-order-address {
          background: #faf7f0;
          border-radius: 8px;
          padding: 13px;
          margin-top: 12px;
          font-size: 13px;
          line-height: 1.7;
          color: #765B50;
          overflow-wrap: anywhere;
        }

        .admin-order-divider {
          border: 0;
          border-top: 1px solid #eee5d9;
          margin: 22px 0;
        }

        /* ORDER INFORMATION */
        .admin-order-info-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px 15px;
        }

        .admin-order-info-item {
          min-width: 0;
        }

        .admin-order-info-label {
          display: block;
          font-size: 12px;
          color: #927a6e;
          margin-bottom: 6px;
        }

        .admin-order-info-value {
          color: #3F181C;
          font-size: 14px;
          font-weight: 600;
          overflow-wrap: anywhere;
          line-height: 1.5;
        }

        /* ITEMS */
        .admin-order-items {
          background: #faf7f0;
          padding: 14px;
          border-radius: 8px;
        }

        .admin-order-item {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #eee5d9;
          font-size: 14px;
          color: #543c32;
        }

        .admin-order-item:last-child {
          border-bottom: none;
        }

        .admin-order-total {
          font-size: 25px;
          font-weight: 700;
          color: #3F181C;
        }

        /* STATUS */
        .admin-order-status-block {
          margin-bottom: 18px;
        }

        .admin-order-status-block:last-child {
          margin-bottom: 0;
        }

        .admin-order-select {
          width: 100%;
          padding: 12px;
          border: 1px solid #ded4c4;
          border-radius: 7px;
          background: white;
          color: #291914;
          font: inherit;
          cursor: pointer;
          outline: none;
        }

        .admin-order-select:focus {
          border-color: #EA8D15;
        }

        .admin-order-select:disabled {
          opacity: .6;
          cursor: wait;
        }

        .admin-status-label {
          display: inline-block;
          margin-bottom: 9px;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .admin-status-label.pending {
          background: #fff0d6;
          color: #9b6000;
        }

        .admin-status-label.confirmed,
        .admin-status-label.ready,
        .admin-status-label.completed,
        .admin-status-label.paid {
          background: #e2f4e5;
          color: #216b31;
        }

        .admin-status-label.preparing {
          background: #e8edff;
          color: #344d9a;
        }

        .admin-status-label.cancelled,
        .admin-status-label.failed {
          background: #fbe5e5;
          color: #a52a2a;
        }

        /* EMPTY */
        .admin-empty {
          grid-column: 1 / -1;
          padding: 45px 20px;
          text-align: center;
          background: white;
          border-radius: 12px;
          color: #765B50;
        }

        .admin-empty h3 {
          color: #3F181C;
        }

        /* MOBILE */
        // @media(max-width: 600px) {
        //   .admin-orders {
        //     padding: 125px 4% 40px;
        //   }

          .admin-orders-header {
            align-items: flex-start;
          }

          .admin-orders-header h1 {
            font-size: 27px;
          }

          .admin-refresh-btn {
            width: 100%;
          }

          .admin-order-card-header {
            padding: 17px;
          }

          .admin-order-card-header h3 {
            font-size: 19px;
          }

          .admin-order-card-body {
            padding: 17px;
          }
        }
      `}</style>

      <div className="admin-orders-container">

        {/* HEADER */}
        <div className="admin-orders-header">
          <div>
            <h1>Order Management</h1>
            <p>Manage your coffee shop customer orders.</p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh Orders"}
          </button>
        </div>

        {/* TOTAL ORDERS */}
        <div className="admin-order-count">
          Total Orders: {orders.length}
        </div>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="admin-message">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="admin-message admin-error">
            {error}
          </div>
        )}

        {/* ORDER CARDS */}
        <div className="admin-orders-grid">

          {loading ? (
            <div className="admin-empty">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="admin-empty">
              <h3>No Orders Found</h3>
              <p>Customer orders will appear here.</p>
            </div>
          ) : (
            orders.map((order) => (
              <div className="admin-order-card" key={order._id}>

                {/* CARD HEADER */}
                <div className="admin-order-card-header">
                  <div>
                    <div className="admin-order-id">
                      ORDER #{order._id.slice(-6).toUpperCase()}
                    </div>

                    <h3>{order.customer?.name || "Customer"}</h3>
                  </div>

                  <span className="admin-order-type">
                    {order.orderType === "delivery"
                      ? "Delivery"
                      : "Pickup"}
                  </span>
                </div>

                <div className="admin-order-card-body">

                  {/* CUSTOMER DETAILS */}
                  <h4 className="admin-order-section-title">
                    Customer Details
                  </h4>

                  <div className="admin-order-small">
                    {order.customer?.phone || "Phone not available"}
                  </div>

                  <div className="admin-order-small">
                    {order.customer?.email || "Email not available"}
                  </div>

                  {order.orderType === "delivery" && (
                    <div className="admin-order-address">
                      <strong>Delivery Address</strong>
                      <br />
                      {order.deliveryAddress?.address || ""}
                      {order.deliveryAddress?.city
                        ? `, ${order.deliveryAddress.city}`
                        : ""}
                      {order.deliveryAddress?.pincode
                        ? ` - ${order.deliveryAddress.pincode}`
                        : ""}
                    </div>
                  )}

                  <hr className="admin-order-divider" />

                  {/* ORDER INFORMATION */}
                  <h4 className="admin-order-section-title">
                    Order Information
                  </h4>

                  <div className="admin-order-info-grid">
                    <div className="admin-order-info-item">
                      <span className="admin-order-info-label">
                        Order Type
                      </span>
                      <div className="admin-order-info-value">
                        {order.orderType === "delivery"
                          ? "Delivery"
                          : "Pickup"}
                      </div>
                    </div>

                    <div className="admin-order-info-item">
                      <span className="admin-order-info-label">
                        Order Date
                      </span>
                      <div className="admin-order-info-value">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "N/A"}
                      </div>
                    </div>

                    <div className="admin-order-info-item">
                      <span className="admin-order-info-label">
                        Order Time
                      </span>
                      <div className="admin-order-info-value">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleTimeString(
                              "en-IN",
                              {
                                hour: "numeric",
                                minute: "2-digit",
                              }
                            )
                          : "N/A"}
                      </div>
                    </div>

                    <div className="admin-order-info-item">
                      <span className="admin-order-info-label">
                        Order ID
                      </span>
                      <div className="admin-order-info-value">
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                    </div>
                  </div>

                  <hr className="admin-order-divider" />

                  {/* ORDER ITEMS */}
                  <h4 className="admin-order-section-title">
                    Ordered Items
                  </h4>

                  <div className="admin-order-items">
                    {order.items?.map((item, index) => (
                      <div
                        key={`${item.product}-${index}`}
                        className="admin-order-item"
                      >
                        <span>{item.name}</span>
                        <strong>× {item.quantity}</strong>
                      </div>
                    ))}
                  </div>

                  <hr className="admin-order-divider" />

                  {/* TOTAL */}
                  <h4 className="admin-order-section-title">
                    Order Total
                  </h4>

                  <div className="admin-order-total">
                    ₹{order.totalAmount}
                  </div>

                  <hr className="admin-order-divider" />

                  {/* ORDER STATUS */}
                  <h4 className="admin-order-section-title">
                    Order Status
                  </h4>

                  <div className="admin-order-status-block">
                    <span
                      className={`admin-status-label ${getOrderStatusClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "pending"}
                    </span>

                    <select
                      className="admin-order-select"
                      value={order.orderStatus}
                      disabled={
                        updating === `${order._id}-order`
                      }
                      onChange={(e) =>
                        handleOrderStatus(
                          order._id,
                          e.target.value
                        )
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="preparing">Preparing</option>
                      <option value="ready">Ready</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <hr className="admin-order-divider" />

                  {/* PAYMENT STATUS */}
                  <h4 className="admin-order-section-title">
                    Payment Status
                  </h4>

                  <div className="admin-order-status-block">
                    <span
                      className={`admin-status-label ${getPaymentStatusClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus || "pending"}
                    </span>

                    <select
                      className="admin-order-select"
                      value={order.paymentStatus}
                      disabled={
                        updating === `${order._id}-payment`
                      }
                      onChange={(e) =>
                        handlePaymentStatus(
                          order._id,
                          e.target.value
                        )
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>

                </div>
              </div>
            ))
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
