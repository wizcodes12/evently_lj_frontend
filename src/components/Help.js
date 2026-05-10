import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';

export default function Help() {
  const [expandedFAQ, setExpandedFAQ] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="w-full bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-24">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1920&h=1080&fit=crop" 
            alt="Help support"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-white dark:to-gray-950"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            How Can We Help?
          </h1>
          <p className="text-xl text-gray-200 mb-10">
            Find answers to common questions or get in touch with our support team
          </p>

          <div className="flex gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search for help..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-full text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            <button className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 hover:scale-105">
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Quick Help Section */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Quick Help
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickHelp.map((item, idx) => (
              <QuickHelpCard key={idx} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Frequently Asked Questions
          </h2>

          {/* Category Tabs */}
          <div className="flex gap-3 mb-12 flex-wrap justify-center">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-2.5 rounded-full font-semibold transition-all duration-300 ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {faqData[selectedCategory].map((faq, idx) => (
              <FAQItem
                key={idx}
                faq={faq}
                isExpanded={expandedFAQ === `${selectedCategory}-${idx}`}
                onToggle={() => setExpandedFAQ(expandedFAQ === `${selectedCategory}-${idx}` ? null : `${selectedCategory}-${idx}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Still Need Help?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <ContactCard
              icon="📧"
              title="Email Support"
              description="Get a response within 24 hours"
              action="support@evently.example"
            />
            <ContactCard
              icon="💬"
              title="Live Chat"
              description="Chat with our team in real-time"
              action="Open Chat"
            />
            <ContactCard
              icon="📞"
              title="Phone Support"
              description="Call us during business hours"
              action="+1 (555) 123-4567"
            />
          </div>

          {/* Contact Form */}
          <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 md:p-12 border border-gray-200 dark:border-gray-700 shadow-xl">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Send us a Message</h3>
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input 
                    type="text" 
                    placeholder="Your Name" 
                    className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                  <input 
                    type="email" 
                    placeholder="Your Email" 
                    className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <select className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
                  <option value="">Select a Category</option>
                  <option value="technical">Technical Issue</option>
                  <option value="account">Account Help</option>
                  <option value="events">Event Creation</option>
                  <option value="other">Other</option>
                </select>
                <textarea 
                  placeholder="Describe your issue..." 
                  rows="5"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                ></textarea>
                <button 
                  type="submit"
                  className="w-full px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 hover:scale-105"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Resources Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Resources & Guides
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {resources.map((resource, idx) => (
              <ResourceCard key={idx} resource={resource} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function QuickHelpCard({ item }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 group">
      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{item.icon}</div>
      <h3 className="text-gray-900 dark:text-white font-bold mb-2">{item.title}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm">{item.description}</p>
    </div>
  );
}

function FAQItem({ faq, isExpanded, onToggle }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-lg">
      <button
        onClick={onToggle}
        className="w-full p-6 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <span className="font-semibold text-gray-900 dark:text-white pr-4">{faq.question}</span>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
        )}
      </button>
      
      {isExpanded && (
        <div className="px-6 pb-6 pt-0">
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{faq.answer}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ContactCard({ icon, title, description, action }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{description}</p>
      <button className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300 transition">
        {action} →
      </button>
    </div>
  );
}

function ResourceCard({ resource }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{resource.icon}</div>
      <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-2">{resource.title}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{resource.description}</p>
      <button className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm hover:text-indigo-700 dark:hover:text-indigo-300 transition">
        Learn More →
      </button>
    </div>
  );
}

const quickHelp = [
  { icon: '🚀', title: 'Getting Started', description: 'Learn how to create your account' },
  { icon: '🎫', title: 'Register for Events', description: 'How to join campus events' },
  { icon: '📅', title: 'Create an Event', description: 'Host your own campus event' },
  { icon: '🔒', title: 'Account Security', description: 'Keep your account safe' }
];

const categories = [
  { id: 'general', name: 'General' },
  { id: 'account', name: 'Account' },
  { id: 'events', name: 'Events' },
  { id: 'organizers', name: 'Organizers' }
];

const faqData = {
  general: [
    {
      question: 'What is Evently?',
      answer: 'Evently is the leading college event management platform that connects students with amazing campus experiences. From concerts and festivals to tech conferences and sports tournaments, discover it all in one place.'
    },
    {
      question: 'Is Evently free to use?',
      answer: 'Yes! Evently is completely free for students to discover and register for events. Event organizers have access to free and premium plans depending on their needs.'
    },
    {
      question: 'Which universities are on Evently?',
      answer: 'We operate on 500+ universities across the world. Our network continues to grow. Check our events page to see if your university is listed.'
    }
  ],
  account: [
    {
      question: 'How do I create an account?',
      answer: 'Click on "Sign Up" at the top right of the page. You can register using your email or connect via your social media accounts. Fill in your basic information and you\'re ready to go!'
    },
    {
      question: 'How can I reset my password?',
      answer: 'Visit the login page and click "Forgot Password?" Enter your email address, and we\'ll send you a link to reset your password within minutes.'
    },
    {
      question: 'How do I update my profile?',
      answer: 'Go to your profile settings and click "Edit Profile." You can update your photo, bio, interests, and notification preferences anytime.'
    }
  ],
  events: [
    {
      question: 'How do I find events near me?',
      answer: 'Use our advanced filters on the events page to search by location, category, date, and more. Your personalized feed also shows events tailored to your interests.'
    },
    {
      question: 'Can I get a refund if I change my mind?',
      answer: 'Refund policies depend on the event organizer. Check the event details page for specific cancellation and refund policies before registering.'
    },
    {
      question: 'How will I receive event updates?',
      answer: 'Once you register, you\'ll receive email and in-app notifications about important updates, schedule changes, and reminders leading up to the event.'
    }
  ],
  organizers: [
    {
      question: 'How do I create an event?',
      answer: 'Sign up as an organizer, go to your dashboard, and click "Create Event." Fill in event details, set pricing, upload images, and publish!'
    },
    {
      question: 'What tools are available for event management?',
      answer: 'We provide ticket management, attendee tracking, analytics, email marketing, and promotion tools to help you run successful events.'
    },
    {
      question: 'How do I get paid?',
      answer: 'Payments are processed automatically after your event. You can set up direct deposit to receive funds within 3-5 business days.'
    }
  ]
};

const resources = [
  {
    icon: '📚',
    title: 'Event Planning Guide',
    description: 'Complete guide to planning successful campus events'
  },
  {
    icon: '🎥',
    title: 'Video Tutorials',
    description: 'Step-by-step videos for all features'
  },
  {
    icon: '📖',
    title: 'Blog & Tips',
    description: 'Latest trends and best practices in event management'
  },
  {
    icon: '🛠️',
    title: 'API Documentation',
    description: 'For developers integrating with Evently'
  },
  {
    icon: '📋',
    title: 'Best Practices',
    description: 'Proven strategies for event success'
  },
  {
    icon: '🤝',
    title: 'Community Forum',
    description: 'Connect with other organizers and students'
  }
];