'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Calendar, Clock, Menu, X, MapPin } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const navigatingRef = useRef(false);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Completely freeze background page & block scroll chaining while mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    navigatingRef.current = false;
    const savedScrollY = window.scrollY;
    const prevStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
      touchAction: document.body.style.touchAction,
    };

    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.position = prevStyles.position;
      document.body.style.top = prevStyles.top;
      document.body.style.left = prevStyles.left;
      document.body.style.right = prevStyles.right;
      document.body.style.width = prevStyles.width;
      document.body.style.overflow = prevStyles.overflow;
      document.body.style.touchAction = prevStyles.touchAction;
      window.removeEventListener('keydown', onKeyDown);

      if (!navigatingRef.current) {
        try {
          window.scrollTo({ top: savedScrollY, left: 0, behavior: 'instant' });
        } catch {
          window.scrollTo(0, savedScrollY);
        }
      }
    };
  }, [mobileMenuOpen]);

  // Hide site header on Admin Panel routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Doctor' },
    { to: '/specialties', label: 'Specialities' },
    { to: '/book', label: 'Book Appointment' },
    { to: '/contact', label: 'Contact & Timings' },
  ];

  const announcementStrip = (
    <div className="flex items-center shrink-0 gap-6 pr-6 whitespace-nowrap">
      <span className="flex items-center gap-1.5 text-clinic-tint">
        <Clock className="w-3.5 h-3.5 text-clinic-light shrink-0" />
        <span>
          OPD: <strong>9:30 AM – 2:00 PM</strong> (Mon–Sun, Except Fri) &amp; <strong>4:30 PM – 9:00 PM</strong> (Mon–Sun Open)
        </span>
      </span>
      <span className="text-gray-400">|</span>
      <span className="text-gray-300">
        Afternoon Break: 2:00 PM – 4:30 PM
      </span>
      <span className="text-gray-400">|</span>
      <span className="text-gray-200 flex items-center gap-1">
        <MapPin className="w-3.5 h-3.5 text-clinic-light shrink-0" />
        <span>Gandhi Chowk, Nagothane</span>
      </span>
      <span className="text-clinic-light/60 pl-2">&bull;</span>
    </div>
  );

  const closeForNavigation = () => {
    navigatingRef.current = true;
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all">
        {/* Top announcement & emergency bar (smooth left-to-right marquee) */}
        <div className="w-full max-w-full bg-clinic-dark text-white text-xs sm:text-[13px] py-2 overflow-hidden marquee-wrapper border-b border-white/10">
          <div
            className="animate-marquee-right items-center"
            style={mobileMenuOpen ? { animationPlayState: 'paused' } : undefined}
          >
            <div className="flex items-center shrink-0">
              {[0, 1, 2].map((idx) => (
                <React.Fragment key={`track-a-${idx}`}>{announcementStrip}</React.Fragment>
              ))}
            </div>
            <div className="flex items-center shrink-0" aria-hidden="true">
              {[0, 1, 2].map((idx) => (
                <React.Fragment key={`track-b-${idx}`}>{announcementStrip}</React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Main navigation */}
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 lg:gap-3">
          
          {/* Brand logo & name */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap group">
            <Image
              src="/assets/logo.png"
              alt="Batool Clinic Logo"
              width={72}
              height={48}
              priority
              className="h-8 sm:h-11 w-auto object-contain rounded-lg shadow-sm group-hover:scale-105 transition-transform duration-200"
            />
            <span className="font-serif text-base sm:text-xl xl:text-2xl font-bold tracking-tight text-clinic-dark">
              Batool Clinic
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 whitespace-nowrap">
            {navLinks.map((link) => {
              const isActive = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  href={link.to}
                  className={`px-2 xl:px-3 py-2 rounded-xl text-[11px] xl:text-xs font-bold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-clinic-tint text-clinic-primary font-extrabold'
                      : 'text-gray-700 hover:text-clinic-primary hover:bg-gray-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action items */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href="tel:+918779622311"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 text-[11px] xl:text-xs font-semibold text-clinic-primary border border-clinic-light/60 hover:bg-clinic-tint/30 rounded-full whitespace-nowrap shrink-0 transition"
            >
              <Phone className="w-3.5 h-3.5 text-clinic-red shrink-0" />
              <span>+91 87796 22311</span>
            </a>

            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 xl:px-5 py-2 xl:py-2.5 text-xs xl:text-sm font-bold text-white bg-clinic-primary hover:bg-clinic-dark rounded-full shadow-md hover:shadow-lg whitespace-nowrap shrink-0 transition transform active:scale-95"
            >
              <Calendar className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-clinic-tint shrink-0" />
              <span className="sm:hidden">Book</span>
              <span className="hidden sm:inline">Book Appointment</span>
            </Link>

            {/* Mobile hamburger menu toggle */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl text-gray-700 hover:text-clinic-primary hover:bg-gray-100 shrink-0 transition"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-viewport locked mobile navigation menu (completely covers & freezes background page) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[100] lg:hidden bg-white flex flex-col h-[100dvh] w-full overflow-hidden animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          {/* Pinned top header inside drawer */}
          <div className="shrink-0 border-b border-gray-100 bg-white">
            <div className="bg-clinic-dark text-white text-xs py-2 px-3 flex items-center justify-center gap-2 text-center">
              <Clock className="w-3.5 h-3.5 text-clinic-light shrink-0" />
              <span className="truncate">
                OPD: <strong>9:30 AM – 2:00 PM</strong> &bull; <strong>4:30 PM – 9:00 PM</strong>
              </span>
            </div>

            <div className="px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
              <Link
                href="/"
                onClick={closeForNavigation}
                className="flex items-center gap-2 shrink-0 whitespace-nowrap"
              >
                <Image
                  src="/assets/logo.png"
                  alt="Batool Clinic Logo"
                  width={60}
                  height={40}
                  className="h-8 w-auto object-contain rounded-lg shadow-sm"
                />
                <span className="font-serif text-base sm:text-xl font-bold tracking-tight text-clinic-dark">
                  Batool Clinic
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-clinic-bg text-clinic-dark hover:bg-clinic-tint transition shrink-0"
                aria-label="Close navigation menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Independently scrollable menu items list */}
          <nav className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  href={link.to}
                  onClick={closeForNavigation}
                  className={`block px-4 py-3.5 rounded-xl text-base font-bold transition ${
                    isActive
                      ? 'bg-clinic-tint text-clinic-primary font-extrabold'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-clinic-primary'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Pinned bottom action buttons */}
          <div className="shrink-0 p-4 border-t border-gray-100 bg-clinic-bg/60 flex flex-col gap-2.5">
            <Link
              href="/book"
              onClick={closeForNavigation}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow text-center"
            >
              <Calendar className="w-4 h-4 text-clinic-tint shrink-0" />
              <span>Book Appointment Online</span>
            </Link>
            <a
              href="tel:+918779622311"
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-white text-clinic-primary border border-clinic-light/50 font-bold text-sm text-center"
            >
              <Phone className="w-4 h-4 text-clinic-red shrink-0" />
              <span>Call Clinic (+91 87796 22311)</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
