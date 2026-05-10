import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const currentYear = new Date().getFullYear();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      if (window.showToast) {
        window.showToast('Successfully subscribed to updates', 'success');
      }
      setEmail('');
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950">
      {/* Newsletter Section */}
      <div className="border-b border-neutral-800">
        <div className="container-custom py-12">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-semibold text-white mb-2">Stay Updated</h3>
            <p className="text-neutral-400 mb-6">
              Get event updates and announcements delivered to your inbox
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2 max-w-md mx-auto">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email" 
                className="flex-1 px-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-600 transition-colors"
                required
                aria-label="Email address"
              />
              <button 
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container-custom py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-12">
          {/* Brand Section */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold text-white">Evently</span>
            </Link>
            <p className="text-neutral-400 text-sm leading-relaxed mb-6">
              The modern platform for discovering and managing campus events. Built for students, by students.
            </p>
            <div className="flex gap-3">
              <SocialLink href="#" icon={Github} label="GitHub" />
              <SocialLink href="#" icon={Twitter} label="Twitter" />
              <SocialLink href="#" icon={Linkedin} label="LinkedIn" />
              <SocialLink href="#" icon={Mail} label="Email" />
            </div>
          </div>

          {/* Events */}
          <FooterColumn title="Events">
            <FooterLink to="/">Browse Events</FooterLink>
            <FooterLink to="/">Categories</FooterLink>
            <FooterLink to="/">Calendar</FooterLink>
            <FooterLink to="/">Trending</FooterLink>
          </FooterColumn>

          {/* For Students */}
          <FooterColumn title="For Students">
            <FooterLink to="/auth">Sign Up</FooterLink>
            <FooterLink to="/">My Events</FooterLink>
            <FooterLink to="/about">How It Works</FooterLink>
            <FooterLink to="/">Student Guide</FooterLink>
          </FooterColumn>

          {/* For Organizers */}
          <FooterColumn title="Organizers">
            <FooterLink to="/admin-login">Create Event</FooterLink>
            <FooterLink to="/">Dashboard</FooterLink>
            <FooterLink to="/">Analytics</FooterLink>
            <FooterLink to="/">Resources</FooterLink>
          </FooterColumn>

          {/* Company */}
          <FooterColumn title="Company">
            <FooterLink to="/about">About</FooterLink>
            <FooterLink to="/help">Support</FooterLink>
            <FooterLink to="/">Contact</FooterLink>
            <FooterLink to="/">Careers</FooterLink>
          </FooterColumn>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-neutral-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-neutral-400 text-sm">
              © {currentYear} Evently. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <Link to="/" className="text-neutral-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/" className="text-neutral-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link to="/" className="text-neutral-400 hover:text-white transition-colors">
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }) {
  return (
    <div>
      <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
      <ul className="space-y-3">
        {children}
      </ul>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <li>
      <Link 
        to={to}
        className="text-neutral-400 text-sm hover:text-white transition-colors"
      >
        {children}
      </Link>
    </li>
  );
}

function SocialLink({ href, icon: Icon, label }) {
  return (
    <a 
      href={href} 
      className="w-9 h-9 rounded-lg bg-neutral-900 hover:bg-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
      aria-label={label}
    >
      <Icon className="w-4 h-4" />
    </a>
  );
}