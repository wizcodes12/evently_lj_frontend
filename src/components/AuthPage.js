import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import PaymentModal from './PaymentModal';

function FormInput({ label, type, placeholder, value, onChange, error, required = false }) {
  const [showPassword, setShowPassword] = useState(false);
  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input 
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`w-full px-4 py-3 bg-white dark:bg-gray-800 border ${
            error ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
          } rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
        />
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && <p className="text-red-500 text-sm mt-1.5">{error}</p>}
    </div>
  );
}

function OTPModal({ email, onVerified, onClose }) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(apiUrl + '/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, otp })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Verification failed');
        setLoading(false);
        return;
      }

      if (window.showToast) {
        window.showToast(data.message || 'Account verified! Please login.', 'success');
      }
      onVerified();
    } catch (err) {
      console.error('OTP verification error:', err);
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(apiUrl + '/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (window.showToast) {
        window.showToast(data.message || 'New OTP sent!', res.ok ? 'success' : 'error');
      }
    } catch (err) {
      console.error('Resend OTP error:', err);
      if (window.showToast) {
        window.showToast('Failed to resend OTP', 'error');
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Verify Your Email</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          We've sent a 6-digit OTP to <span className="font-semibold text-indigo-600 dark:text-indigo-400">{email}</span>
        </p>

        <div className="mb-6">
          <input
            type="text"
            maxLength="6"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              setOtp(val);
              setError('');
            }}
            className="w-full px-4 py-4 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-center text-2xl tracking-widest placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        <div className="flex gap-3 mb-4">
          <button
            onClick={handleVerify}
            disabled={loading || !otp || otp.length !== 6}
            className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
          >
            Cancel
          </button>
        </div>

        <div className="text-center">
          <button
            onClick={handleResend}
            disabled={resending}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition disabled:opacity-50 font-medium"
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StudentForm({ onSignup }) {
  const [form, setForm] = useState({ 
    name: '', email: '', password: '', collegeName: '', 
    enrollmentNumber: '', course: '', year: '', phone: '', cityState: '' 
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email is invalid';
    if (!form.password || form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!form.collegeName.trim()) newErrors.collegeName = 'College name is required';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length === 0) {
      onSignup({ ...form, role: 'student' });
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <FormInput 
        label="Full Name" 
        type="text" 
        placeholder="John Doe" 
        value={form.name} 
        onChange={e=>setForm({...form,name:e.target.value})} 
        error={errors.name}
        required 
      />
      <FormInput 
        label="Email" 
        type="email" 
        placeholder="you@university.edu" 
        value={form.email} 
        onChange={e=>setForm({...form,email:e.target.value})} 
        error={errors.email}
        required 
      />
      <FormInput 
        label="Password" 
        type="password" 
        placeholder="••••••••" 
        value={form.password} 
        onChange={e=>setForm({...form,password:e.target.value})} 
        error={errors.password}
        required 
      />
      <FormInput 
        label="College Name" 
        type="text" 
        placeholder="Your University" 
        value={form.collegeName} 
        onChange={e=>setForm({...form,collegeName:e.target.value})} 
        error={errors.collegeName}
        required 
      />
      
      <div className="grid grid-cols-2 gap-4">
        <FormInput 
          label="Enrollment Number" 
          type="text" 
          placeholder="Enrollment ID" 
          value={form.enrollmentNumber} 
          onChange={e=>setForm({...form,enrollmentNumber:e.target.value})} 
        />
        <FormInput 
          label="Course / Dept" 
          type="text" 
          placeholder="Computer Science" 
          value={form.course} 
          onChange={e=>setForm({...form,course:e.target.value})} 
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput 
          label="Year" 
          type="text" 
          placeholder="1st Year" 
          value={form.year} 
          onChange={e=>setForm({...form,year:e.target.value})} 
        />
        <FormInput 
          label="Phone" 
          type="tel" 
          placeholder="+1 (555) 000-0000" 
          value={form.phone} 
          onChange={e=>setForm({...form,phone:e.target.value})} 
        />
      </div>

      <FormInput 
        label="City / State" 
        type="text" 
        placeholder="New York, NY" 
        value={form.cityState} 
        onChange={e=>setForm({...form,cityState:e.target.value})} 
      />

      <button 
        type="submit"
        className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 mt-6 hover:scale-105"
      >
        Create Student Account
      </button>
    </form>
  );
}

function OrganizerForm({ onSignup }) {
  const [form, setForm] = useState({ 
    name: '', email: '', password: '', phone: '', organizationType: '', 
    address: '', cityState: '', website: '', gstNumber: '', eventCategoryPreference: '' 
  });
  const [errors, setErrors] = useState({});
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Organization name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email is invalid';
    if (!form.password || form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!form.organizationType.trim()) newErrors.organizationType = 'Organization type is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required';
    return newErrors;
  };

  const handleProceedToPay = () => {
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      if (window.showToast) {
        window.showToast('Please fill all required fields before proceeding to payment', 'error');
      }
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (paymentData) => {
    console.log('✅ Payment successful:', paymentData);
    setPaymentConfirmed(true);
    setShowPaymentModal(false);
    
    if (window.showToast) {
      window.showToast('Payment successful! Now creating your account...', 'success');
    }
    
    // Automatically submit the form after payment success
    setTimeout(() => {
      const signupData = { 
        ...form, 
        role: 'organizer', 
        paymentConfirmed: true,
        paymentDetails: {
          orderId: paymentData.orderId,
          paymentId: paymentData.paymentId,
          amount: paymentData.amount,
          timestamp: new Date().toISOString()
        }
      };
      onSignup(signupData);
    }, 500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    if (!paymentConfirmed) {
      if (window.showToast) {
        window.showToast('Please complete the payment verification', 'error');
      }
      return;
    }
    onSignup({ ...form, role: 'organizer', paymentConfirmed: true });
  };

  const paymentOrderData = {
    orderId: `ORG-${Date.now()}`,
    eventTitle: 'Organizer Verification Fee',
    quantity: 1,
    amount: 500,
    userName: form.name || 'Organizer',
    userEmail: form.email || 'N/A',
    isVerificationPayment: true
  };

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <FormInput 
          label="Organization / Club Name" 
          type="text" 
          placeholder="Awesome Events Club" 
          value={form.name} 
          onChange={e=>setForm({...form,name:e.target.value})} 
          error={errors.name}
          required 
        />
        <FormInput 
          label="Email" 
          type="email" 
          placeholder="contact@organization.com" 
          value={form.email} 
          onChange={e=>setForm({...form,email:e.target.value})} 
          error={errors.email}
          required 
        />
        <FormInput 
          label="Password" 
          type="password" 
          placeholder="••••••••" 
          value={form.password} 
          onChange={e=>setForm({...form,password:e.target.value})} 
          error={errors.password}
          required 
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormInput 
            label="Phone" 
            type="tel" 
            placeholder="+1 (555) 000-0000" 
            value={form.phone} 
            onChange={e=>setForm({...form,phone:e.target.value})} 
            error={errors.phone}
            required 
          />
          <FormInput 
            label="Organization Type" 
            type="text" 
            placeholder="Club / Company / NGO" 
            value={form.organizationType} 
            onChange={e=>setForm({...form,organizationType:e.target.value})} 
            error={errors.organizationType}
            required 
          />
        </div>

        <FormInput 
          label="Address" 
          type="text" 
          placeholder="123 Main Street" 
          value={form.address} 
          onChange={e=>setForm({...form,address:e.target.value})} 
        />
        <FormInput 
          label="City / State" 
          type="text" 
          placeholder="New York, NY" 
          value={form.cityState} 
          onChange={e=>setForm({...form,cityState:e.target.value})} 
        />

        <div className="grid grid-cols-2 gap-4">
          <FormInput 
            label="Website / Social" 
            type="url" 
            placeholder="www.myorg.com" 
            value={form.website} 
            onChange={e=>setForm({...form,website:e.target.value})} 
          />
          <FormInput 
            label="GST Number (Optional)" 
            type="text" 
            placeholder="GST12345678" 
            value={form.gstNumber} 
            onChange={e=>setForm({...form,gstNumber:e.target.value})} 
          />
        </div>

        <FormInput 
          label="Event Category Preference" 
          type="text" 
          placeholder="Music, Sports, Tech, etc." 
          value={form.eventCategoryPreference} 
          onChange={e=>setForm({...form,eventCategoryPreference:e.target.value})} 
        />

        <div className="p-5 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900 dark:text-white font-semibold">Verification Fee</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">₹500 one-time payment to verify your organization</p>
            </div>
            <button 
              type="button" 
              onClick={handleProceedToPay}
              className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
                paymentConfirmed 
                  ? 'bg-green-600 text-white cursor-default' 
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:scale-105'
              }`}
              disabled={paymentConfirmed}
            >
              {paymentConfirmed ? '✓ Payment Confirmed' : 'Proceed to Pay'}
            </button>
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 mt-6 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105" 
          disabled={!paymentConfirmed}
        >
          {paymentConfirmed ? 'Create Organizer Account' : 'Complete Payment First'}
        </button>
      </form>

      {showPaymentModal && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          orderData={paymentOrderData}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
  );
}

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [signupTab, setSignupTab] = useState('student');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [otpModal, setOtpModal] = useState({ show: false, email: '' });
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSignup = async (payload) => {
    console.log('🚀 Starting signup process:', { 
      role: payload.role, 
      email: payload.email,
      paymentConfirmed: payload.paymentConfirmed 
    });
    
    setLoading(true);
    
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(apiUrl + '/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      console.log('📥 Signup response:', data);

      if (!res.ok) {
        if (window.showToast) {
          window.showToast(data.message || 'Signup failed', 'error');
        }
        setLoading(false);
        return;
      }

      if (window.showToast) {
        window.showToast(data.message || 'Account created! Please verify your email.', 'success');
      }

      // Show OTP modal for verification
      setOtpModal({ show: true, email: payload.email });
      setLoading(false);
    } catch (err) {
      console.error('❌ Signup error:', err);
      if (window.showToast) {
        window.showToast('Network error. Please check your connection.', 'error');
      }
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!loginForm.email) newErrors.email = 'Email is required';
    if (!loginForm.password) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(apiUrl + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(loginForm)
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.requiresVerification) {
          if (window.showToast) {
            window.showToast(data.message, 'warning');
          }
          setOtpModal({ show: true, email: loginForm.email });
          setLoading(false);
          return;
        }

        if (window.showToast) {
          window.showToast(data.message || 'Login failed', 'error');
        }
        setLoading(false);
        return;
      }

      if (data.token && data.user) {
        login(data.token, data.user);

        if (window.showToast) {
          window.showToast('Login successful! Redirecting...', 'success');
        }

        setTimeout(() => {
          if (data.user.role === 'organizer') {
            navigate('/organizer-dashboard', { replace: true });
          } else if (data.user.role === 'student') {
            navigate('/student-dashboard', { replace: true });
          } else if (data.user.role === 'admin') {
            navigate('/admin', { replace: true });
          } else {
            navigate('/', { replace: true });
          }
        }, 600);
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      if (window.showToast) {
        window.showToast('Network error. Please check your connection.', 'error');
      }
      setLoading(false);
    }
  };

  const handleOTPVerified = () => {
    setOtpModal({ show: false, email: '' });
    setTab('login');
    setLoginForm({ ...loginForm, email: otpModal.email });
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center py-24 px-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      <div className="container mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Info section */}
          <div className="hidden lg:block space-y-8">
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                Join the Community
              </h1>
              <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
                Whether you're looking for amazing events or organizing your own, Evently is your platform.
              </p>
            </div>

            <div className="space-y-6">
              {[
                { icon: '🎉', title: 'Discover Events', desc: 'Find events that match your interests' },
                { icon: '👥', title: 'Connect', desc: 'Meet like-minded students and organizers' },
                { icon: '🚀', title: 'Create Impact', desc: 'Organize events that matter' }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="text-4xl">{item.icon}</div>
                  <div>
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg">{item.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Right side - Auth forms */}
          <div className="w-full">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 md:p-10 shadow-2xl border border-gray-200 dark:border-gray-700">
              
              <div className="flex gap-4 mb-8 border-b border-gray-200 dark:border-gray-700">
                <button 
                  onClick={() => { setTab('login'); setErrors({}); }} 
                  className={`pb-4 px-2 font-semibold transition-all ${
                    tab === 'login' 
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' 
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setTab('signup'); setErrors({}); }} 
                  className={`pb-4 px-2 font-semibold transition-all ${
                    tab === 'signup' 
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' 
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {tab === 'login' && (
                <>
                  <div className="text-right mb-4">
                    <a 
                      href="/reset-password" 
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium transition"
                    >
                      Forgot Password?
                    </a>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-5">
                    <FormInput 
                      label="Email Address" 
                      type="email" 
                      placeholder="you@university.edu" 
                      value={loginForm.email} 
                      onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} 
                      error={errors.email}
                      required 
                    />
                    <FormInput 
                      label="Password" 
                      type="password" 
                      placeholder="••••••••" 
                      value={loginForm.password} 
                      onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} 
                      error={errors.password}
                      required 
                    />

                    <button 
                      type="submit" 
                      disabled={loading} 
                      className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 mt-6 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                    >
                      {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                    <div className="relative py-4">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">or</span>
                      </div>
                    </div>

                    <a 
                      href="/admin-login" 
                      className="w-full block py-3.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl text-center font-bold hover:shadow-lg hover:shadow-orange-500/30 transition-all duration-300 hover:scale-105"
                    >
                      🔑 Admin Login
                    </a>
                  </form>
                </>
              )}

              {tab === 'signup' && (
                <div>
                  <div className="flex gap-3 mb-8">
                    <button 
                      onClick={() => setSignupTab('student')} 
                      className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                        signupTab === 'student' 
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                    >
                      I'm a Student
                    </button>
                    <button 
                      onClick={() => setSignupTab('organizer')} 
                      className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                        signupTab === 'organizer' 
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                    >
                      I'm an Organizer
                    </button>
                  </div>

                  <div className="max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {signupTab === 'student' ? (
                      <StudentForm onSignup={handleSignup} />
                    ) : (
                      <OrganizerForm onSignup={handleSignup} />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {otpModal.show && (
        <OTPModal
          email={otpModal.email}
          onVerified={handleOTPVerified}
          onClose={() => setOtpModal({ show: false, email: '' })}
        />
      )}
    </div>
  );
}