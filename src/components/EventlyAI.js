import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, MessageCircle, Send, CheckCircle, XCircle } from 'lucide-react';

const EventlyAI = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResolvedPrompt, setShowResolvedPrompt] = useState(false);
  const messagesEndRef = useRef(null);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize chatbot with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = {
        id: Date.now(),
        type: 'bot',
        text: `Hi ${user?.name || 'there'}! 👋 I'm Evently AI, your personal assistant. How can I help you today?`,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, user]);

  // Role-based query buttons configuration
  const getQueryButtons = () => {
    if (!user) return [];

    if (user.role === 'student') {
      return [
        { id: 'upcoming-tickets', label: '🎟️ My Upcoming Tickets', action: 'fetchUpcomingTickets' },
        { id: 'download-ticket', label: '⬇️ Download Ticket', action: 'downloadTicket' },
        { id: 'request-refund', label: '💰 Request Refund', action: 'requestRefund' },
        { id: 'event-details', label: '📅 Event Details', action: 'eventDetails' },
        { id: 'payment-issues', label: '💳 Payment Issues', action: 'paymentIssues' },
        { id: 'contact-support', label: '💬 Contact Support', action: 'contactSupport' }
      ];
    }

    if (user.role === 'organizer') {
      return [
        { id: 'my-events', label: '🎪 My Events', action: 'fetchMyEvents' },
        { id: 'ticket-sales', label: '📊 Ticket Sales Summary', action: 'ticketSales' },
        { id: 'scan-help', label: '📱 Scan Tickets Help', action: 'scanHelp' },
        { id: 'refund-policy', label: '📋 Refund Policy', action: 'refundPolicy' },
        { id: 'payout-status', label: '💵 Payout Status', action: 'payoutStatus' },
        { id: 'admin-support', label: '🛠️ Contact Admin Support', action: 'adminSupport' }
      ];
    }

    return [];
  };

  // Add message to chat
  const addMessage = (text, type = 'bot') => {
    const newMessage = {
      id: Date.now() + Math.random(),
      type,
      text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  // Handle query button click
  const handleQueryClick = async (button) => {
    // Add user's query to chat
    addMessage(button.label, 'user');
    setLoading(true);

    try {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 800));

      // Route to appropriate handler based on action
      const response = await handleAction(button.action);
      addMessage(response, 'bot');

      // Show resolution prompt after response
      setShowResolvedPrompt(true);
    } catch (error) {
      addMessage('Sorry, I encountered an error. Please try again or contact support.', 'bot');
    } finally {
      setLoading(false);
    }
  };

  // Handle different actions based on query type
  const handleAction = async (action) => {
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

    switch (action) {
      case 'fetchUpcomingTickets':
        try {
          const res = await fetch(`${apiUrl}/api/tickets/my-tickets`, {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
          });
          const data = await res.json();
          
          if (data.tickets && data.tickets.length > 0) {
            const upcomingTickets = data.tickets.filter(t => 
              new Date(t.eventDate) > new Date() && t.status === 'confirmed'
            );
            
            if (upcomingTickets.length === 0) {
              return "You don't have any upcoming tickets at the moment. Browse events to book your next experience! 🎉";
            }
            
            return `You have ${upcomingTickets.length} upcoming ticket${upcomingTickets.length > 1 ? 's' : ''}:\n\n` +
              upcomingTickets.slice(0, 3).map((t, i) => 
                `${i + 1}. ${t.eventName}\n   📅 ${new Date(t.eventDate).toLocaleDateString()}\n   🎫 Ticket #${t.ticketId}`
              ).join('\n\n') +
              (upcomingTickets.length > 3 ? `\n\n...and ${upcomingTickets.length - 3} more. Check your dashboard for full details!` : '');
          }
          return "You don't have any tickets yet. Explore our amazing events! 🎊";
        } catch (error) {
          return "I couldn't fetch your tickets right now. Please check your Student Dashboard for the latest information.";
        }

      case 'downloadTicket':
        return "To download your ticket:\n\n1. Go to your Student Dashboard\n2. Find the event in 'My Tickets'\n3. Click the 'Download' button\n\nYour ticket will be saved as a PDF with QR code for easy check-in! 📥";

      case 'requestRefund':
        return "To request a refund:\n\n1. Navigate to Student Dashboard → My Tickets\n2. Select the ticket you want to refund\n3. Click 'Request Refund'\n4. Fill out the refund form\n\n⏱️ Refunds are processed within 5-7 business days. Note: Refund policies vary by event.";

      case 'eventDetails':
        return "To view detailed event information:\n\n1. Browse Events from the navigation menu\n2. Click on any event card\n3. You'll see full details including venue, timings, pricing, and description\n\nYou can also bookmark events to get notified about updates! 🔖";

      case 'paymentIssues':
        return "If you're experiencing payment issues:\n\n✅ Check your card details are correct\n✅ Ensure sufficient balance\n✅ Try a different payment method\n✅ Clear browser cache\n\nStill facing issues? Contact support at support@evently.com or use the 'Contact Support' option below.";

      case 'contactSupport':
        return "Need help? Reach out to our support team:\n\n📧 Email: support@evently.com\n📱 Phone: +1 (555) 123-4567\n⏰ Hours: Mon-Fri 9AM-6PM EST\n\nOr submit a ticket through Settings → Help & Support. We typically respond within 24 hours! 🤝";

      case 'fetchMyEvents':
        try {
          const res = await fetch(`${apiUrl}/api/events/organizer/my-events`, {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
          });
          const data = await res.json();
          
          if (data.events && data.events.length > 0) {
            return `You're organizing ${data.events.length} event${data.events.length > 1 ? 's' : ''}:\n\n` +
              data.events.slice(0, 3).map((e, i) => 
                `${i + 1}. ${e.title}\n   📅 ${new Date(e.date).toLocaleDateString()}\n   🎫 ${e.ticketsSold || 0}/${e.totalTickets} tickets sold`
              ).join('\n\n') +
              (data.events.length > 3 ? `\n\n...and ${data.events.length - 3} more. Check your Organizer Dashboard!` : '');
          }
          return "You haven't created any events yet. Start by clicking 'Create Event' in your dashboard! 🎪";
        } catch (error) {
          return "I couldn't fetch your events right now. Please check your Organizer Dashboard.";
        }

      case 'ticketSales':
        return "View your ticket sales:\n\n1. Go to Organizer Dashboard\n2. Click on any event card\n3. View detailed analytics including:\n   • Total tickets sold\n   • Revenue generated\n   • Sales by date\n   • Attendance stats\n\nYou can also export sales data as CSV for record-keeping! 📈";

      case 'scanHelp':
        return "To scan tickets at your event:\n\n1. Go to Organizer Dashboard\n2. Click 'Scan Tickets' button\n3. Allow camera permissions\n4. Point camera at attendee's QR code\n5. System validates and marks ticket as used\n\n💡 Tip: Keep your phone steady and ensure good lighting for best results!";

      case 'refundPolicy':
        return "Refund Policy for Organizers:\n\n• You can approve/deny refund requests from your dashboard\n• Refunds must be processed within 48 hours\n• Platform fee is non-refundable\n• Custom refund policies can be set per event\n• Automated refunds for cancelled events\n\nFor more details, check the Organizer Guide in your dashboard.";

      case 'payoutStatus':
        return "Check your payout status:\n\n1. Go to Organizer Dashboard → Payouts\n2. View pending and completed payouts\n\n💵 Payout Schedule:\n• Processed every Monday\n• 7-day holding period after event\n• Direct deposit to registered account\n\nMissing a payout? Contact admin support for assistance.";

      case 'adminSupport':
        return "Need admin assistance?\n\n📧 Email: admin@evently.com\n📱 Priority Line: +1 (555) 123-4500\n⏰ Available: 24/7 for urgent issues\n\nFor non-urgent matters:\n• Use the Help section in your dashboard\n• Submit a support ticket\n• Check Organizer Documentation\n\nWe're here to help! 🛠️";

      default:
        return "I'm not sure how to help with that yet. Please select another option or contact support.";
    }
  };

  // Handle resolution response
  const handleResolutionResponse = (resolved) => {
    setShowResolvedPrompt(false);
    
    if (resolved) {
      addMessage("Great! I'm happy I could help. Have a wonderful day! 😊✨", 'bot');
      // Reset after a delay
      setTimeout(() => {
        setMessages([]);
      }, 3000);
    } else {
      addMessage("No problem! Let me know what else I can help you with:", 'bot');
    }
  };

  // Close chatbot
  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setMessages([]);
      setShowResolvedPrompt(false);
    }, 300);
  };

  if (!user) return null;

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full p-4 shadow-2xl hover:shadow-indigo-500/50 hover:scale-110 transition-all duration-300 z-50 group"
          aria-label="Open Evently AI Chat"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
            !
          </span>
        </button>
      )}

      {/* Chatbot Modal */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-neutral-900 rounded-2xl shadow-2xl flex flex-col z-50 border border-neutral-800 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🤖</span>
              </div>
              <div>
                <h3 className="text-white font-semibold">Evently AI</h3>
                <p className="text-indigo-200 text-xs">Always here to help</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-950">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-neutral-800 text-neutral-100'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  <span className="text-xs opacity-60 mt-1 block">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-neutral-800 rounded-2xl px-4 py-3">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Action Buttons Area */}
          <div className="p-4 bg-neutral-900 border-t border-neutral-800">
            {showResolvedPrompt ? (
              <div className="space-y-3">
                <p className="text-neutral-300 text-sm text-center mb-3">Is your issue resolved?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleResolutionResponse(true)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 px-4 flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span className="font-medium">Yes</span>
                  </button>
                  <button
                    onClick={() => handleResolutionResponse(false)}
                    className="flex-1 bg-neutral-700 hover:bg-neutral-600 text-white rounded-lg py-3 px-4 flex items-center justify-center gap-2 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span className="font-medium">No</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {getQueryButtons().map((button) => (
                  <button
                    key={button.id}
                    onClick={() => handleQueryClick(button)}
                    disabled={loading}
                    className="w-full bg-neutral-800 hover:bg-neutral-700 disabled:bg-neutral-800 disabled:opacity-50 text-neutral-100 rounded-lg py-3 px-4 text-left text-sm transition-colors border border-neutral-700 hover:border-indigo-500"
                  >
                    {button.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default EventlyAI;