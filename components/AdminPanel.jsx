'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Lock, 
  User, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Search, 
  Plus, 
  Printer, 
  LogOut, 
  Phone, 
  X,
  MessageCircle,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';
import { API_BASE_URL } from '../lib/api';

export default function AdminPanel({ isOpen, onClose }) {
  const [token, setToken] = useState('');
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard states
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [appointments, setAppointments] = useState([]);
  const [counts, setCounts] = useState({ total: 0, booked: 0, completed: 0, cancelled: 0, noShow: 0 });
  const [freeSlots, setFreeSlots] = useState(0);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState(null);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  // Walk-in modal
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInData, setWalkInData] = useState({ name: '', phone: '', startTime: '09:30', reason: '' });
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);

  // When modal is opened and token exists, load appointments
  useEffect(() => {
    if (isOpen && token) {
      loadAppointments();
    }
  }, [isOpen, token, selectedDate]);

  if (!isOpen) return null;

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
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      setLoginLoading(false);

      if (!data.ok) {
        setLoginError(data.error || 'Login failed. Please verify credentials.');
        return;
      }

      setToken(data.token);
      sessionStorage.setItem('batool_admin_token', data.token);
      setShowPassword(false);
      if (passwordRef.current) passwordRef.current.value = '';
    } catch {
      setLoginLoading(false);
      setLoginError('Connection failure. Check if server is running.');
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('batool_admin_token');
    setAppointments([]);
  };

  const loadAppointments = async () => {
    setDataLoading(true);
    setDataError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/appointments?date=${encodeURIComponent(selectedDate)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDataLoading(false);

      if (!data.ok) {
        if (res.status === 401) {
          handleLogout();
          return;
        }
        setDataError(data.error || 'Failed to fetch appointments.');
        return;
      }

      setAppointments(data.appointments || []);
      setCounts(data.counts || { total: 0, booked: 0, completed: 0, cancelled: 0, noShow: 0 });
      setFreeSlots(data.freeSlots || 0);
    } catch {
      setDataLoading(false);
      setDataError('Connection error loading schedule.');
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.ok) {
        loadAppointments();
      } else {
        alert(data.error || 'Status update failed.');
      }
    } catch {
      alert('Error updating status.');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchQuery.trim().length < 3) return;
    setSearching(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/search?q=${encodeURIComponent(searchQuery.trim())}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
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
      const res = await fetch(`${API_BASE_URL}/api/admin/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...walkInData,
          date: selectedDate
        })
      });
      const data = await res.json();
      setWalkInSubmitting(false);

      if (!data.ok) {
        alert(data.error || 'Could not add walk-in.');
        return;
      }

      setShowWalkInModal(false);
      setWalkInData({ name: '', phone: '', startTime: '09:30', reason: '' });
      loadAppointments();
    } catch {
      setWalkInSubmitting(false);
      alert('Connection error adding walk-in.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden">
        
        {/* Header Bar */}
        <div className="bg-clinic-dark text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-clinic-primary flex items-center justify-center text-clinic-tint font-bold text-sm">
              BC
            </span>
            <div>
              <h3 className="font-serif font-bold text-lg text-white">
                Batool Clinic &bull; Doctor &amp; Reception Portal
              </h3>
              <p className="text-xs text-clinic-tint/80">
                Dr. Mohammad Amanulla Rahatwilkar (M.B.B.S.)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                onClick={handleLogout}
                className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition flex items-center gap-1.5"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* LOGIN SCREEN IF NOT AUTHENTICATED */}
          {!token ? (
            <div className="max-w-md mx-auto py-10 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-clinic-tint text-clinic-primary rounded-2xl mx-auto flex items-center justify-center shadow-inner">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-serif font-bold text-clinic-dark">
                  Doctor &amp; Staff Login
                </h4>
                <p className="text-xs text-gray-500">
                  Please sign in with your clinic email and administrator password.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4 bg-clinic-bg p-6 rounded-2xl border border-gray-200">
                <div className="space-y-1">
                  <label htmlFor="panel-email" className="text-xs font-bold text-gray-700">Doctor Email</label>
                  <input
                    id="panel-email"
                    ref={emailRef}
                    type="email"
                    name="email"
                    autoComplete="username"
                    placeholder="Enter doctor email"
                    defaultValue=""
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="panel-password" className="text-xs font-bold text-gray-700">Password</label>
                  <div className="relative">
                    <input
                      id="panel-password"
                      ref={passwordRef}
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete="current-password"
                      placeholder="Enter password"
                      defaultValue=""
                      required
                      className="w-full pl-3.5 pr-20 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-gray-600 hover:text-clinic-primary hover:bg-clinic-tint/40 cursor-pointer transition select-none"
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
                  className="w-full py-3 rounded-xl bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow transition disabled:opacity-50"
                >
                  {loginLoading ? 'Signing in...' : 'Sign In to Dashboard'}
                </button>

                <p className="text-[11px] text-gray-400 text-center">
                  Protected with encrypted JWT token authentication.
                </p>
              </form>
            </div>
          ) : (
            /* ADMIN DASHBOARD */
            <div className="space-y-6">
              
              {/* Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-clinic-bg p-4 rounded-2xl border border-gray-200">
                
                {/* Date Picker */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-700">Date:</span>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-clinic-dark focus:ring-2 focus:ring-clinic-primary outline-none"
                  />
                  <button
                    onClick={loadAppointments}
                    className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-clinic-primary transition"
                    title="Refresh Schedule"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowWalkInModal(true)}
                    className="px-3 py-1.5 bg-clinic-primary hover:bg-clinic-dark text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Walk-In</span>
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-white hover:bg-gray-50 text-clinic-dark border border-gray-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-clinic-primary" />
                    <span className="hidden sm:inline">Print OPD</span>
                  </button>
                </div>

              </div>

              {/* Stats Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="text-[11px] text-gray-500 font-bold uppercase">Total Booked</div>
                  <div className="text-2xl font-bold font-serif text-clinic-dark mt-1">{counts.total}</div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="text-[11px] text-emerald-700 font-bold uppercase">Waiting</div>
                  <div className="text-2xl font-bold font-serif text-emerald-700 mt-1">{counts.booked}</div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="text-[11px] text-blue-700 font-bold uppercase">Completed</div>
                  <div className="text-2xl font-bold font-serif text-blue-700 mt-1">{counts.completed}</div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="text-[11px] text-rose-700 font-bold uppercase">Cancelled</div>
                  <div className="text-2xl font-bold font-serif text-rose-700 mt-1">{counts.cancelled}</div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm col-span-2 sm:col-span-1">
                  <div className="text-[11px] text-amber-700 font-bold uppercase">Free Slots</div>
                  <div className="text-2xl font-bold font-serif text-amber-700 mt-1">{freeSlots}</div>
                </div>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search past/upcoming patients by name, phone or reference code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-clinic-primary outline-none"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="px-4 py-2 bg-clinic-tint hover:bg-clinic-light/50 text-clinic-dark text-xs font-bold rounded-xl transition"
                >
                  {searching ? 'Searching...' : 'Search'}
                </button>
                {searchResults && (
                  <button
                    type="button"
                    onClick={() => { setSearchResults(null); setSearchQuery(''); }}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-xs font-bold rounded-xl"
                  >
                    Clear
                  </button>
                )}
              </form>

              {/* Search Results Display */}
              {searchResults && (
                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 space-y-2">
                  <div className="text-xs font-bold text-amber-900">Search Results ({searchResults.length}):</div>
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-gray-500">No matching patient records found.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {searchResults.map((sr, idx) => (
                        <div key={idx} className="bg-white p-2.5 rounded-lg border border-gray-200 text-xs flex justify-between items-center">
                          <div>
                            <span className="font-bold text-gray-900">{sr.name}</span> &bull; +91 {sr.phone} &bull; <span className="font-mono">{sr.reference}</span>
                          </div>
                          <span className="text-gray-500">{sr.date} at {sr.timeLabel} ({sr.status})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Patient Appointments Table */}
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-clinic-bg text-gray-500 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
                      <tr>
                        <th className="py-3 px-4">Token</th>
                        <th className="py-3 px-4">Time &bull; Ref</th>
                        <th className="py-3 px-4">Patient Details</th>
                        <th className="py-3 px-4">Reason</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {dataLoading ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-gray-500">
                            Loading schedule for {selectedDate}...
                          </td>
                        </tr>
                      ) : appointments.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-gray-500">
                            No appointments booked for {selectedDate}. Use "Add Walk-In" to schedule a patient manually.
                          </td>
                        </tr>
                      ) : (
                        appointments.map((appt) => (
                          <tr key={appt.id} className="hover:bg-clinic-bg/40 transition">
                            {/* Token */}
                            <td className="py-3 px-4">
                              <span className="w-7 h-7 rounded-lg bg-clinic-tint text-clinic-primary font-bold flex items-center justify-center font-serif text-sm">
                                #{appt.tokenNumber}
                              </span>
                            </td>

                            {/* Time & Ref */}
                            <td className="py-3 px-4">
                              <div className="font-bold text-clinic-dark">{appt.timeLabel}</div>
                              <div className="text-[10px] font-mono text-gray-400">{appt.reference}</div>
                            </td>

                            {/* Patient Info */}
                            <td className="py-3 px-4">
                              <div className="font-bold text-gray-900">{appt.name}</div>
                              <div className="text-[11px] text-gray-500 flex items-center gap-2">
                                <span>+91 {appt.phone}</span>
                                {appt.age && <span>&bull; {appt.age}y</span>}
                                {appt.gender && <span>&bull; {appt.gender}</span>}
                              </div>
                            </td>

                            {/* Reason */}
                            <td className="py-3 px-4 max-w-xs truncate text-gray-600">
                              {appt.reason || '—'}
                              {appt.source === 'walk-in' && (
                                <span className="ml-1 text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold">
                                  Walk-in
                                </span>
                              )}
                            </td>

                            {/* Status */}
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* WhatsApp patient button */}
                                {appt.patientWhatsAppUrl && (
                                  <a
                                    href={appt.patientWhatsAppUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                                    title="WhatsApp Patient"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                )}

                                {appt.status === 'booked' && (
                                  <>
                                    <button
                                      onClick={() => handleStatusUpdate(appt.id, 'completed')}
                                      className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded text-[10px] transition"
                                    >
                                      Done
                                    </button>
                                    <button
                                      onClick={() => handleStatusUpdate(appt.id, 'no-show')}
                                      className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded text-[10px] transition"
                                    >
                                      No-show
                                    </button>
                                    <button
                                      onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                                      className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded text-[10px] transition"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                )}

                                {appt.status === 'cancelled' && (
                                  <button
                                    onClick={() => handleStatusUpdate(appt.id, 'booked')}
                                    className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded text-[10px] transition"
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

        </div>

        {/* WALK-IN MODAL POPUP */}
        {showWalkInModal && (
          <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-gray-200">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="font-bold text-sm text-clinic-dark">Add Walk-In Patient</h4>
                <button onClick={() => setShowWalkInModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddWalkIn} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Patient Name *</label>
                  <input
                    type="text"
                    required
                    value={walkInData.name}
                    onChange={(e) => setWalkInData({ ...walkInData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    placeholder="10-digit number"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Consultation Time *</label>
                  <input
                    type="text"
                    required
                    value={walkInData.startTime}
                    onChange={(e) => setWalkInData({ ...walkInData, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none font-mono"
                    placeholder="e.g. 10:00 or 17:15"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Problem / Note</label>
                  <input
                    type="text"
                    value={walkInData.reason}
                    onChange={(e) => setWalkInData({ ...walkInData, reason: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                    placeholder="e.g. Suturing, Fever"
                  />
                </div>

                <button
                  type="submit"
                  disabled={walkInSubmitting}
                  className="w-full py-2 bg-clinic-primary text-white font-bold rounded-lg shadow hover:bg-clinic-dark transition mt-2"
                >
                  {walkInSubmitting ? 'Adding...' : 'Confirm Walk-In'}
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

