import { Link, useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { Phone, MapPin, Clock, Menu, X, HeartPulse } from "lucide-react";
import { useState, useEffect } from "react";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/departments", label: "Departments" },
    { href: "/doctors", label: "Doctors" },
    { href: "/lab-tests", label: "Lab Tests" },
    { href: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar */}
      <div className="bg-blue-900 text-white text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" /> Emergency: +91 98765 43210
            </span>
            <span className="hidden sm:flex items-center gap-1">
              <Clock className="w-3 h-3" /> 24/7 Open
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> 123 Hospital Road, Delhi
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className={`sticky top-0 z-50 bg-white border-b transition-shadow ${scrolled ? "shadow-md" : ""}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <HeartPulse className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-blue-900 leading-tight">ApexCare</h1>
                <p className="text-xs text-blue-600 -mt-1">General Hospital</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:text-blue-700 hover:bg-blue-50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-3">
              <Button asChild variant="outline" className="border-blue-600 text-blue-700">
                <Link to="/appointment">Book Appointment</Link>
              </Button>
              <Button asChild className="bg-blue-700 hover:bg-blue-800">
                <Link to="/login">Staff Login</Link>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t bg-white">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive(link.href)
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:text-blue-700 hover:bg-blue-50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 space-y-2">
                <Button asChild className="w-full bg-blue-700 hover:bg-blue-800">
                  <Link to="/appointment">Book Appointment</Link>
                </Button>
                <Button asChild variant="outline" className="w-full border-blue-600 text-blue-700">
                  <Link to="/login">Staff Login</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <HeartPulse className="w-6 h-6 text-blue-400" />
                <h3 className="text-lg font-bold text-white">ApexCare Hospital</h3>
              </div>
              <p className="text-sm leading-relaxed">
                Providing world-class healthcare services with compassion and excellence since 1995.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/about" className="hover:text-blue-400 transition">About Us</Link></li>
                <li><Link to="/departments" className="hover:text-blue-400 transition">Departments</Link></li>
                <li><Link to="/doctors" className="hover:text-blue-400 transition">Our Doctors</Link></li>
                <li><Link to="/lab-tests" className="hover:text-blue-400 transition">Lab Tests</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/appointment" className="hover:text-blue-400 transition">Book Appointment</Link></li>
                <li><span className="hover:text-blue-400 transition cursor-pointer">Emergency Care</span></li>
                <li><span className="hover:text-blue-400 transition cursor-pointer">Pharmacy</span></li>
                <li><Link to="/contact" className="hover:text-blue-400 transition">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 text-blue-400" />
                  123 Hospital Road, New Delhi - 110001
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-400" />
                  +91 98765 43210
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
            <p> ApexCare General Hospital. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
