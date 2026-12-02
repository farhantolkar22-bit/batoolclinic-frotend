'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Calendar, 
  Clock, 
  AlertCircle, 
  Search, 
  Plus, 
  Printer, 
  LogOut, 
  X,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Eye,
  EyeOff,
  Mail
} from 'lucide-react';
import { adminApi, apiClient } from '../../lib/api';

export default function AdminPage() {
  // Always require password to open - never auto-open directly
  const [token, setToken] = useState('');
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Clear any cached tokens on initial mount so password is always required
  useEffect(() => {
    try {
      localStorage.removeItem('batool_admin_token');
      sessionStorage.removeItem('batool_admin_token');
    } catch {}
  }, []);

  // Dashboard states
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [appointments, setAppointments] = useState([]);
  const [counts, setCounts] = useState({ total: 0, booked: 0, completed: 0, cancelled: 0, noShow: 0 });
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState(null);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  // Walk-in modal
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInData, setWalkInData] = useState({ name: '', phone: '', session: 'morning', reason: '' });
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);

  // Status Filter
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (token) {
      loadAppointments();
    }
  }, [token, selectedDate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);

    const email = String(emailRef.current?.value || '').trim();
    const password = String(passwordRef.current?.value || '').trim();

    if (!email || !password) {
      setLoginError('Please enter both doctor email and password.');
      return;
    }

    setLoginLoading(true);

    try {
      const data = await adminApi.login(email, password);
      setLoginLoading(false);

      if (!data.ok) {
        setLoginError(data.error || 'Login failed. Please verify credentials.');
        return;
      }

      setToken(data.token);
      sessionStorage.setItem('batool_admin_token', data.token);
      setShowPassword(false);
      if (passwordRef.current) passwordRef.current.value = '';
    } catch (err) {
      setLoginLoading(false);
      setLoginError(err?.error || 'Connection failure. Check if server is running.');
    }
  };

  const handleLogout = () => {
    setToken('');
    try {
      localStorage.removeItem('batool_admin_token');
      sessionStorage.removeItem('batool_admin_token');
    } catch {}
    setAppointments([]);
  };

  const loadAppointments = async () => {
    setDataLoading(true);
    setDataError(null);

    try {
      const data = await adminApi.getAppointments(selectedDate);
      setDataLoading(false);

      if (!data.ok) {
        setDataError(data.error || 'Failed to fetch appointments.');
        return;
      }

      setAppointments(data.appointments || []);
      setCounts(data.counts || { total: 0, booked: 0, completed: 0, cancelled: 0, noShow: 0 });
    } catch (err) {
      setDataLoading(false);
      if (err?.status === 401) {
        handleLogout();
        return;
      }
      setDataError('Connection error loading schedule.');
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const data = await adminApi.updateStatus(id, newStatus);
      if (data.ok) {
        loadAppointments();
      } else {
        alert(data.error || 'Status update failed.');
      }
    } catch (err) {
      alert(err?.error || 'Error updating status.');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchQuery.trim().length < 3) return;
    setSearching(true);

    try {
      const data = await adminApi.search(searchQuery.trim());
      setSearching(false);
      if (data.ok) {
        setSearchResults(data.results);
      }
    } catch {
      setSearching(false);
    }
  };

  const handleAddWalkIn = async (e) => {
    e.preventDefault();
    setWalkInSubmitting(true);

    try {
      const data = await adminApi.createWalkIn({
        ...walkInData,
        date: selectedDate,
      });
      setWalkInSubmitting(false);

      if (!data.ok) {
        alert(data.error || 'Could not add walk-in.');
        return;
      }

      setShowWalkInModal(false);
      setWalkInData({ name: '', phone: '', session: 'morning', reason: '' });
      loadAppointments();
    } catch (err) {
      setWalkInSubmitting(false);
      alert(err?.error || 'Connection error adding walk-in.');
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    if (statusFilter === 'all') return true;
    return appt.status === statusFilter;
  });

  return (
    <div className="py-8 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* =========================================================================
          IF NOT AUTHENTICATED: LOGIN SCREEN
          ========================================================================= */}
      {!token ? (
        <div className="min-h-[85vh] flex items-center justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-clinic-tint text-clinic-primary rounded-3xl mx-auto flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-8 h-8 text-clinic-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark">
              Doctor &amp; Staff Portal
            </h1>
            <p className="text-xs text-gray-500">
              Batool Clinic Administration &bull; Dr. Mohammad Amanulla Rahatwilkar
            </p>
          </div>

          <form onSubmit={handleLogin} className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="text-xs font-bold text-gray-700 block">Doctor Email</label>
              <input
                id="admin-email"
                ref={emailRef}
                type="email"
                name="email"
                autoComplete="username"
                placeholder="Enter doctor email"
                defaultValue=""
                required
                className="w-full px-4 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="text-xs font-bold text-gray-700 block">Doctor Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter password"
                  defaultValue=""
                  required
                  className="w-full pl-4 pr-20 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-gray-600 hover:text-clinic-primary hover:bg-clinic-tint/40 cursor-pointer transition select-none"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>Show</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 rounded-xl bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow-md transition disabled:opacity-50"
            >
              {loginLoading ? 'Authenticating...' : 'Sign In to Portal'}
            </button>

            <div className="pt-2 text-center text-xs text-gray-500">
              <Link href="/" className="text-clinic-primary hover:underline font-semibold">
                &larr; Return to Patient Website
              </Link>
            </div>
          </form>
          </div>
        </div>
      ) : (
        /* =========================================================================
            ADMIN DASHBOARD VIEW
            ========================================================================= */
        <div className="space-y-6">
          
          {/* Header Banner */}
          <div className="bg-clinic-dark text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl border border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-clinic-primary flex items-center justify-center text-clinic-tint font-bold text-xl flex-shrink-0 shadow-inner">
                BC
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif font-bold text-xl sm:text-2xl text-white">
                    Batool Clinic &bull; Doctor OPD Portal
                  </h1>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                    Active
                  </span>
                </div>
                <p className="text-xs text-clinic-tint mt-0.5">
                  Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.) &bull; Reg. 2020042955
                </p>
                <p className="text-[11px] text-gray-300">
                  Gandhi Chowk, Nagothane &bull; Phone: +91 87796 22311
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-center">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-2 border border-white/10"
              >
                <Printer className="w-3.5 h-3.5 text-clinic-light" />
                <span>Print OPD Sheet</span>
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold transition flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Controls & Quick Actions Bar */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-sm flex flex-wrap items-center justify-between gap-4">
            
            {/* Date Selector & Presets */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-clinic-primary" />
                <span>OPD Date:</span>
              </span>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 bg-clinic-bg border border-gray-300 rounded-xl text-xs font-bold text-clinic-dark focus:ring-2 focus:ring-clinic-primary outline-none"
              />

              <button
                onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
              >
                Today
              </button>

              <button
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1);
                  setSelectedDate(d.toISOString().slice(0, 10));
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
              >
                Tomorrow
              </button>

              <button
                onClick={loadAppointments}
                className="p-2 rounded-xl bg-clinic-tint hover:bg-clinic-light/50 text-clinic-dark transition"
                title="Refresh Appointments"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowWalkInModal(true)}
                className="px-4 py-2 bg-clinic-primary hover:bg-clinic-dark text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-clinic-tint" />
                <span>Add Walk-In Patient</span>
              </button>
            </div>

          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Total Booked</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark mt-1">
                {counts.total}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider">Waiting / Active</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700 mt-1">
                {counts.booked}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-blue-700 font-bold uppercase tracking-wider">Completed</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-blue-700 mt-1">
                {counts.completed}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-rose-700 font-bold uppercase tracking-wider">Cancelled</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-rose-700 mt-1">
                {counts.cancelled}
              </div>
            </div>
          </div>

          {/* Global Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search all patient records by name or 10-digit mobile number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-clinic-bg border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="px-5 py-2.5 bg-clinic-tint hover:bg-clinic-light/60 text-clinic-dark text-xs font-bold rounded-xl transition"
              >
                {searching ? 'Searching...' : 'Search Patient'}
              </button>
              {searchResults && (
                <button
                  type="button"
                  onClick={() => { setSearchResults(null); setSearchQuery(''); }}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-xs font-bold rounded-xl"
                >
                  Clear Results
                </button>
              )}
            </form>

            {/* Search Results Display */}
            {searchResults && (
              <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 space-y-2">
                <div className="text-xs font-bold text-amber-900">
                  Search Results ({searchResults.length} match{searchResults.length === 1 ? '' : 'es'} found):
                </div>
                {searchResults.length === 0 ? (
                  <p className="text-xs text-gray-500">No patient records match the search criteria.</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {searchResults.map((sr, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 text-xs flex justify-between items-center">
                        <div>
                          <span className="font-bold text-gray-900">{sr.name}</span> &bull; +91 {sr.phone}
                        </div>
                        <div className="text-gray-500">
                          {sr.date} at {sr.timeLabel} &bull; <span className="font-bold capitalize">{sr.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Table Filters & Header */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="font-serif font-bold text-lg text-clinic-dark">
                  OPD Schedule for {selectedDate}
                </h2>
                <p className="text-xs text-gray-500">
                  Showing {filteredAppointments.length} appointment{filteredAppointments.length === 1 ? '' : 's'}
                </p>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1.5 bg-clinic-bg p-1 rounded-xl border border-gray-200 text-xs">
                {['all', 'booked', 'completed', 'cancelled', 'no-show'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg capitalize font-bold transition ${
                      statusFilter === st
                        ? 'bg-clinic-primary text-white shadow-sm'
                        : 'text-gray-600 hover:text-clinic-dark'
                    }`}
                  >
                    {st === 'booked' ? 'Waiting' : st}
                  </button>
                ))}
              </div>
            </div>

            {/* Appointments Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-clinic-bg text-gray-500 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">OPD Session</th>
                    <th className="py-3 px-4">Patient Details</th>
                    <th className="py-3 px-4">Consultation Note</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {dataLoading ? (
                    <tr>
                      <td colSpan="6" className="py-10 text-center text-gray-500">
                        Loading OPD schedule for {selectedDate}...
                      </td>
                    </tr>
                  ) : filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-500 space-y-2">
                        <p className="font-semibold text-gray-600">No appointments found matching filter for {selectedDate}.</p>
                        <p className="text-[11px] text-gray-400">Click &quot;Add Walk-In Patient&quot; above to book an offline patient immediately.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((appt, idx) => (
                      <tr key={appt.id} className="hover:bg-clinic-bg/40 transition">
                        {/* Serial */}
                        <td className="py-3.5 px-4">
                          <span className="w-7 h-7 rounded-lg bg-clinic-tint text-clinic-primary font-bold flex items-center justify-center font-serif text-xs shadow-sm">
                            #{idx + 1}
                          </span>
                        </td>

                        {/* Session / Time */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-clinic-dark text-xs uppercase tracking-wider">
                            {appt.session === 'evening' ? 'Evening OPD' : 'Morning OPD'}
                          </div>
                          <div className="text-[11px] text-gray-500 font-mono">
                            {appt.session === 'evening' ? '4:00 PM – 8:30 PM' : '9:30 AM – 2:00 PM'}
                          </div>
                        </td>

                        {/* Patient Info */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-gray-900 text-sm">{appt.name}</div>
                          <div className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                            <span className="font-mono">+91 {appt.phone}</span>
                            {appt.age && <span>&bull; {appt.age}y</span>}
                            {appt.gender && <span>&bull; {appt.gender}</span>}
                          </div>
                          {appt.email && (
                            <div className="text-[11px] text-clinic-primary truncate mt-0.5">
                              {appt.email}
                            </div>
                          )}
                        </td>

                        {/* Reason */}
                        <td className="py-3.5 px-4 max-w-xs text-gray-600">
                          <div className="truncate">{appt.reason || '—'}</div>
                          {appt.source === 'walk-in' && (
                            <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              Walk-in
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            appt.status === 'booked'
                              ? 'bg-emerald-100 text-emerald-800'
                              : appt.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : appt.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {appt.status}
                          </span>
                        </td>

                        {/* Actions & WhatsApp */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Direct Email Patient Button */}
                            {appt.email && (
                              <a
                                href={`mailto:${appt.email}?subject=${encodeURIComponent(
                                  `Batool Clinic Appointment #${appt.tokenNumber} (${appt.date})`
                                )}`}
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition"
                                title={`Email ${appt.email}`}
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                            )}

                            {/* WhatsApp Patient Button */}
                            {appt.patientWhatsAppUrl && (
                              <a
                                href={appt.patientWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                                title="WhatsApp Patient"
                              >
                                <MessageCircle className="w-4 h-4" />
                              </a>
                            )}

                            {appt.status === 'booked' && (
                              <>
                                <button
                                  onClick={() => handleStatusUpdate(appt.id, 'completed')}
                                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[10px] transition"
                                >
                                  Done
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(appt.id, 'no-show')}
                                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-lg text-[10px] transition"
                                >
                                  No-show
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                                  className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[10px] transition"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {appt.status === 'cancelled' && (
                              <button
                                onClick={() => handleStatusUpdate(appt.id, 'booked')}
                                className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg text-[10px] transition"
                              >
                                Restore
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
          WALK-IN MODAL POPUP
          ========================================================================= */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-gray-200 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-clinic-dark font-serif">Add Walk-In Patient</h3>
              <button onClick={() => setShowWalkInModal(false)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddWalkIn} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Patient Full Name *</label>
                <input
                  type="text"
                  required
                  value={walkInData.name}
                  onChange={(e) => setWalkInData({ ...walkInData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-clinic-primary"
                  placeholder="e.g. Ramesh Patil"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={walkInData.phone}
                  onChange={(e) => setWalkInData({ ...walkInData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-clinic-primary"
                  placeholder="10-digit number"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">OPD Session *</label>
                <select
                  value={walkInData.session || 'morning'}
                  onChange={(e) => setWalkInData({ ...walkInData, session: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-clinic-primary bg-white"
                >
                  <option value="morning">Morning OPD (9:30 AM – 2:00 PM)</option>
                  <option value="evening">Evening OPD (4:00 PM – 8:30 PM)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Chief Complaint / Procedure</label>
                <input
                  type="text"
                  value={walkInData.reason}
                  onChange={(e) => setWalkInData({ ...walkInData, reason: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-clinic-primary"
                  placeholder="e.g. Suturing, Fever, Dressing"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="w-1/3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={walkInSubmitting}
                  className="flex-1 py-2.5 bg-clinic-primary text-white font-bold rounded-xl shadow hover:bg-clinic-dark transition"
                >
                  {walkInSubmitting ? 'Adding...' : 'Confirm Walk-In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
