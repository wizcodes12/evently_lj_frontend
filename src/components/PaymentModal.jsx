import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const RAZORPAY_KEY_ID = 'rzp_test_SYHsw6JBTUipJl';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PaymentModal({ isOpen, onClose, orderData, onSuccess }) {
  useEffect(() => {
    if (isOpen) loadRazorpayScript();
  }, [isOpen]);

  if (!isOpen || !orderData) return null;

  const handlePayment = async () => {
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      alert('Failed to load Razorpay. Check your internet connection.');
      return;
    }

    // Amount must be in paise (₹1 = 100 paise)
    const options = {
      key: RAZORPAY_KEY_ID,
      amount: orderData.amount * 100,      // e.g. ₹499 → 49900 paise
      currency: 'INR',
      name: 'Your App Name',               // ← replace with your brand
      description: orderData.eventTitle,
      image: '/logo.png',                  // ← replace with your logo URL

      // ── Prefill ──────────────────────────────────────────────────
      prefill: {
        name: orderData.userName,
        email: orderData.userEmail,
        contact: orderData.userPhone || '',
      },

      // ── Notes (visible in Razorpay dashboard) ────────────────────
      notes: {
        event: orderData.eventTitle,
        quantity: orderData.quantity,
      },

      // ── Theme ────────────────────────────────────────────────────
      theme: { color: '#4f46e5' },         // indigo-600 to match your UI

      // ── Handlers ─────────────────────────────────────────────────
      handler: function (response) {
        // Called on successful payment
        onSuccess({
          paymentMethod: 'razorpay',
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
          success: true,
        });
        onClose();
      },

      modal: {
        ondismiss: () => {
          // User closed the Razorpay modal without paying
          onClose();
        },
      },
    };

    const rzp = new window.Razorpay(options);

    // Handle payment failures reported by Razorpay
    rzp.on('payment.failed', function (response) {
      alert(`Payment failed: ${response.error.description}`);
      onClose();
    });

    rzp.open();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Complete Payment</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Order Summary */}
        <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
          <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex justify-between">
              <span>Event</span>
              <span className="font-semibold">{orderData.eventTitle}</span>
            </div>
            <div className="flex justify-between">
              <span>Quantity</span>
              <span>{orderData.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span>Name</span>
              <span>{orderData.userName}</span>
            </div>
            <div className="flex justify-between">
              <span>Email</span>
              <span>{orderData.userEmail}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-300 dark:border-gray-600 font-bold text-lg text-gray-900 dark:text-white">
              <span>Total</span>
              <span className="text-indigo-600">₹{orderData.amount}</span>
            </div>
          </div>
        </div>

        {/* Pay Button */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-center text-amber-600 dark:text-amber-400 font-medium">
            🧪 Test Mode — Use Razorpay test cards. No real money charged.
          </p>

          <button
            onClick={handlePayment}
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white py-3 rounded-lg font-semibold text-base transition-all duration-150 flex items-center justify-center gap-2"
          >
            Pay ₹{orderData.amount} with Razorpay
          </button>

          <p className="text-xs text-center text-gray-400">
            Secured by{' '}
            <span className="font-semibold text-[#072654]">Razorpay</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/*
  ─────────────────────────────────────────────────────────────
  TEST CARDS (use inside the Razorpay modal)
  ─────────────────────────────────────────────────────────────
  Success:  4111 1111 1111 1111  |  Any future MM/YY  |  Any CVV
  Failure:  4000 0000 0000 0002  |  Any future MM/YY  |  Any CVV
  UPI:      success@razorpay  (success) / failure@razorpay (failure)
  ─────────────────────────────────────────────────────────────

  IMPORTANT — Server-side verification (do this in your backend):
  After onSuccess fires, verify the payment signature using:

    const crypto = require('crypto');
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');
    const isValid = expectedSig === razorpay_signature;

  Never expose RAZORPAY_KEY_SECRET in frontend code.
  ─────────────────────────────────────────────────────────────
*/