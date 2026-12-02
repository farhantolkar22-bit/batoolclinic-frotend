'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Search,
  Plus,
  X,
  MessageCircle,
  RefreshCw,
  Mail,
  UserCheck
} from 'lucide-react';
import { adminApi, setAuthToken, clearAuthToken } from '../../lib/api';
import AdminLoginView from '../../components/AdminLoginView';
import AdminHeader from '../../components/AdminHeader';
import PaginationControls from '../../components/PaginationControls';

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);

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

  // Status Filter & Pagination
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false
  });

  useEffect(() => {
    let active = true;
    async function verifyTabSession() {
      try {
        localStorage.removeItem('batool_admin_token');
        const saved = sessionStorage.getItem('batool_admin_token');
        if (!saved) {
          clearAuthToken();
          if (active) setCheckingSession(false);
          return;
        }
        setAuthToken(saved);
        const res = await adminApi.getProfile();
        if (active && res?.ok) {
          setToken(saved);
        } else {
          clearAuthToken();
        }
      } catch {
        clearAuthToken();
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    verifyTabSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      loadAppointments();
    }
  }, [token, selectedDate, statusFilter, page, limit]);

  const handleLogout = () => {
    setToken('');
    clearAuthToken();
    setAppointments([]);
  };

  const loadAppointments = async () => {
    setDataLoading(true);
    setDataError(null);

    try {
      const data = await adminApi.getAppointments(selectedDate, {
        page,
        limit,
        status: statusFilter
      });
      setDataLoading(false);

      if (!data.ok) {
        setDataError(data.error || 'Failed to fetch appointments.');
        return;
      }

      setAppointments(data.appointments || []);
      setCounts(data.counts || { total: 0, booked: 0, completed: 0, cancelled: 0, noShow: 0 });
      if (data.pagination) {
        setPagination(data.pagination);
      }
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

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    setPage(1);
  };

  if (checkingSession) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {!token ? (
        <AdminLoginView onSuccess={(newToken) => setToken(newToken)} />
      ) : (
        <div className="space-y-6">
          <AdminHeader onLogout={handleLogout} printLabel="Print OPD Sheet" />

          {/* Controls & Quick Actions Bar */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-clinic-primary" />
                <span>OPD Date:</span>
              </span>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="px-3 py-2 bg-clinic-bg border border-gray-300 rounded-xl text-xs font-bold text-clinic-dark focus:ring-2 focus:ring-clinic-primary outline-none"
              />

              <button
                onClick={() => handleDateChange(new Date().toISOString().slice(0, 10))}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
              >
                Today
              </button>

              <button
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1);
                  handleDateChange(d.toISOString().slice(0, 10));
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

          {dataError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {dataError}
            </div>
          )}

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
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
            <form onSubmit={handleSearch} className="flex flex-wrap gap-2.5">
              <div className="relative flex-1 min-w-[220px]">
                <input
                  type="text"
                  placeholder="Search bookings by name, 10-digit mobile number, or reference..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-clinic-bg border border-gray-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="px-5 py-2.5 bg-clinic-tint hover:bg-clinic-light/60 text-clinic-dark text-xs sm:text-sm font-bold rounded-xl transition whitespace-nowrap"
              >
                {searching ? 'Searching...' : 'Search Patient'}
              </button>
              {searchResults && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchResults(null);
                    setSearchQuery('');
                  }}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap"
                >
                  Clear Results
                </button>
              )}
            </form>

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
                      <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 text-xs flex justify-between items-center gap-2">
                        <div>
                          <Link
                            href={`/admin/patients?phone=${encodeURIComponent(sr.phone)}`}
                            className="font-bold text-clinic-primary hover:underline"
                          >
                            {sr.name}
                          </Link>{' '}
                          &bull; +91 {sr.phone}
                        </div>
                        <div className="text-gray-500">
                          {sr.date} ({sr.reference}) &bull; <span className="font-bold capitalize">{sr.status}</span>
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
                  Showing {appointments.length} of {pagination.totalRecords} appointment{pagination.totalRecords === 1 ? '' : 's'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 bg-clinic-bg p-1 rounded-xl border border-gray-200 text-xs">
                {['all', 'booked', 'completed', 'cancelled', 'no-show'].map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg capitalize font-bold whitespace-nowrap transition ${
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
                  ) : appointments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-500 space-y-2">
                        <p className="font-semibold text-gray-600">No appointments found matching filter for {selectedDate}.</p>
                        <p className="text-[11px] text-gray-400">Click &quot;Add Walk-In Patient&quot; above to book an offline patient immediately.</p>
                      </td>
                    </tr>
                  ) : (
                    appointments.map((appt, idx) => (
                      <tr key={appt.id} className="hover:bg-clinic-bg/40 transition">
                        <td className="py-3.5 px-4">
                          <span className="w-7 h-7 rounded-lg bg-clinic-tint text-clinic-primary font-bold flex items-center justify-center font-serif text-xs shadow-sm">
                            #{appt.tokenNumber || idx + 1}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-bold text-clinic-dark text-xs uppercase tracking-wider">
                            {appt.session === 'evening' ? 'Evening OPD' : 'Morning OPD'}
                          </div>
                          <div className="text-[11px] text-gray-500 font-mono">
                            {appt.session === 'evening' ? '4:00 PM – 8:30 PM' : '9:30 AM – 2:00 PM'}
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono">
                            Ref: {appt.reference}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <Link
                            href={`/admin/patients?phone=${encodeURIComponent(appt.phone)}`}
                            className="font-bold text-gray-900 hover:text-clinic-primary hover:underline text-sm inline-block"
                          >
                            {appt.name}
                          </Link>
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

                        <td className="py-3.5 px-4 max-w-xs text-gray-600">
                          <div className="truncate">{appt.reason || '—'}</div>
                          {appt.source === 'walk-in' && (
                            <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              Walk-in
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                              appt.status === 'booked'
                                ? 'bg-emerald-100 text-emerald-800'
                                : appt.status === 'completed'
                                ? 'bg-blue-100 text-blue-800'
                                : appt.status === 'cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {appt.status}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              href={`/admin/patients?phone=${encodeURIComponent(appt.phone)}`}
                              className="p-1.5 rounded-lg bg-clinic-tint/70 hover:bg-clinic-tint text-clinic-primary transition"
                              title="View Full User Details"
                            >
                              <UserCheck className="w-4 h-4" />
                            </Link>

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
                                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[11px] whitespace-nowrap transition"
                                >
                                  Done
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(appt.id, 'no-show')}
                                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-lg text-[11px] whitespace-nowrap transition"
                                >
                                  No-show
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                                  className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[11px] whitespace-nowrap transition"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {appt.status === 'cancelled' && (
                              <button
                                onClick={() => handleStatusUpdate(appt.id, 'booked')}
                                className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg text-[11px] whitespace-nowrap transition"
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

            <PaginationControls
              pagination={pagination}
              onPageChange={(nextPage) => setPage(nextPage)}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
              itemLabel="bookings"
            />
          </div>
        </div>
      )}

      {/* Walk-In Modal */}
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
