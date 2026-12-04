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
  UserCheck,
  Trash2
} from 'lucide-react';
import { adminApi, setAuthToken, clearAuthToken } from '../../lib/api';
import { getISTDateISO, weekdayOfISO } from '../../lib/date';
import AdminLoginView from '../../components/AdminLoginView';
import AdminHeader from '../../components/AdminHeader';
import PaginationControls from '../../components/PaginationControls';

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);

  // Dashboard states ('all' shows every booking across dates immediately; 'upcoming' shows today+; 'single' filters one date)
  const [dateScope, setDateScope] = useState('all');
  const [selectedDate, setSelectedDate] = useState(() => getISTDateISO(0));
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
  const [walkInData, setWalkInData] = useState(() => {
    const d = getISTDateISO(0);
    return {
      name: '',
      phone: '',
      session: weekdayOfISO(d) === 5 ? 'evening' : 'morning',
      reason: '',
      date: d,
    };
  });
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);
  const [walkInError, setWalkInError] = useState(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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
  }, [token, dateScope, selectedDate, statusFilter, page, limit]);

  const handleLogout = () => {
    setToken('');
    clearAuthToken();
    setAppointments([]);
  };

  const loadAppointments = async () => {
    setDataLoading(true);
    setDataError(null);

    const dateParam = dateScope === 'single' ? selectedDate : dateScope;

    try {
      const data = await adminApi.getAppointments(dateParam, {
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
    setDataError(null);
    try {
      const data = await adminApi.updateStatus(id, newStatus);
      if (data.ok) {
        loadAppointments();
      } else {
        setDataError(data.error || 'Status update failed.');
      }
    } catch (err) {
      setDataError(err?.error || 'Error updating status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDataError(null);
    try {
      const data = await adminApi.deleteAppointment(deleteTarget.id);
      setDeleting(false);
      if (data.ok) {
        const deletedId = deleteTarget.id;
        setDeleteTarget(null);
        setSearchResults((prev) =>
          Array.isArray(prev) ? prev.filter((item) => item.id !== deletedId) : prev
        );
        loadAppointments();
      } else {
        setDataError(data.error || 'Could not delete appointment.');
      }
    } catch (err) {
      setDeleting(false);
      setDataError(err?.error || 'Error deleting appointment.');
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
    setWalkInError(null);
    setWalkInSubmitting(true);

    try {
      const data = await adminApi.createWalkIn({
        ...walkInData,
        date: walkInData.date || selectedDate || getISTDateISO(0),
      });
      setWalkInSubmitting(false);

      if (!data.ok) {
        setWalkInError(data.error || 'Could not add walk-in.');
        return;
      }

      setShowWalkInModal(false);
      setWalkInError(null);
      const resetDate = getISTDateISO(0);
      setWalkInData({
        name: '',
        phone: '',
        session: weekdayOfISO(resetDate) === 5 ? 'evening' : 'morning',
        reason: '',
        date: resetDate,
      });
      loadAppointments();
    } catch (err) {
      setWalkInSubmitting(false);
      setWalkInError(err?.error || 'Connection error adding walk-in.');
    }
  };

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    setDateScope('single');
    setPage(1);
  };

  const handleScopeChange = (nextScope) => {
    setDateScope(nextScope);
    setPage(1);
  };

  const todayISO = getISTDateISO(0);
  const tomorrowISO = getISTDateISO(1);
  const walkInDate = walkInData.date || todayISO;
  const isWalkInFriday = Boolean(walkInDate) && weekdayOfISO(walkInDate) === 5;
  const scheduleHeading =
    dateScope === 'all'
      ? 'All OPD Bookings (Latest First)'
      : dateScope === 'upcoming'
      ? 'Today & Upcoming OPD Bookings'
      : `OPD Schedule for ${selectedDate}`;

  if (checkingSession) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="py-4 sm:py-6 md:py-8 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {!token ? (
        <AdminLoginView onSuccess={(newToken) => setToken(newToken)} />
      ) : (
        <div className="space-y-5 sm:space-y-6">
          <AdminHeader onLogout={handleLogout} printLabel="Print OPD Sheet" />

          {/* Controls & Quick Actions Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              <div className="flex flex-wrap items-center gap-1.5 bg-clinic-bg p-1 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => handleScopeChange('all')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    dateScope === 'all'
                      ? 'bg-clinic-primary text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white'
                  }`}
                >
                  All Bookings
                </button>
                <button
                  type="button"
                  onClick={() => handleScopeChange('upcoming')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    dateScope === 'upcoming'
                      ? 'bg-clinic-primary text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white'
                  }`}
                >
                  Upcoming
                </button>
                <button
                  type="button"
                  onClick={() => handleDateChange(todayISO)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    dateScope === 'single' && selectedDate === todayISO
                      ? 'bg-clinic-primary text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleDateChange(tomorrowISO)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    dateScope === 'single' && selectedDate === tomorrowISO
                      ? 'bg-clinic-primary text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white'
                  }`}
                >
                  Tomorrow
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Calendar className="w-4 h-4 text-clinic-primary shrink-0" />
                <input
                  type="date"
                  aria-label="Filter OPD date"
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className={`flex-1 sm:w-auto px-3 py-2 bg-clinic-bg border rounded-xl text-base sm:text-xs font-bold text-clinic-dark focus:ring-2 focus:ring-clinic-primary outline-none ${
                    dateScope === 'single' ? 'border-clinic-primary ring-1 ring-clinic-primary/30' : 'border-gray-300'
                  }`}
                />

                <button
                  type="button"
                  onClick={loadAppointments}
                  className="p-2.5 rounded-xl bg-clinic-tint hover:bg-clinic-light/50 text-clinic-dark transition shrink-0"
                  title="Refresh Appointments"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="w-full lg:w-auto">
              <button
                onClick={() => {
                  setWalkInError(null);
                  setWalkInData((prev) => ({
                    ...prev,
                    date: dateScope === 'single' ? selectedDate : todayISO,
                  }));
                  setShowWalkInModal(true);
                }}
                className="w-full lg:w-auto px-4 py-2.5 bg-clinic-primary hover:bg-clinic-dark text-white text-xs sm:text-sm font-bold rounded-xl shadow transition flex items-center justify-center gap-2 whitespace-nowrap"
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
              <div className="relative flex-1 min-w-[200px]">
                <input
                  type="text"
                  placeholder="Search bookings by name, mobile, or reference..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-clinic-bg border border-gray-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="w-full sm:w-auto px-5 py-2.5 bg-clinic-tint hover:bg-clinic-light/60 text-clinic-dark text-xs sm:text-sm font-bold rounded-xl transition whitespace-nowrap"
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
                      <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 text-xs flex flex-wrap justify-between items-center gap-2">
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
                  {scheduleHeading}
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

            {/* Mobile Card List (Easy thumb management on phones) */}
            <div className="md:hidden space-y-3">
              {dataLoading ? (
                <div className="py-10 text-center text-xs text-gray-500">
                  Loading OPD bookings...
                </div>
              ) : appointments.length === 0 ? (
                <div className="py-10 text-center text-xs text-gray-500 space-y-2.5">
                  <p className="font-semibold text-gray-600">
                    {dateScope === 'single'
                      ? `No appointments found matching filter for ${selectedDate}.`
                      : 'No appointments found matching filter.'}
                  </p>
                  {dateScope !== 'all' && (
                    <button
                      type="button"
                      onClick={() => handleScopeChange('all')}
                      className="px-4 py-2 rounded-xl bg-clinic-tint text-clinic-primary font-bold text-xs"
                    >
                      View All Bookings Across All Dates
                    </button>
                  )}
                </div>
              ) : (
                appointments.map((appt, idx) => (
                  <div
                    key={appt.id}
                    className="p-4 rounded-2xl border border-gray-200 bg-clinic-bg/40 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-clinic-tint text-clinic-primary font-bold flex items-center justify-center font-serif text-sm shadow-sm shrink-0">
                          #{appt.tokenNumber || idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-clinic-dark text-xs uppercase tracking-wider flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-clinic-primary">{appt.date}</span>
                            <span>&bull;</span>
                            <span>{appt.session === 'evening' ? 'Evening OPD' : 'Morning OPD'}</span>
                          </div>
                          <div className="text-[11px] text-gray-500 font-mono">
                            {appt.session === 'evening' ? '4:30 PM – 9:00 PM' : '9:30 AM – 2:00 PM'} &bull; {appt.reference}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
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
                    </div>

                    <div className="space-y-1 text-xs">
                      <Link
                        href={`/admin/patients?phone=${encodeURIComponent(appt.phone)}`}
                        className="font-bold text-gray-900 hover:text-clinic-primary text-sm inline-block"
                      >
                        {appt.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-gray-600">
                        <a href={`tel:+91${appt.phone}`} className="font-mono font-semibold text-clinic-primary">
                          +91 {appt.phone}
                        </a>
                        {appt.age && <span>&bull; {appt.age}y</span>}
                        {appt.gender && <span className="capitalize">&bull; {appt.gender}</span>}
                      </div>
                      {appt.email && (
                        <div className="text-[11px] text-clinic-primary truncate">{appt.email}</div>
                      )}
                      <div className="pt-1 text-gray-700 bg-white/80 px-3 py-2 rounded-xl border border-gray-200/70">
                        <span className="font-semibold text-gray-500">Note: </span>
                        {appt.reason || 'General Consultation'}
                        {appt.source === 'walk-in' && (
                          <span className="ml-2 text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                            Walk-in
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Touch-friendly Actions */}
                    <div className="pt-1 space-y-2">
                      {appt.status === 'booked' && (
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => handleStatusUpdate(appt.id, 'completed')}
                            className="py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs transition"
                          >
                            Done
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(appt.id, 'no-show')}
                            className="py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-xl text-xs transition"
                          >
                            No-show
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                            className="py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs transition"
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      {appt.status === 'cancelled' && (
                        <button
                          onClick={() => handleStatusUpdate(appt.id, 'booked')}
                          className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs transition"
                        >
                          Restore Booking
                        </button>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/patients?phone=${encodeURIComponent(appt.phone)}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-clinic-tint/80 text-clinic-dark font-bold text-xs transition"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-clinic-primary" />
                          <span>Details</span>
                        </Link>
                        {appt.patientWhatsAppUrl && (
                          <a
                            href={appt.patientWhatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        )}
                        {appt.email && (
                          <a
                            href={`mailto:${appt.email}?subject=${encodeURIComponent(
                              `Batool Clinic Appointment #${appt.tokenNumber} (${appt.date})`
                            )}`}
                            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs transition"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Email</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(appt)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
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
                        Loading OPD bookings...
                      </td>
                    </tr>
                  ) : appointments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-500 space-y-2.5">
                        <p className="font-semibold text-gray-600">
                          {dateScope === 'single'
                            ? `No appointments found matching filter for ${selectedDate}.`
                            : 'No appointments found matching filter.'}
                        </p>
                        {dateScope !== 'all' ? (
                          <button
                            type="button"
                            onClick={() => handleScopeChange('all')}
                            className="px-4 py-2 rounded-xl bg-clinic-tint hover:bg-clinic-light/40 text-clinic-primary font-bold text-xs transition"
                          >
                            View All Bookings Across All Dates
                          </button>
                        ) : (
                          <p className="text-[11px] text-gray-400">Click &quot;Add Walk-In Patient&quot; above to book an offline patient immediately.</p>
                        )}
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
                          <div className="font-mono font-bold text-clinic-primary text-xs">
                            {appt.date}
                          </div>
                          <div className="font-bold text-clinic-dark text-[11px] uppercase tracking-wider mt-0.5">
                            {appt.session === 'evening' ? 'Evening OPD' : 'Morning OPD'}
                          </div>
                          <div className="text-[11px] text-gray-500 font-mono">
                            {appt.session === 'evening' ? '4:30 PM – 9:00 PM' : '9:30 AM – 2:00 PM'}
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

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(appt)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition"
                              title="Delete Appointment"
                              aria-label={`Delete appointment ${appt.reference}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-clinic-primary"
                  placeholder="e.g. Ramesh Patil"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  value={walkInData.phone}
                  onChange={(e) => setWalkInData({ ...walkInData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-clinic-primary"
                  placeholder="10-digit number"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">OPD Date *</label>
                <input
                  type="date"
                  required
                  value={walkInData.date || todayISO}
                  min={todayISO}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    const isFri = Boolean(nextDate) && weekdayOfISO(nextDate) === 5;
                    setWalkInData({
                      ...walkInData,
                      date: nextDate,
                      ...(isFri ? { session: 'evening' } : {}),
                    });
                  }}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-clinic-primary"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">OPD Session *</label>
                <select
                  value={isWalkInFriday ? 'evening' : (walkInData.session || 'morning')}
                  onChange={(e) => setWalkInData({ ...walkInData, session: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-clinic-primary bg-white"
                >
                  <option value="morning" disabled={isWalkInFriday}>
                    Morning OPD (9:30 AM – 2:00 PM • Mon–Sun, Excl. Fri){isWalkInFriday ? ' [Closed Friday]' : ''}
                  </option>
                  <option value="evening">Evening OPD (4:30 PM – 9:00 PM • Mon–Sun)</option>
                </select>
                {isWalkInFriday && (
                  <p className="text-[10px] text-clinic-primary mt-1 font-medium">
                    Fridays are open for Evening OPD (4:30 PM – 9:00 PM) only.
                  </p>
                )}
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Chief Complaint / Procedure</label>
                <input
                  type="text"
                  value={walkInData.reason}
                  onChange={(e) => setWalkInData({ ...walkInData, reason: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-clinic-primary"
                  placeholder="e.g. Suturing, Fever, Dressing"
                />
              </div>

              {walkInError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {walkInError}
                </div>
              )}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setWalkInError(null);
                    setShowWalkInModal(false);
                  }}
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

      {/* Delete Appointment Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-gray-200 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2 text-rose-700">
                <Trash2 className="w-5 h-5" />
                <h3 className="font-bold text-base font-serif">Delete Appointment?</h3>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-gray-600 space-y-2">
              <p>
                This will permanently remove the appointment record from Batool Clinic Portal:
              </p>
              <div className="p-3 rounded-xl bg-clinic-bg border border-gray-200 space-y-1">
                <div className="font-bold text-clinic-dark text-sm">{deleteTarget.name}</div>
                <div className="font-mono text-gray-600">
                  {deleteTarget.date} &bull; Token #{deleteTarget.tokenNumber} &bull; {deleteTarget.reference}
                </div>
              </div>
            </div>

            <div className="pt-2 flex gap-2 text-xs">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="w-1/2 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow transition disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
