'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  RefreshCw,
  Phone,
  Mail,
  MessageCircle,
  User,
  Calendar,
  Eye,
  X,
  Users,
  Trash2
} from 'lucide-react';
import { adminApi, setAuthToken, clearAuthToken } from '../../../lib/api';
import AdminLoginView from '../../../components/AdminLoginView';
import AdminHeader from '../../../components/AdminHeader';
import PaginationControls from '../../../components/PaginationControls';

function PatientsDirectoryContent() {
  const searchParams = useSearchParams();
  const focusPhone = searchParams ? (searchParams.get('phone') || '') : '';

  const [token, setToken] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);

  const [patients, setPatients] = useState([]);
  const [totals, setTotals] = useState({ totalPatients: 0, totalBookings: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [confirmDeleteBookingId, setConfirmDeleteBookingId] = useState('');
  const [deletingBooking, setDeletingBooking] = useState(false);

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
      loadPatients('', 1, limit);
    }
  }, [token]);

  const loadPatients = async (searchText = query, nextPage = page, nextLimit = limit) => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getPatients(searchText, {
        page: nextPage,
        limit: nextLimit,
      });
      setLoading(false);
      if (!data.ok) {
        setError(data.error || 'Failed to load patient records.');
        return;
      }
      const list = data.patients || [];
      setPatients(list);
      setTotals({
        totalPatients: data.totalPatients || list.length,
        totalBookings: data.totalBookings || 0,
      });
      if (data.pagination) {
        setPagination(data.pagination);
        setPage(data.pagination.page);
      } else {
        setPagination({
          page: 1,
          limit: nextLimit,
          totalRecords: list.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        });
      }

      if (focusPhone && !selectedPatient) {
        const match = list.find((p) => String(p.phone) === String(focusPhone).slice(-10));
        if (match) setSelectedPatient(match);
      }
    } catch (err) {
      setLoading(false);
      if (err?.status === 401) {
        handleLogout();
        return;
      }
      setError('Connection error loading patient records.');
    }
  };

  const handleLogout = () => {
    setToken('');
    clearAuthToken();
    setPatients([]);
    setSelectedPatient(null);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadPatients(query.trim(), 1, limit);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    loadPatients(query.trim(), newPage, limit);
  };

  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
    loadPatients(query.trim(), 1, newLimit);
  };

  const handleDeleteBooking = async (bookingId) => {
    setDeletingBooking(true);
    setError(null);
    try {
      const res = await adminApi.deleteAppointment(bookingId);
      setDeletingBooking(false);
      if (res?.ok) {
        setConfirmDeleteBookingId('');
        setSelectedPatient((prev) => {
          if (!prev) return null;
          const remaining = (prev.bookings || []).filter((b) => b.id !== bookingId);
          if (remaining.length === 0) return null;
          return {
            ...prev,
            bookings: remaining,
            totalBookings: remaining.length,
          };
        });
        loadPatients(query.trim(), page, limit);
      } else {
        setError(res?.error || 'Could not delete appointment.');
      }
    } catch (err) {
      setDeletingBooking(false);
      setError(err?.error || 'Error deleting appointment.');
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
      </div>
    );
  }

  const withEmailCount = patients.filter((p) => Boolean(p.email)).length;
  const returningCount = patients.filter((p) => p.totalBookings > 1).length;

  return (
    <div className="py-4 sm:py-6 md:py-8 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {!token ? (
        <AdminLoginView onSuccess={(newToken) => setToken(newToken)} />
      ) : (
        <div className="space-y-5 sm:space-y-6">
          <AdminHeader onLogout={handleLogout} printLabel="Print Patient List" />

          {/* Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Total Patients</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-clinic-dark mt-1">
                {totals.totalPatients}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider">All Bookings</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700 mt-1">
                {totals.totalBookings}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-blue-700 font-bold uppercase tracking-wider">With Email</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-blue-700 mt-1">
                {withEmailCount}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-[11px] text-amber-700 font-bold uppercase tracking-wider">Returning Patients</div>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-amber-700 mt-1">
                {returningCount}
              </div>
            </div>
          </div>

          {/* Search & Refresh Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
            <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <input
                  type="text"
                  placeholder="Filter users by name, mobile, email, or booking ref..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-clinic-bg border border-gray-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-5 py-2.5 bg-clinic-primary hover:bg-clinic-dark text-white text-xs sm:text-sm font-bold rounded-xl transition whitespace-nowrap"
              >
                {loading ? 'Loading...' : 'Search Users'}
              </button>

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setPage(1);
                    loadPatients('', 1, limit);
                  }}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-xs font-bold rounded-xl"
                >
                  Clear
                </button>
              )}

              <button
                type="button"
                onClick={() => loadPatients(query.trim(), page, limit)}
                className="p-2.5 rounded-xl bg-clinic-tint hover:bg-clinic-light/50 text-clinic-dark transition"
                title="Refresh Patient Directory"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </form>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          {/* Patients Directory Table */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-clinic-primary" />
                <div>
                  <h2 className="font-serif font-bold text-lg text-clinic-dark">
                    Registered Patient / User Directory
                  </h2>
                  <p className="text-xs text-gray-500">
                    Complete contact details and booking history for all patients who booked appointments
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {loading ? (
                <div className="py-10 text-center text-xs text-gray-500">
                  Loading patient records...
                </div>
              ) : patients.length === 0 ? (
                <div className="py-10 text-center text-xs text-gray-500">
                  No patient records found yet.
                </div>
              ) : (
                patients.map((patient) => (
                  <div
                    key={patient.phone}
                    className="p-4 rounded-2xl border border-gray-200 bg-clinic-bg/40 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-gray-900 text-sm">{patient.name}</div>
                        <div className="text-[11px] text-gray-500">
                          First visit: {patient.firstVisitDate}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-clinic-tint text-clinic-primary text-[11px] font-bold whitespace-nowrap">
                        {patient.totalBookings} Total
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <a
                        href={`tel:+91${patient.phone}`}
                        className="font-mono font-semibold text-clinic-dark flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 text-clinic-primary" />
                        <span>+91 {patient.phone}</span>
                      </a>
                      {patient.email ? (
                        <div className="text-[11px] text-clinic-primary flex items-center gap-1.5 truncate">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{patient.email}</span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-gray-400">No email provided</div>
                      )}
                      <div className="text-[11px] text-gray-600 capitalize">
                        Age/Gender: {patient.age !== null ? `${patient.age} yrs` : '—'} &bull;{' '}
                        {patient.gender || '—'}
                      </div>
                      <div className="pt-1 text-[11px] text-gray-600 bg-white/80 px-3 py-2 rounded-xl border border-gray-200/70">
                        <span className="font-semibold text-clinic-dark">
                          Last ({patient.lastVisitDate}):{' '}
                        </span>
                        {patient.lastReason || 'General Consultation'}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={() => setSelectedPatient(patient)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-clinic-primary text-white font-bold text-xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Full Details</span>
                      </button>

                      {patient.patientWhatsAppUrl && (
                        <a
                          href={patient.patientWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}

                      {patient.email && (
                        <a
                          href={`mailto:${patient.email}`}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs transition"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email</span>
                        </a>
                      )}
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
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Contact (Phone &amp; Email)</th>
                    <th className="py-3 px-4">Age / Gender</th>
                    <th className="py-3 px-4">Bookings Summary</th>
                    <th className="py-3 px-4">Last Visit &amp; Reason</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="py-10 text-center text-gray-500">
                        Loading patient records...
                      </td>
                    </tr>
                  ) : patients.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-500">
                        No patient records found yet.
                      </td>
                    </tr>
                  ) : (
                    patients.map((patient) => (
                      <tr key={patient.phone} className="hover:bg-clinic-bg/40 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-gray-900 text-sm">{patient.name}</div>
                          <div className="text-[11px] text-gray-400">
                            First visit: {patient.firstVisitDate}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 space-y-0.5">
                          <div className="font-mono font-semibold text-gray-800 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-clinic-primary" />
                            <span>+91 {patient.phone}</span>
                          </div>
                          {patient.email ? (
                            <div className="text-[11px] text-clinic-primary flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span>{patient.email}</span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-gray-400">No email provided</div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-gray-700 capitalize">
                          {patient.age !== null ? `${patient.age} yrs` : '—'} &bull;{' '}
                          {patient.gender || '—'}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-bold text-clinic-dark">
                            {patient.totalBookings} Total
                          </div>
                          <div className="text-[10px] text-gray-500">
                            {patient.activeBookings} active &bull; {patient.completedVisits} done &bull;{' '}
                            {patient.cancelledBookings} cancelled
                          </div>
                        </td>

                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="font-semibold text-gray-800 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-clinic-primary" />
                            <span>{patient.lastVisitDate}</span>
                          </div>
                          <div className="text-[11px] text-gray-500 truncate mt-0.5">
                            {patient.lastReason || 'General Consultation'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedPatient(patient)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-xs whitespace-nowrap transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Full Details</span>
                            </button>

                            {patient.email && (
                              <a
                                href={`mailto:${patient.email}`}
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition"
                                title={`Email ${patient.email}`}
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                            )}

                            {patient.patientWhatsAppUrl && (
                              <a
                                href={patient.patientWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                                title="WhatsApp Patient"
                              >
                                <MessageCircle className="w-4 h-4" />
                              </a>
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
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              itemLabel="patients"
            />
          </div>
        </div>
      )}

      {/* Full Patient Details & Booking History Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl border border-gray-200 animate-fade-in">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-clinic-tint text-clinic-primary flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold text-clinic-dark">
                    {selectedPatient.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Complete Patient Profile &amp; Appointment History
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Personal Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-clinic-bg rounded-xl">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Mobile</div>
                <div className="font-mono font-bold text-clinic-dark mt-0.5">
                  +91 {selectedPatient.phone}
                </div>
              </div>
              <div className="p-3 bg-clinic-bg rounded-xl">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Email</div>
                <div className="font-semibold text-clinic-primary truncate mt-0.5">
                  {selectedPatient.email || 'Not provided'}
                </div>
              </div>
              <div className="p-3 bg-clinic-bg rounded-xl">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Age / Gender</div>
                <div className="font-semibold text-gray-800 capitalize mt-0.5">
                  {selectedPatient.age !== null ? `${selectedPatient.age} yrs` : '—'} /{' '}
                  {selectedPatient.gender || '—'}
                </div>
              </div>
              <div className="p-3 bg-clinic-bg rounded-xl">
                <div className="text-[10px] text-gray-500 font-bold uppercase">Total Bookings</div>
                <div className="font-bold text-clinic-dark mt-0.5">
                  {selectedPatient.totalBookings} ({selectedPatient.completedVisits} completed)
                </div>
              </div>
            </div>

            {/* Booking History Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                All Appointments ({selectedPatient.bookings.length})
              </h4>

              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-clinic-bg text-gray-500 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Date &amp; Session</th>
                      <th className="py-2.5 px-3">Token / Ref</th>
                      <th className="py-2.5 px-3">Reason / Complaint</th>
                      <th className="py-2.5 px-3">Source</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedPatient.bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-clinic-bg/40">
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-gray-800">{b.date}</div>
                          <div className="text-[10px] text-gray-500">
                            {b.session === 'evening' ? 'Evening OPD' : 'Morning OPD'}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono">
                          <span className="font-bold text-clinic-primary">#{b.tokenNumber}</span>
                          <div className="text-[10px] text-gray-500">{b.reference}</div>
                        </td>
                        <td className="py-2.5 px-3 text-gray-700 max-w-xs">
                          {b.reason || 'General Consultation'}
                        </td>
                        <td className="py-2.5 px-3 capitalize text-gray-500">{b.source}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              b.status === 'booked'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.status === 'completed'
                                ? 'bg-blue-100 text-blue-800'
                                : b.status === 'cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {confirmDeleteBookingId === b.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={deletingBooking}
                                onClick={() => handleDeleteBooking(b.id)}
                                className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold text-[10px]"
                              >
                                {deletingBooking ? '...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={deletingBooking}
                                onClick={() => setConfirmDeleteBookingId('')}
                                className="px-2 py-1 rounded-lg bg-gray-100 text-gray-700 font-bold text-[10px]"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteBookingId(b.id)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition"
                              title="Delete Appointment"
                              aria-label={`Delete appointment ${b.reference}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-gray-100">
              {selectedPatient.email && (
                <a
                  href={`mailto:${selectedPatient.email}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Email</span>
                </a>
              )}
              {selectedPatient.patientWhatsAppUrl && (
                <a
                  href={selectedPatient.patientWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Patient</span>
                </a>
              )}
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPatientsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[85vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-clinic-tint border-t-clinic-primary rounded-full animate-spin" />
        </div>
      }
    >
      <PatientsDirectoryContent />
    </Suspense>
  );
}
