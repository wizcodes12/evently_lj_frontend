import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Ticket, DollarSign, TrendingUp, Download, QrCode, MapPin, Settings, Eye } from 'lucide-react';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const [statsRes, ticketsRes] = await Promise.all([
        fetch(`${apiUrl}/api/analytics/student/dashboard`, {
          credentials: 'include'
        }),
        fetch(`${apiUrl}/api/payment/my-tickets`, {
          credentials: 'include'
        })
      ]);

      const statsData = await statsRes.json();
      const ticketsData = await ticketsRes.json();

      if (statsData.success) {
        setStats(statsData.stats);
      }

      if (ticketsData.success) {
        setTickets(ticketsData.tickets);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadQR = (ticket) => {
    const link = document.createElement('a');
    link.href = ticket.qrCode;
    link.download = `ticket-${ticket.ticketId}.png`;
    link.click();
  };

  const handleViewQR = (ticket) => {
    setSelectedTicket(ticket);
    setShowQRModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">Welcome back! Here's your event overview</p>
          </div>
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 px-5 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium"
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                  <Ticket className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.totalTickets || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Tickets</p>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                  <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.upcomingEvents || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Upcoming Events</p>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">₹{stats.totalSpent?.toLocaleString() || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Spent</p>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.attendedEvents || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Events Attended</p>
            </div>
          </div>
        )}

        {/* My Tickets Section */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">My Tickets</h2>
              <p className="text-gray-600 dark:text-gray-400">View and manage your event tickets</p>
            </div>
            <button
              onClick={() => navigate('/student-dashboard/browse')}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all font-medium"
            >
              Browse Events
            </button>
          </div>

          {tickets.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full mb-6">
                <Ticket className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">No Tickets Yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8">Start exploring events and get your first ticket!</p>
              <button
                onClick={() => navigate('/student-dashboard/browse')}
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all font-medium"
              >
                Browse Events
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map(ticket => {
                const isUpcoming = ticket.event && new Date(ticket.event.startDate) > new Date();
                const isPast = ticket.event && new Date(ticket.event.endDate) < new Date();

                return (
                  <div key={ticket._id} className="border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:shadow-md transition-shadow bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{ticket.eventTitle}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            ticket.isUsed 
                              ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-400' 
                              : isUpcoming
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                          }`}>
                            {ticket.isUsed ? 'Used' : isUpcoming ? 'Upcoming' : 'Active'}
                          </span>
                        </div>
                        {ticket.event && (
                          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(ticket.event.startDate).toLocaleDateString('en-US', { 
                                weekday: 'short',
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{ticket.event.locationType} {ticket.event.city && `• ${ticket.event.city}`}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">₹{ticket.totalAmount.toLocaleString()}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Qty: {ticket.quantity}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Ticket ID</p>
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">{ticket.ticketId}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewQR(ticket)}
                          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors font-medium"
                        >
                          <Eye className="w-4 h-4" />
                          View QR
                        </button>
                        <button
                          onClick={() => handleDownloadQR(ticket)}
                          className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal */}
      {showQRModal && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800 p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedTicket.eventTitle}</h2>
              <p className="text-gray-600 dark:text-gray-400">Ticket ID: {selectedTicket.ticketId}</p>
            </div>

            <div className="bg-white p-6 rounded-xl mb-6 border border-gray-200">
              <img
                src={selectedTicket.qrCode}
                alt="QR Code"
                className="w-full h-auto"
              />
            </div>

            <div className="space-y-3 mb-6 text-sm bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Quantity:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{selectedTicket.quantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Amount Paid:</span>
                <span className="font-semibold text-gray-900 dark:text-white">₹{selectedTicket.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Status:</span>
                <span className={`font-semibold ${
                  selectedTicket.isUsed 
                    ? 'text-gray-600 dark:text-gray-400' 
                    : 'text-green-600 dark:text-green-400'
                }`}>
                  {selectedTicket.isUsed ? 'Used' : 'Valid'}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleDownloadQR(selectedTicket)}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download QR
              </button>
              <button
                onClick={() => setShowQRModal(false)}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}