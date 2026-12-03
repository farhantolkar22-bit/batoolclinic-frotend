'use client';

import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  Phone,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { patientApi, setPatientToken } from '../lib/api';

export default function PatientAuthCard({ onSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'otp'
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP flow state
  const [otpSent, setOtpSent] = useState(false);
  const [needsRegistrationForOtp, setNeedsRegistrationForOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [infoMsg, setInfoMsg] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError(null);
    setInfoMsg(null);
    if (nextMode !== 'otp') {
      setOtpSent(false);
      setOtpCode('');
      setNeedsRegistrationForOtp(false);
    }
  };

  const completeAuth = (res) => {
    setPatientToken(res.token);
    if (typeof onSuccess === 'function') {
      onSuccess(res.patient, res.token);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const cleanEmail = email.trim();
    const cleanPass = password.trim();
    if (!cleanEmail || !cleanPass) {
      setError('Please enter your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await patientApi.login(cleanEmail, cleanPass);
      setLoading(false);
      if (!res?.ok) {
        setError(res?.error || 'Sign in failed. Please check your credentials.');
        return;
      }
      completeAuth(res);
    } catch (err) {
      setLoading(false);
      setError(err?.error || 'Unable to sign in right now. Please try again.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 letters).');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await patientApi.register({
        name: name.trim(),
        phone: cleanPhone,
        email: email.trim(),
        password: password.trim(),
      });
      setLoading(false);
      if (!res?.ok) {
        setError(res?.error || 'Could not create account.');
        return;
      }
      completeAuth(res);
    } catch (err) {
      setLoading(false);
      setError(err?.error || 'Registration failed. Please check your details and try again.');
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (needsRegistrationForOtp) {
      const cleanPhone = phone.replace(/\D/g, '').slice(-10);
      if (name.trim().length < 2) {
        setError('Please enter your full name to create your patient account.');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await patientApi.requestOtp({
        email: cleanEmail,
        ...(needsRegistrationForOtp
          ? { name: name.trim(), phone: phone.replace(/\D/g, '').slice(-10) }
          : {}),
      });
      setLoading(false);
      if (!res?.ok) {
        setError(res?.error || 'Could not send OTP email.');
        return;
      }
      setOtpSent(true);
      setInfoMsg(res.message || `6-digit verification code sent to ${cleanEmail}. Check inbox/spam.`);
    } catch (err) {
      setLoading(false);
      if (err?.data?.needsRegistration) {
        setNeedsRegistrationForOtp(true);
      }
      setError(err?.error || 'Could not send OTP right now. Please try password login.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(null);

    const digits = otpCode.replace(/\D/g, '').trim();
    if (!/^\d{6}$/.test(digits)) {
      setError('Please enter the 6-digit verification code from your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await patientApi.verifyOtp(email.trim(), digits);
      setLoading(false);
      if (!res?.ok) {
        setError(res?.error || 'OTP verification failed.');
        return;
      }
      completeAuth(res);
    } catch (err) {
      setLoading(false);
      setError(err?.error || 'Incorrect or expired verification code.');
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl p-5 sm:p-8 border border-gray-200/90 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-clinic-tint text-clinic-primary flex items-center justify-center mx-auto shadow-inner">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-clinic-dark">
          Patient Sign In Required to Book
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Sign in, register, or verify via Email OTP so we can confirm your appointment and notify Dr. Rahatwilkar securely.
        </p>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-clinic-bg p-1.5 rounded-2xl border border-gray-200 text-xs font-bold">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`py-2.5 px-2 rounded-xl transition text-center ${
            mode === 'login'
              ? 'bg-clinic-primary text-white shadow-sm'
              : 'text-gray-700 hover:bg-white'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`py-2.5 px-2 rounded-xl transition text-center ${
            mode === 'register'
              ? 'bg-clinic-primary text-white shadow-sm'
              : 'text-gray-700 hover:bg-white'
          }`}
        >
          Create Account
        </button>
        <button
          type="button"
          onClick={() => switchMode('otp')}
          className={`py-2.5 px-2 rounded-xl transition text-center ${
            mode === 'otp'
              ? 'bg-clinic-primary text-white shadow-sm'
              : 'text-gray-700 hover:bg-white'
          }`}
        >
          Email OTP
        </button>
      </div>

      {infoMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{infoMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* TAB 1: PASSWORD LOGIN */}
      {mode === 'login' && (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="patient-login-email" className="text-xs font-bold text-gray-700 block">
              Email Address
            </label>
            <div className="relative">
              <input
                id="patient-login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="patient-login-password" className="text-xs font-bold text-gray-700 block">
              Password
            </label>
            <div className="relative">
              <input
                id="patient-login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-9 pr-16 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold text-gray-600 hover:text-clinic-primary flex items-center gap-1"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{loading ? 'Signing In...' : 'Sign In & Continue Booking'}</span>
            <ArrowRight className="w-4 h-4 text-clinic-tint" />
          </button>

          <p className="text-center text-xs text-gray-500">
            New patient?{' '}
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="text-clinic-primary font-bold hover:underline"
            >
              Create Account
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => switchMode('otp')}
              className="text-clinic-primary font-bold hover:underline"
            >
              Login via Email OTP
            </button>
          </p>
        </form>
      )}

      {/* TAB 2: REGISTER ACCOUNT */}
      {mode === 'register' && (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="patient-reg-name" className="text-xs font-bold text-gray-700 block">
              Full Name <span className="text-clinic-red">*</span>
            </label>
            <div className="relative">
              <input
                id="patient-reg-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Patil"
                maxLength={80}
                className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="patient-reg-phone" className="text-xs font-bold text-gray-700 block">
              10-Digit Mobile Number <span className="text-clinic-red">*</span>
            </label>
            <div className="relative">
              <input
                id="patient-reg-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                maxLength={15}
                className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm font-mono focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="patient-reg-email" className="text-xs font-bold text-gray-700 block">
              Email Address <span className="text-clinic-red">*</span>
            </label>
            <div className="relative">
              <input
                id="patient-reg-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                maxLength={120}
                className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="patient-reg-password" className="text-xs font-bold text-gray-700 block">
              Password <span className="text-gray-400 font-normal">(min. 6 characters)</span>
            </label>
            <div className="relative">
              <input
                id="patient-reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full pl-9 pr-16 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold text-gray-600 hover:text-clinic-primary flex items-center gap-1"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{loading ? 'Creating Account...' : 'Create Account & Book Appointment'}</span>
            <ArrowRight className="w-4 h-4 text-clinic-tint" />
          </button>
        </form>
      )}

      {/* TAB 3: EMAIL OTP LOGIN */}
      {mode === 'otp' && (
        <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="patient-otp-email" className="text-xs font-bold text-gray-700 block">
              Email Address
            </label>
            <div className="relative">
              <input
                id="patient-otp-email"
                type="email"
                autoComplete="email"
                required
                disabled={otpSent}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none disabled:opacity-70"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          {!otpSent && needsRegistrationForOtp && (
            <div className="p-3.5 rounded-2xl bg-clinic-bg border border-clinic-light/40 space-y-3">
              <p className="text-[11px] font-semibold text-clinic-dark">
                First time here — enter your name &amp; mobile to complete setup with OTP:
              </p>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-base sm:text-sm outline-none focus:ring-2 focus:ring-clinic-primary"
              />
              <input
                type="tel"
                inputMode="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-Digit Mobile Number"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-base sm:text-sm font-mono outline-none focus:ring-2 focus:ring-clinic-primary"
              />
            </div>
          )}

          {otpSent && (
            <div className="space-y-1">
              <label htmlFor="patient-otp-code" className="text-xs font-bold text-gray-700 block">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <input
                  id="patient-otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  className="w-full pl-9 pr-3.5 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm font-mono tracking-widest focus:bg-white focus:ring-2 focus:ring-clinic-primary outline-none"
                />
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
              <div className="flex justify-between items-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setInfoMsg(null);
                  }}
                  className="text-xs text-gray-500 hover:text-clinic-primary font-semibold"
                >
                  Change Email
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleRequestOtp}
                  className="text-xs text-clinic-primary font-bold hover:underline"
                >
                  Resend Code
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-clinic-primary hover:bg-clinic-dark text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>
              {loading
                ? otpSent
                  ? 'Verifying...'
                  : 'Sending OTP...'
                : otpSent
                ? 'Verify OTP & Sign In'
                : 'Send 6-Digit Email OTP'}
            </span>
            <ArrowRight className="w-4 h-4 text-clinic-tint" />
          </button>
        </form>
      )}
    </div>
  );
}
