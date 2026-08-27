import { Link } from "react-router-dom";

function HomeNavbar() {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold">
            🏛
          </div>

          <div>
            <h1 className="font-bold text-lg text-slate-900">
              Municipal Service Portal
            </h1>
            <p className="text-xs text-gray-500">
              Smart complaint and event management
            </p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm text-gray-600">
          <a href="#home" className="hover:text-red-600 transition">
            Home
          </a>
          <a href="#features" className="hover:text-red-600 transition">
            Features
          </a>
          <a href="#contact" className="hover:text-red-600 transition">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-sm font-medium text-gray-700 hover:text-red-600 transition"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}

export default HomeNavbar;