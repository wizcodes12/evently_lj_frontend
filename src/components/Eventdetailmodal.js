import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, MapPin, Users, Clock, Tag, DollarSign } from 'lucide-react';

export default function EventDetailModal({ event, onClose, onRefresh }) {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  const handleProceed = () => {
    // Navigate to confirmation page with event data
    navigate('/confirmation', {
      state: {
        event,
        quantity
      }
    });
  };

  const totalPrice = event.ticketPrice * quantity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-5xl w-full border border-gray-200 dark:border-gray-800 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Event Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Left: Event Image */}
            <div className="h-96 lg:h-full bg-gradient-to-br from-indigo-500 to-purple-600 relative">
              {event.bannerImage ? (
                <img
                  src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/${event.bannerImage}`}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Calendar className="w-24 h-24 text-white opacity-50" />
                </div>
              )}
              <div className="absolute top-6 left-6">
                <span className="px-4 py-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-full text-sm font-semibold text-gray-900 dark:text-white shadow-lg">
                  {event.eventType}
                </span>
              </div>
            </div>

            {/* Right: Event Details */}
            <div className="p-8 flex flex-col">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  {event.title}
                </h1>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Date & Time</p>
                      <p className="text-base font-medium text-gray-900 dark:text-white">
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
                      <p className="text-base font-medium text-gray-900 dark:text-white">
                        {event.locationType}
                      </p>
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
                      <p className="text-sm text-gray-600 dark:text-gray-400">Availability</p>
                      <p className="text-base font-medium text-gray-900 dark:text-white">
                        {event.availableTickets} tickets available
                      </p>
                    </div>
                  </div>

                  {event.category && (
                    <div className="flex items-start gap-3">
                      <Tag className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Category</p>
                        <p className="text-base font-medium text-gray-900 dark:text-white">
                          {event.category}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">About this event</h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {event.description}
                  </p>
                </div>

                {/* Quantity Selector */}
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Number of Tickets
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity === 1}
                      className="w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-gray-900 dark:text-white"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        setQuantity(Math.min(Math.max(1, val), event.availableTickets));
                      }}
                      min="1"
                      max={event.availableTickets}
                      className="w-20 text-center px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-semibold"
                    />
                    <button
                      onClick={() => setQuantity(Math.min(event.availableTickets, quantity + 1))}
                      disabled={quantity >= event.availableTickets}
                      className="w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-gray-900 dark:text-white"
                    >
                      +
                    </button>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      (Max: {event.availableTickets})
                    </span>
                  </div>
                </div>
              </div>

              {/* Price & CTA */}
              <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Amount</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                        ₹{totalPrice.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        (₹{event.ticketPrice} × {quantity})
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleProceed}
                  disabled={event.availableTickets === 0}
                  className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-xl transition-all font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {event.availableTickets === 0 ? 'Sold Out' : 'Proceed to Buy'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}