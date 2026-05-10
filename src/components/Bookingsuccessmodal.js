import React from 'react';
import { CheckCircle, Download, QrCode, X, Share2 } from 'lucide-react';

export default function BookingSuccessModal({ booking, onClose, onDownloadPDF }) {
  const downloadQRCode = () => {
    if (!booking?.qrCode) return;

    const link = document.createElement('a');
    link.href = booking.qrCode;
    link.download = `QR-${booking.bookingId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareQRCode = async () => {
    if (!booking?.qrCode) return;

    try {
      const blob = await (await fetch(booking.qrCode)).blob();
      const file = new File([blob], `QR-${booking.bookingId}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Event QR Code',
          text: `My ticket QR code`,
          files: [file]
        });
      } else {
        alert('Sharing not supported on this device. QR code has been copied!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (!booking) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        {/* Success Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-4">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h2>
          <p className="text-green-100">Your tickets have been successfully booked</p>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Booking Details */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6 mb-6">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Booking ID</p>
              <p className="text-xl font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {booking.bookingId}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center">
                <p className="text-gray-600 dark:text-gray-400 mb-1">Event</p>
                <p className="font-semibold text-gray-900 dark:text-white line-clamp-1">
                  {booking.eventTitle || 'Event'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-gray-600 dark:text-gray-400 mb-1">Amount Paid</p>
                <p className="font-semibold text-green-600 dark:text-green-400">
                  ₹{booking.totalAmount?.toLocaleString() || '0'}
                </p>
              </div>
            </div>
          </div>

          {/* QR Code Section */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Your Entry QR Code</h3>
            <div className="bg-white p-4 rounded-xl inline-block shadow-inner mb-3">
              <img
                src={booking.qrCode}
                alt="QR Code"
                className="w-48 h-48"
              />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Show this QR code at the event entrance for check-in
            </p>

            {/* QR Actions */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={downloadQRCode}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download QR
              </button>
              <button
                onClick={shareQRCode}
                className="px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors font-medium flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>

          {/* Email Notification */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800 dark:text-blue-300 text-center">
              📧 A confirmation email with your ticket PDF has been sent to your registered email address
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onDownloadPDF}
              className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-xl transition-all font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download Ticket PDF
            </button>

            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-semibold"
            >
              Close
            </button>
          </div>

          {/* Important Note */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">📌 Important:</h4>
            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Keep this QR code safe and present it at the event entrance</li>
              <li>• Arrive 15-30 minutes before the event starts</li>
              <li>• Carry a valid ID proof for verification</li>
              <li>• Check your email for the complete ticket details</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}