import { Link, useLocation } from "react-router-dom";
import { Sun, Moon, Shield, Menu, X } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/detect", label: "Detect" },
  { to: "/history", label: "History" },
  { to: "/about", label: "About" },
];

export default function Navbar({ darkMode, setDarkMode }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{
        background: "rgba(10,10,15,0.85)",
        borderColor: "var(--border)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display font-bold text-xl"
          style={{ color: "var(--text)" }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)", boxShadow: "0 0 12px var(--accent-glow)" }}
          >
            <Shield size={16} color="white" />
          </div>
          TruthLens
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150"
              style={{
                color:
                  location.pathname === link.to
                    ? "var(--accent)"
                    : "var(--text-muted)",
                background:
                  location.pathname === link.to
                    ? "var(--accent-glow)"
                    : "transparent",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
            }}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <Link
            to="/detect"
            className="hidden md:flex btn-primary items-center gap-2 text-sm py-2.5 px-4"
          >
            <Shield size={14} />
            Analyze News
          </Link>

          {/* Mobile menu button */}
          <button
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
            }}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="md:hidden border-t px-4 py-3 space-y-1"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-2.5 rounded-lg text-sm font-medium"
              style={{
                color:
                  location.pathname === link.to
                    ? "var(--accent)"
                    : "var(--text-muted)",
                background:
                  location.pathname === link.to
                    ? "var(--accent-glow)"
                    : "transparent",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
