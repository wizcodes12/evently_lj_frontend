import React, { useState, useEffect } from 'react';
import { Users, Calendar, DollarSign, TrendingUp, CheckCircle, Clock, XCircle, Eye } from 'lucide-react';
import ExportButton from './Exportbutton';


export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingEventId, setRejectingEventId] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const [statsRes, eventsRes] = await Promise.all([
        fetch(`${apiUrl}/api/analytics/admin/dashboard`, {
          credentials: 'include'
        }),
        fetch(`${apiUrl}/api/events/organizer/my-events`, {
          credentials: 'include'
        })
      ]);

      const statsData = await statsRes.json();
      const eventsData = await eventsRes.json();

      if (statsData.success) {
        setStats(statsData.stats);
        setPayments(statsData.recentPayments || []);
      }

      if (eventsData.success) {
        setEvents(eventsData.events || []);
      } else {
        console.error('Error fetching events:', eventsData.message);
        alert('Failed to load events: ' + eventsData.message);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      alert('Failed to load dashboard data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (eventId) => {
    if (!window.confirm('Are you sure you want to approve this event?')) return;

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/events/${eventId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' })
      });

      const data = await res.json();
      if (data.success) {
        alert('Event approved successfully');
        fetchDashboardData();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error approving event:', error);
      alert('Error approving event');
    }
  };

  const handleRejectClick = (eventId) => {
    setRejectingEventId(eventId);
    setRejectionReason('');
  };

  const handleRejectSubmit = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/events/${rejectingEventId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'rejected',
          rejectionReason: rejectionReason.trim()
        })
      });

      const data = await res.json();
      if (data.success) {
        alert('Event rejected successfully');
        setRejectingEventId(null);
        setRejectionReason('');
        fetchDashboardData();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error rejecting event:', error);
      alert('Error rejecting event');
    }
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
    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Admin Dashboard</h1>
    <p className="text-gray-600 dark:text-gray-400">Manage your platform and monitor activities</p>
  </div>
  <ExportButton />   {/* ← add this */}
</div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stats.users?.total || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
              <div className="mt-3 flex items-center gap-4 text-xs">
                <span className="text-gray-600 dark:text-gray-400">Students: {stats.users?.students || 0}</span>
                <span className="text-gray-600 dark:text-gray-400">Organizers: {stats.users?.organizers || 0}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stats.events?.total || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Events</p>
              <div className="mt-3 flex items-center gap-4 text-xs">
                <span className="text-green-600 dark:text-green-400">Approved: {stats.events?.approved || 0}</span>
                <span className="text-orange-600 dark:text-orange-400">Pending: {stats.events?.pending || 0}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">₹{stats.revenue?.total?.toLocaleString() || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                Platform Commission: ₹{stats.revenue?.platformCommission?.toLocaleString() || 0}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stats.tickets?.sold || 0}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Tickets Sold</p>
              <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                Used: {stats.tickets?.used || 0} | Unused: {stats.tickets?.unused || 0}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200 dark:border-gray-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'events'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Events
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'payments'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Payments
          </button>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Events */}
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Events</h2>
              <div className="space-y-3">
                {events.slice(0, 5).map(event => (
                  <div key={event._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{event.title}</h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{event.eventType} • {event.organizerName}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      event.status === 'approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                      event.status === 'pending' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                      'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                    }`}>
                      {event.status}
                    </span>
                  </div>
                ))}
                {events.length === 0 && (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-4">No events yet</p>
                )}
              </div>
            </div>

            {/* Recent Payments */}
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Payments</h2>
              <div className="space-y-3">
                {payments.slice(0, 5).map(payment => (
                  <div key={payment._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{payment.event?.title}</h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{payment.user?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">₹{payment.amount}</p>
                      <p className="text-xs text-green-600 dark:text-green-400">+₹{payment.platformCommission?.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
                {payments.length === 0 && (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-4">No payments yet</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">All Events</h2>
            <div className="space-y-4">
              {events.map(event => (
                <div key={event._id} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">{event.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{event.eventType} • {event.category}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">By: {event.organizerName || 'Unknown'}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        event.status === 'approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        event.status === 'pending' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                        'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}>
                        {event.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm mt-3">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Price</p>
                        <p className="font-semibold text-gray-900 dark:text-white">₹{event.ticketPrice}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Sold</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{event.totalTicketsSold || 0}/{event.maxAttendees}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Revenue</p>
                        <p className="font-semibold text-gray-900 dark:text-white">₹{event.totalRevenue || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Commission</p>
                        <p className="font-semibold text-green-600 dark:text-green-400">₹{event.platformCommission || 0}</p>
                      </div>
                    </div>
                    {event.status === 'pending' && (
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => handleApprove(event._id)}
                          className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectClick(event._id)}
                          className="flex items-center gap-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}
                    {event.status === 'rejected' && event.rejectionReason && (
                      <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-sm font-semibold text-red-800 dark:text-red-300">Rejection Reason:</p>
                        <p className="text-sm text-red-700 dark:text-red-400 mt-1">{event.rejectionReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {events.length === 0 && (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">No events found</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Payment History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Payment ID</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Event</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">User</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Amount</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Commission</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(payment => (
                    <tr key={payment._id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 px-4 text-sm text-gray-900 dark:text-white font-mono">{payment.paymentId}</td>
                      <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">{payment.event?.title}</td>
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">{payment.user?.name}</td>
                      <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900 dark:text-white">₹{payment.amount}</td>
                      <td className="py-3 px-4 text-sm text-right font-semibold text-green-600 dark:text-green-400">₹{payment.platformCommission?.toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm text-center text-gray-600 dark:text-gray-400">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {payments.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-gray-500 dark:text-gray-400">No payments yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {rejectingEventId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-800">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Reject Event</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Please provide a reason for rejecting this event. This will be sent to the organizer.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white resize-none"
              rows="4"
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setRejectingEventId(null);
                  setRejectionReason('');
                }}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Reject Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}