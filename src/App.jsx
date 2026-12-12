
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Menu from "./components/Menu";
import Testimonials from "./components/Testimonials";
import WhyChooseUs from "./components/WhyChooseUs";
import CoffeeGallery from "./components/CoffeeGallery";
import Events from "./components/Events";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import AdminReviews from "./pages/AdminReviews";
import AdminEventEnquiries from "./pages/AdminEventEnquiries";
import AdminContactEnquiries from "./pages/AdminContactEnquiries";
import AdminPublicEvents from "./pages/AdminPublicEvents";
import AdminBookings from "./pages/AdminBookings";

import CustomerDashboard from "./pages/CustomerDashboard";

import UpcomingEvents from "./pages/UpcomingEvents";
import EventDetails from "./pages/EventDetails";
import EventsGallery from "./pages/EventsGallery";
import HostEvent from "./pages/HostEvent";
import EventBookingGuide from "./pages/EventBookingGuide";

import EventPayment from "./pages/EventPayment";

import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";

// HOME PAGE
function HomePage() {
  const location = useLocation();

  useEffect(() => {
    const sectionId = location.state?.scrollTo;

    const timer = setTimeout(() => {
      if (sectionId) {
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
      } else {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [location.key, location.state]);

  return (
    <>
      <main>
        <Hero />
        <About />
        <Menu />
        <Testimonials />
        <WhyChooseUs />
        <CoffeeGallery />
        <Events />
        <Contact />
      </main>

      <Footer />
    </>
  );
}

// MAIN APP
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="app">
            <Navbar />

            <Routes>
              {/* HOME */}
              <Route path="/" element={<HomePage />} />

              {/* EVENTS */}
              <Route path="/events" element={<Events />} />

              <Route
                path="/events/upcoming"
                element={<UpcomingEvents />}
              />

              <Route
                path="/events/:eventId"
                element={<EventDetails />}
              />

              <Route
                path="/events/gallery"
                element={<EventsGallery />}
              />

              <Route
                path="/events/host"
                element={<HostEvent />}
              />

              <Route
                path="/events/booking-guide"
                element={<EventBookingGuide />}
              />

              <Route
                path="/event-payment/:token"
                element={<EventPayment />}
              />

              {/* CART & CHECKOUT */}
              <Route path="/cart" element={<Cart />} />

              <Route
                path="/checkout"
                element={<Checkout />}
              />

              {/* AUTHENTICATION */}
              <Route path="/login" element={<Login />} />

              <Route path="/register" element={<Register />} />

              {/* ADMIN */}
              <Route path="/admin" element={<AdminDashboard />} />

              <Route
                path="/admin/products"
                element={<AdminProducts />}
              />

              <Route
                path="/admin/orders"
                element={<AdminOrders />}
              />

              <Route
                path="/admin/reviews"
                element={<AdminReviews />}
              />

              <Route
                path="/admin/event-enquiries"
                element={<AdminEventEnquiries />}
              />

              <Route
                path="/admin/contact-enquiries"
                element={<AdminContactEnquiries />}
              />

              <Route
                path="/admin/public-events"
                element={<AdminPublicEvents />}
              />

              {/* NEW: EVENT SEAT BOOKINGS */}
              <Route
                path="/admin/bookings"
                element={<AdminBookings />}
              />

              {/* CUSTOMER */}
              <Route
                path="/customer-dashboard"
                element={<CustomerDashboard />}
              />
            </Routes>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
