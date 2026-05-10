import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, ArrowRight, Clock, CheckCircle, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotificationSystem() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    initializeNotifications();
    fetchEventsForNotifications();
    
    const fetchInterval = setInterval(() => {
      fetchEventsForNotifications();
    }, 60000);
    
    return () => clearInterval(fetchInterval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const countdownInterval = setInterval(() => {
      updateCountdowns();
    }, 1000);
    return () => clearInterval(countdownInterval);
  }, []);

  const initializeNotifications = () => {
    try {
      const stored = localStorage.getItem('evently_notifications');
      const storedLastFetch = localStorage.getItem('evently_last_fetch');
      
      if (stored) {
        const parsed = JSON.parse(stored);
        setNotifications(parsed);
        setUnreadCount(parsed.filter(n => !n.seen).length);
      } else {
        const defaultNotifs = [
          {
            id: 'welcome',
            type: 'default',
            title: 'Welcome to Evently',
            message: 'Discover and book amazing events worldwide',
            timestamp: new Date().toISOString(),
            seen: false,
            dismissible: true
          },
          {
            id: 'explore',
            type: 'default',
            title: 'Explore worldwide events',
            message: 'Browse events across categories and locations',
            timestamp: new Date().toISOString(),
            seen: false,
            dismissible: true
          }
        ];
        setNotifications(defaultNotifs);
        setUnreadCount(2);
        localStorage.setItem('evently_notifications', JSON.stringify(defaultNotifs));
      }

      if (storedLastFetch) {
        setLastFetchTime(storedLastFetch);
      }
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  };

  const fetchEventsForNotifications = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const res = await fetch(`${apiUrl}/api/events/public`);
      const data = await res.json();

      if (data.success && data.events) {
        const currentTime = new Date();
        
        if (lastFetchTime) {
          const newEvents = data.events.filter(event => {
            const eventCreatedAt = new Date(event.createdAt);
            const lastFetch = new Date(lastFetchTime);
            return eventCreatedAt > lastFetch;
          });
          
          newEvents.forEach(event => {
            addNotification({
              id: `new-event-${event._id}`,
              type: 'new-event',
              title: 'New event added',
              message: event.title,
              timestamp: new Date().toISOString(),
              seen: false,
              dismissible: true,
              eventId: event._id
            });
          });
        }

        const newLastFetchTime = currentTime.toISOString();
        setLastFetchTime(newLastFetchTime);
        localStorage.setItem('evently_last_fetch', newLastFetchTime);
        
        if (user) {
          fetchBookedEvents();
        }
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchBookedEvents = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/payment/my-tickets`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!res.ok) {
        console.log('No tickets found or error fetching tickets');
        return;
      }
      
      const data = await res.json();

      if (data.success && data.tickets && data.tickets.length > 0) {
        processBookedEventNotifications(data.tickets);
      }
    } catch (error) {
      console.error('Error fetching booked tickets:', error);
    }
  };

  const processBookedEventNotifications = (tickets) => {
    const now = new Date();
    
    tickets.forEach(ticket => {
      if (!ticket.event) return;
      
      const event = ticket.event;
      const eventStart = new Date(event.startDate);
      const timeDiff = eventStart - now;
      const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
      const hoursDiff = timeDiff / (1000 * 60 * 60);

      if (daysDiff === 3 && hoursDiff <= 72 && hoursDiff > 47) {
        addNotification({
          id: `3days-${event._id}`,
          type: '3-days',
          title: '3 days to go for your event',
          message: event.title,
          timestamp: new Date().toISOString(),
          seen: false,
          dismissible: true,
          eventId: event._id
        });
      }

      if (hoursDiff <= 24 && hoursDiff > 0) {
        addNotification({
          id: `countdown-${event._id}`,
          type: 'countdown',
          title: 'Event starting soon',
          message: event.title,
          timestamp: new Date().toISOString(),
          seen: false,
          dismissible: false,
          pinned: true,
          eventId: event._id,
          eventStart: event.startDate
        });
      }

      if (timeDiff <= 0 && timeDiff > -3600000) {
        addNotification({
          id: `started-${event._id}`,
          type: 'started',
          title: 'Your event has started',
          message: event.title,
          timestamp: new Date().toISOString(),
          seen: false,
          dismissible: true,
          eventId: event._id
        });
        removeNotification(`countdown-${event._id}`);
      }
    });
  };

  const addNotification = (notification) => {
    setNotifications(prev => {
      const exists = prev.find(n => n.id === notification.id);
      if (exists) return prev;
      
      const updated = [notification, ...prev];
      localStorage.setItem('evently_notifications', JSON.stringify(updated));
      setUnreadCount(updated.filter(n => !n.seen).length);
      return updated;
    });
  };

  const removeNotification = (id) => {
    setNotifications(prev => {
      const updated = prev.filter(n => n.id !== id);
      localStorage.setItem('evently_notifications', JSON.stringify(updated));
      setUnreadCount(updated.filter(n => !n.seen).length);
      return updated;
    });
  };

  const markAsSeen = (id) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, seen: true } : n);
      localStorage.setItem('evently_notifications', JSON.stringify(updated));
      setUnreadCount(updated.filter(n => !n.seen).length);
      return updated;
    });
  };

  const markAllAsSeen = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, seen: true }));
      localStorage.setItem('evently_notifications', JSON.stringify(updated));
      setUnreadCount(0);
      return updated;
    });
  };

  const updateCountdowns = () => {
    setNotifications(prev => {
      const now = new Date();
      const updated = prev.filter(n => {
        if (n.type === 'countdown' && n.eventStart) {
          const timeDiff = new Date(n.eventStart) - now;
          if (timeDiff <= 0) {
            addNotification({
              id: `started-${n.eventId}`,
              type: 'started',
              title: 'Your event has started',
              message: n.message,
              timestamp: new Date().toISOString(),
              seen: false,
              dismissible: true,
              eventId: n.eventId
            });
            return false;
          }
        }
        return true;
      });
      
      if (updated.length !== prev.length) {
        localStorage.setItem('evently_notifications', JSON.stringify(updated));
        setUnreadCount(updated.filter(n => !n.seen).length);
      }
      
      return updated;
    });
  };

  const getCountdown = (eventStart) => {
    const now = new Date();
    const start = new Date(eventStart);
    const diff = start - now;

    if (diff <= 0) return '00:00:00';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleNotificationClick = (notification) => {
    markAsSeen(notification.id);
    if (notification.type === 'new-event') {
      setShowDropdown(false);
      navigate('/events');
    }
  };

  const handleExploreClick = () => {
    setShowDropdown(false);
    navigate('/events');
  };

  const pinnedNotifications = notifications.filter(n => n.pinned);
  const regularNotifications = notifications.filter(n => !n.pinned).sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 max-h-[600px] flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsSeen}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setShowDropdown(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto flex-1">
            {pinnedNotifications.map(notif => (
              <div
                key={notif.id}
                className="p-4 border-b border-gray-200 dark:border-gray-700 bg-indigo-50 dark:bg-indigo-900/20"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-800 rounded-lg flex-shrink-0">
                    <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{notif.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{notif.message}</p>
                    <div className="mt-2">
                      <div className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-mono text-lg font-semibold inline-block">
                        {getCountdown(notif.eventStart)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {regularNotifications.length === 0 && pinnedNotifications.length === 0 && (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No notifications yet</p>
              </div>
            )}

            {regularNotifications.map(notif => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-4 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                  !notif.seen ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${
                    notif.type === 'new-event' 
                      ? 'bg-green-100 dark:bg-green-800' 
                      : notif.type === '3-days'
                      ? 'bg-orange-100 dark:bg-orange-800'
                      : notif.type === 'started'
                      ? 'bg-red-100 dark:bg-red-800'
                      : 'bg-indigo-100 dark:bg-indigo-800'
                  }`}>
                    {notif.type === 'new-event' ? (
                      <Bell className="w-5 h-5 text-green-600 dark:text-green-400" />
                    ) : notif.type === '3-days' ? (
                      <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    ) : notif.type === 'started' ? (
                      <CheckCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 dark:text-white">{notif.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{notif.message}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {new Date(notif.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {notif.dismissible && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification(notif.id);
                          }}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors flex-shrink-0"
                        >
                          <X className="w-4 h-4 text-gray-500" />
                        </button>
                      )}
                    </div>
                    {notif.type === 'new-event' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExploreClick();
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Explore <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}