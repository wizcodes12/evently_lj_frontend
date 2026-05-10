import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CreditCard, CheckCircle, Download } from 'lucide-react';

export default function PaymentSelectionModal({ orderData, onClose }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  const handleRazorpayPayment = async () => {
    setLoading(true);

    try {
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'EventHub',
        description: 'Event Ticket Purchase',
        order_id: orderData.id,
        handler: async function (response) {
          // Verify payment
          const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
          const verifyRes = await fetch(`${apiUrl}/api/payment/verify-payment`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          });

          const verifyData = await verifyRes.json();

          if (verifyData.success) {
            setReceiptData({
              ticketId: verifyData.ticket.ticketId,
              eventTitle: verifyData.ticket.eventTitle,
              quantity: verifyData.ticket.quantity,
              amount: verifyData.ticket.totalAmount,
              paymentId: response.razorpay_payment_id
            });
            setPaymentSuccess(true);
          } else {
            alert('Payment verification failed. Please contact support.');
            setLoading(false);
          }
        },
        prefill: {
          name: orderData.notes?.name || '',
          email: orderData.notes?.email || '',
          contact: orderData.notes?.contact || ''
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment initialization failed. Please try again.');
      setLoading(false);
    }
  };

  const handleDownloadReceipt = () => {
    // Generate a simple receipt (in production, get PDF from backend)
    const receiptText = `
EVENTHUB - PAYMENT RECEIPT
========================

Ticket ID: ${receiptData.ticketId}
Event: ${receiptData.eventTitle}
Quantity: ${receiptData.quantity}
Amount Paid: ₹${receiptData.amount}
Payment ID: ${receiptData.paymentId}
Date: ${new Date().toLocaleString()}

Thank you for your purchase!
    `;

    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${receiptData.ticketId}.txt`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handleGoToDashboard = () => {
    navigate('/student-dashboard');
    window.location.reload(); // Refresh to show new tickets
  };

  if (paymentSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800 p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
            <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Payment Successful!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your ticket has been confirmed and sent to your dashboard
          </p>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6 text-left">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Ticket ID:</span>
                <span className="font-mono font-semibold text-gray-900 dark:text-white">
                  {receiptData.ticketId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Event:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {receiptData.eventTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Quantity:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {receiptData.quantity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Amount Paid:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  ₹{receiptData.amount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleDownloadReceipt}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download Receipt
            </button>
            <button
              onClick={handleGoToDashboard}
              className="w-full px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Select Payment Method</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 dark:text-gray-400">Amount to Pay</span>
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  ₹{(orderData.amount / 100).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Order ID: {orderData.id}
              </p>
            </div>
          </div>

          <button
            onClick={handleRazorpayPayment}
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-xl transition-all font-semibold text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-6 h-6" />
                Pay with Razorpay
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-4">
            Secure payment powered by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
}