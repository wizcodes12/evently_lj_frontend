import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Calendar, MapPin, Trash2, ShoppingBag, Users } from 'lucide-react';

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/wishlist`, {
        credentials: 'include'
      });
      const data = await res.json();

      if (data.success) {
        setWishlistItems(data.wishlistItems);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (itemId) => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/wishlist/${itemId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const data = await res.json();
      if (data.success) {
        fetchWishlist();
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const addToCart = async (eventId) => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/cart/add`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, quantity: 1 })
      });

      const data = await res.json();
      if (data.success) {
        alert('Added to My Picks!');
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to My Picks');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center pt-24">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <Heart className="w-10 h-10 text-red-500 fill-current" />
            My Wishlist
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'event' : 'events'} saved for later
          </p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full mb-6">
              <Heart className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8">Start saving events you love!</p>
            <button
              onClick={() => navigate('/student-dashboard/browse')}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-xl transition-all font-medium"
            >
              Browse Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map(item => (
              <div
                key={item._id}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-xl transition-all group"
              >
                {/* Event Image */}
                <div className="h-52 bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden">
                  {item.event.bannerImage ? (
                    <img
                      src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/${item.event.bannerImage}`}
                      alt={item.event.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Calendar className="w-16 h-16 text-white opacity-50" />
                    </div>
                  )}
                  
                  {/* Remove button */}
                  <button
                    onClick={() => removeFromWishlist(item._id)}
                    className="absolute top-4 right-4 p-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-all group/btn"
                  >
                    <Heart className="w-5 h-5 text-red-500 fill-current group-hover/btn:scale-110 transition-transform" />
                  </button>

                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-full text-xs font-semibold text-gray-900 dark:text-white shadow-lg">
                      {item.event.eventType}
                    </span>
                  </div>
                </div>

                {/* Event Details */}
                <div className="p-6">
                  <h3
                    onClick={() => navigate(`/event/${item.event._id}`)}
                    className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-1 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    {item.event.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {item.event.description}
                  </p>

                  <div className="space-y-2 mb-5">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>
                        {new Date(item.event.startDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>{item.event.locationType} {item.event.city && `• ${item.event.city}`}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>{item.event.availableTickets} tickets available</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Starting from</p>
                      <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        ₹{item.event.ticketPrice.toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => addToCart(item.event._id)}
                      disabled={item.event.availableTickets === 0}
                      className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Picks
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}