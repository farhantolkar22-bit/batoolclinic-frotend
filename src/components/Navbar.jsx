import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Phone, Calendar, UserCheck, ShieldCheck, Clock, Menu, X, Stethoscope, MapPin } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Doctor' },
    { to: '/specialties', label: 'Specialities' },
    { to: '/book', label: 'Book Appointment' },
    { to: '/contact', label: 'Contact & Timings' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all">
      {/* Top announcement & emergency bar */}
      <div className="bg-clinic-dark text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-clinic-tint">
              <Clock className="w-3.5 h-3.5 text-clinic-light" />
              <span>Today OPD: <strong>9:30 AM – 2:00 PM</strong> &amp; <strong>4:00 PM – 8:30 PM</strong></span>
            </span>
            <span className="hidden md:inline text-gray-400">|</span>
            <span className="hidden md:inline text-gray-300">
              Lunch Break: 2:00 PM – 4:00 PM
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-gray-300 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-clinic-light" />
              <span>Gandhi Chowk, Nagothane</span>
            </span>
            <Link
              to="/admin"
              className="text-clinic-tint hover:text-white transition flex items-center gap-1 underline underline-offset-2 ml-2"
              title="Doctor & Staff Portal"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Doctor Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand logo & title */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="/assets/logo.png"
            alt="Batool Clinic Logo"
            className="h-12 w-auto object-contain rounded-lg shadow-sm group-hover:scale-105 transition-transform duration-200"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold tracking-tight text-clinic-dark">
                Batool Clinic
              </span>
              <span className="bg-clinic-red text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full">
                OPD
              </span>
            </div>
            <span className="text-xs text-clinic-primary font-medium tracking-wide">
              Your Health, Our Priority &bull; Dr. Rahatwilkar (M.B.B.S.)
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-clinic-tint text-clinic-primary font-extrabold'
                    : 'text-gray-700 hover:text-clinic-primary hover:bg-gray-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Action items */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="tel:+918779622311"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-clinic-primary border border-clinic-light/60 hover:bg-clinic-tint/30 rounded-full transition"
          >
            <Phone className="w-3.5 h-3.5 text-clinic-red" />
            <span>+91 87796 22311</span>
          </a>

          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 px-4 md:px-5 py-2.5 text-xs md:text-sm font-bold text-white bg-clinic-primary hover:bg-clinic-dark rounded-full shadow-md hover:shadow-lg transition transform active:scale-95"
          >
            <Calendar className="w-4 h-4 text-clinic-tint" />
            <span>Book Appointment</span>
          </Link>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-2 shadow-xl animate-fade-in">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                  isActive
                    ? 'bg-clinic-tint text-clinic-primary'
                    : 'text-gray-800 hover:bg-gray-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          
          <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
            <a
              href="tel:+918779622311"
              className="flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-clinic-primary border border-clinic-light rounded-xl"
            >
              <Phone className="w-4 h-4 text-clinic-red" />
              <span>Call Helpline: +91 87796 22311</span>
            </a>

            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 py-2.5 text-sm font-bold text-clinic-dark bg-gray-100 hover:bg-gray-200 rounded-xl"
            >
              <ShieldCheck className="w-4 h-4 text-clinic-primary" />
              <span>Doctor Portal Login</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
