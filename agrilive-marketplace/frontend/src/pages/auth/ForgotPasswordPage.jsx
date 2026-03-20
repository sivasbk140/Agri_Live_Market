import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/auth';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const navigate = useNavigate();

  const sendOtp = useMutation({
    mutationFn: () => authApi.forgotPassword({ email }),
    onSuccess: () => { toast.success('OTP sent to your email'); setStep(2); },
    onError: () => toast.error('Failed to send OTP'),
  });

  const resetPassword = useMutation({
    mutationFn: () => authApi.resetPassword({ email, otp, newPassword }),
    onSuccess: () => {
      toast.success('Password reset successfully!');
      navigate('/login');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to reset password'),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl">🔐</span>
          <h1 className="text-2xl font-bold mt-3">Reset Password</h1>
          <p className="text-gray-500 text-sm mt-1">
            {step === 1 ? "Enter your email to receive an OTP" : "Enter the OTP and your new password"}
          </p>
        </div>

        <div className="card">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Email Address</label>
                <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com" />
              </div>
              <button className="btn-primary w-full" onClick={() => sendOtp.mutate()}
                disabled={!email || sendOtp.isPending}>
                {sendOtp.isPending ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">OTP</label>
                <input className="input tracking-widest text-center text-xl" maxLength={6}
                  value={otp} onChange={e => setOtp(e.target.value)} placeholder="• • • • • •" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">New Password</label>
                <input className="input" type="password" value={newPassword}
                  onChange={e => setNewPassword(e.target.value)} placeholder="Min. 8 characters" />
              </div>
              <button className="btn-primary w-full" onClick={() => resetPassword.mutate()}
                disabled={!otp || !newPassword || resetPassword.isPending}>
                {resetPassword.isPending ? 'Resetting...' : 'Reset Password'}
              </button>
              <button onClick={() => sendOtp.mutate()} disabled={sendOtp.isPending}
                className="text-sm text-primary-600 hover:underline w-full text-center">
                Resend OTP
              </button>
            </div>
          )}

          <p className="text-center text-sm text-gray-500 mt-5">
            <Link to="/login" className="text-primary-600 hover:underline">← Back to login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
