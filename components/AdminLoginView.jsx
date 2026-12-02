'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { AlertCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { adminApi, setAuthToken } from '../lib/api';

export default function AdminLoginView({ onSuccess }) {
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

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

      setAuthToken(data.token);
      setShowPassword(false);
      if (passwordRef.current) passwordRef.current.value = '';
      onSuccess(data.token);
    } catch (err) {
      setLoginLoading(false);
      setLoginError(err?.error || 'Connection failure. Check if server is running.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4">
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
            <label htmlFor="admin-email" className="text-xs font-bold text-gray-700 block">
              Doctor Email
            </label>
            <input
              id="admin-email"
              ref={emailRef}
              type="email"
              name="email"
              autoComplete="username"
              placeholder="Enter doctor email"
              defaultValue=""
              required
              className="w-full px-4 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="text-xs font-bold text-gray-700 block">
              Doctor Password
            </label>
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
                className="w-full pl-4 pr-20 py-3 bg-clinic-bg border border-gray-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-clinic-primary outline-none"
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
  );
}
