import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import HomeNavbar from "../components/HomeNavbar";
import WhatsAppFloatingButton from "../components/WhatsAppFloatingButton";
function Home() {
  const { token } = useAuth();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* Top Bar */}
      <div className="h-5 bg-gradient-to-r from-red-700 via-red-600 to-orange-500" />

   <HomeNavbar />

      {/* Hero */}
      <section id="home" className="max-w-6xl mx-auto px-6 pt-16 pb-14 text-center">
        <p className="text-red-600 text-sm font-semibold uppercase tracking-wider mb-4">
          Report local issues quickly
        </p>

        <h2 className="text-4xl md:text-6xl font-extrabold leading-tight text-slate-900 mb-6">
          Report municipal issues
          <br />
          <span className="text-red-600">easily</span>
        </h2>

        <p className="max-w-3xl mx-auto text-gray-500 text-base md:text-lg leading-8 mb-8">
          Empower service citizens to report concerns, track resolution progress,
          and stay informed with real-time updates through one modern municipal platform.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <Link
            to="/register"
            className="bg-red-600 hover:bg-red-700 text-white px-7 py-3 rounded-xl font-semibold transition"
          >
            Report an Issue
          </Link>

          <Link
            to="/login"
            className="px-7 py-3 rounded-xl border border-gray-300 text-slate-800 font-semibold hover:bg-gray-50 transition"
          >
            View Account
          </Link>
        </div>

        {/* Stats */}
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-4 border-t border-gray-200 pt-8">
          <div>
            <p className="text-3xl font-bold text-slate-900">24/7</p>
            <p className="text-sm text-gray-500">Complaint Access</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-900">Fast</p>
            <p className="text-sm text-gray-500">Status Tracking</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-900">Easy</p>
            <p className="text-sm text-gray-500">Public Updates</p>
          </div>
        </div>
      </section>

      {/* Quick Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h3 className="text-3xl font-bold text-slate-900">Quick Features</h3>
          <div className="w-20 h-1 bg-red-500 mx-auto mt-3 rounded-full" />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 hover:shadow-md transition">
            <div className="text-2xl mb-4">📍</div>
            <h4 className="text-xl font-semibold text-slate-900 mb-3">
              Track Status
            </h4>
            <p className="text-gray-500 leading-7 mb-4">
              Monitor your complaint from submission to final resolution with a
              clear status timeline and notifications.
            </p>
            <Link
              to="/login"
              className="text-red-600 font-medium hover:text-red-700 transition"
            >
              Learn more →
            </Link>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 hover:shadow-md transition">
            <div className="text-2xl mb-4">🖼</div>
            <h4 className="text-xl font-semibold text-slate-900 mb-3">
              Upload Evidence
            </h4>
            <p className="text-gray-500 leading-7 mb-4">
              Add photos and location details to help the municipality understand
              the issue more clearly and act faster.
            </p>
            <Link
              to="/register"
              className="text-red-600 font-medium hover:text-red-700 transition"
            >
              Learn more →
            </Link>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 hover:shadow-md transition">
            <div className="text-2xl mb-4">📅</div>
            <h4 className="text-xl font-semibold text-slate-900 mb-3">
              Local Events
            </h4>
            <p className="text-gray-500 leading-7 mb-4">
              Stay informed about municipal events and community activities in one
              organized, easy-to-access place.
            </p>
            <Link
              to="/login"
              className="text-red-600 font-medium hover:text-red-700 transition"
            >
              Learn more →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white px-8 py-12 text-center shadow-lg">
          <h3 className="text-3xl md:text-5xl font-extrabold mb-4">
            Have a concern about your
            <br />
            neighborhood?
          </h3>

          <p className="max-w-3xl mx-auto text-gray-300 leading-7 mb-8">
            Quickly add a complaint or sign in to follow the status, resolution,
            and official updates from your municipality.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="bg-red-600 hover:bg-red-700 text-white px-7 py-3 rounded-xl font-semibold transition"
            >
              Create an Account
            </Link>

            <Link
              to="/login"
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-7 py-3 rounded-xl font-semibold transition"
            >
              Continue to Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-gray-100 mt-6">
        <div className="max-w-6xl mx-auto px-6 py-10 grid md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold">
                🏛
              </div>
              <div className="font-semibold text-slate-900">
                Municipal Portal
              </div>
            </div>
            <p className="text-gray-500 leading-6">
              A modern platform for complaint reporting, tracking, and public
              service communication.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Quick Links</h4>
            <ul className="space-y-2 text-gray-500">
              <li><a href="#home" className="hover:text-red-600">Home</a></li>
              <li><a href="#features" className="hover:text-red-600">Features</a></li>
              <li><Link to="/login" className="hover:text-red-600">Login</Link></li>
              <li><Link to="/register" className="hover:text-red-600">Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Services</h4>
            <ul className="space-y-2 text-gray-500">
              <li>Complaint Reporting</li>
              <li>Status Tracking</li>
              <li>Notifications</li>
              <li>Municipal Events</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Contact Us</h4>
            <ul className="space-y-2 text-gray-500">
              <li>support@municipality.com</li>
              <li>+971 58 903 9865</li>
              <li>Beit El Faqs, Lebanon</li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Bottom Bar */}
      <div className="h-10 bg-gradient-to-r from-red-700 via-red-600 to-orange-500" />
        <WhatsAppFloatingButton />

    </div>
  );
}

export default Home;