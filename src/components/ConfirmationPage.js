import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowLeft, CreditCard } from 'lucide-react';
import PaymentModal from './PaymentModal';
import BookingSuccessModal from './Bookingsuccessmodal';

export default function ConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { event, quantity } = location.state || {};

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [bookingResult, setBookingResult] = useState(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  if (!event || !quantity) {
    navigate('/student-dashboard/browse');
    return null;
  }

  const subtotal = event.ticketPrice * quantity;
  const platformFee = Math.round(subtotal * 0.05); // 5% platform fee
  const total = subtotal + platformFee;

  // Step 1: Create booking when "Proceed to Payment" is clicked
  const handleConfirmOrder = async () => {
    if (isCreatingOrder) return; // Prevent multiple clicks
    
    setIsCreatingOrder(true);
    
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      // Create booking
      const bookingRes = await fetch(`${apiUrl}/api/bookings/create`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event._id,
          quantity
        })
      });
      
      const bookingData = await bookingRes.json();
      
      if (bookingData.success) {
        // Store the booking ID for later use
        const booking = bookingData.booking;
        
        // Set order data for payment modal
        setOrderData({
          bookingId: booking._id, // This is the MongoDB _id
          orderId: booking._id, // Also store as orderId for PaymentModal compatibility
          displayBookingId: booking.bookingId, // This is the human-readable booking ID
          eventTitle: event.title,
          quantity: quantity,
          amount: total,
          userName: booking.userName || booking.name || 'Guest',
          userEmail: booking.userEmail || booking.email || '',
        });
        
        // Show payment modal
        setShowPaymentModal(true);
      } else {
        alert(bookingData.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to create booking. Please try again.');
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // Step 2: Handle payment success from PaymentModal
  const handlePaymentSuccess = async (paymentData) => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      // Prepare payment confirmation data
      const confirmPaymentData = {
        bookingId: orderData.bookingId, // Use the stored booking ID
        paymentId: paymentData.paymentId || 'PAY_' + Date.now(),
        paymentMethod: paymentData.paymentMethod || 'card',
        transactionId: paymentData.transactionId || 'TXN_' + Date.now()
      };

      console.log('Confirming payment with:', confirmPaymentData); // Debug log
      
      // Confirm payment
      const confirmRes = await fetch(`${apiUrl}/api/bookings/confirm-payment`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(confirmPaymentData)
      });
      
      const confirmData = await confirmRes.json();
      
      console.log('Payment confirmation response:', confirmData); // Debug log
      
      if (confirmData.success) {
        // Close payment modal
        setShowPaymentModal(false);
        
        // Set booking result and show success modal
        setBookingResult({
          _id: confirmData.booking._id,
          bookingId: confirmData.booking.bookingId,
          eventTitle: event.title,
          totalAmount: total,
          qrCode: confirmData.booking.qrCode || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${confirmData.booking.bookingId}`,
          userName: confirmData.booking.userName || orderData.userName,
          userEmail: confirmData.booking.userEmail || orderData.userEmail
        });
        
        setShowSuccessModal(true);
      } else {
        alert(confirmData.message || 'Payment confirmation failed');
        console.error('Payment confirmation failed:', confirmData);
      }
    } catch (error) {
      console.error('Payment confirmation error:', error);
      alert('Failed to confirm payment. Please contact support.');
    }
  };

  // Step 3: Download ticket PDF
  const handleDownloadPDF = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/bookings/${bookingResult._id}/download-ticket`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Ticket-${bookingResult.bookingId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        alert('Failed to download ticket');
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download ticket');
    }
  };

  // Step 4: Close success modal and navigate
  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    navigate('/student-dashboard/my-tickets');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-24 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Event</span>
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Confirm Your Order</h1>
          <p className="text-gray-600 dark:text-gray-400">Review your ticket details before payment</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Event Details Card */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Event Information</h2>

            {/* Event Image & Title */}
            <div className="flex gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-800">
              <div className="w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl overflow-hidden flex-shrink-0">
                {event.bannerImage ? (
                  <img
                    src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/${event.bannerImage}`}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Calendar className="w-12 h-12 text-white opacity-50" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{event.title}</h3>
                <span className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm font-medium">
                  {event.eventType}
                </span>
              </div>
            </div>

            {/* Event Details */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Date & Time</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(event.startDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {new Date(event.startDate).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                  <p className="font-medium text-gray-900 dark:text-white">{event.locationType}</p>
                  {event.city && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">{event.city}</p>
                  )}
                  {event.venue && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">{event.venue}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Tickets</p>
                  <p className="font-medium text-gray-900 dark:text-white">{quantity} Ticket{quantity > 1 ? 's' : ''}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary Card */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    Ticket Price × {quantity}
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₹{subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Platform Fee</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₹{platformFee.toLocaleString()}
                  </span>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                    <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      ₹{total.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleConfirmOrder}
                disabled={isCreatingOrder}
                className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-xl transition-all font-semibold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-5 h-5" />
                {isCreatingOrder ? 'Processing...' : 'Proceed to Payment'}
              </button>

              <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-4">
                By proceeding, you agree to our terms and conditions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && orderData && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          orderData={orderData}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* Booking Success Modal */}
      {showSuccessModal && bookingResult && (
        <BookingSuccessModal
          booking={bookingResult}
          onClose={handleCloseSuccessModal}
          onDownloadPDF={handleDownloadPDF}
        />
      )}
    </div>
  );
}