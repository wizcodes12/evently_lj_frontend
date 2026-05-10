import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Calendar, User, Settings, LogOut, Moon, Sun, Sparkles, Heart, ShoppingBag, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationSystem from './NotificationSystem';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuOpen && !e.target.closest('.profile-menu-container')) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [profileMenuOpen]);

  useEffect(() => {
    if (user && user.role === 'student') {
      fetchCartCount();
    }
  }, [user, location]);

  const fetchCartCount = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/cart/count`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        setCartCount(data.count);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
    }
  };

  const handleLogout = () => {
    logout();
    if (window.showToast) {
      window.showToast('Logged out successfully', 'success');
    }
    navigate('/', { replace: true });
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const renderNavigation = () => {
    if (!user) {
      return (
        <>
          <div className="hidden md:flex items-center gap-9">
            <NavLink to="/">Events</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/help">Help</NavLink>

            <ThemeToggle />
            <Link 
              to="/auth" 
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 hover:scale-105"
            >
              Join
            </Link>
          </div>
          {renderMobileMenu()}
        </>
      );
    }

    switch (user.role) {
      case 'student':
        return renderStudentNav();
      case 'organizer':
        return renderOrganizerNav();
      case 'admin':
        return renderAdminNav();
      default:
        return null;
    }
  };

  const renderStudentNav = () => (
    <>
      <div className="hidden md:flex items-center gap-5">
        <NavLink to="/student-dashboard">Home</NavLink>
        <NavLink to="/student-dashboard/gallery">Gallery</NavLink>
        <NavLink to="/student-dashboard/browse">Browse</NavLink>
        <NavLink to="/student-dashboard/wishlist">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4" />
            Wishlist
          </div>
        </NavLink>
        <NavLink to="/student-dashboard/my-picks">
          <div className="flex items-center gap-1.5 relative">
            <ShoppingBag className="w-4 h-4" />
            My Picks
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
        </NavLink>
   
        <NotificationSystem />
        <ThemeToggle />
             <Link 
          to="/ai-agent"
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 hover:scale-105"
        >
          <Sparkles className="w-4 h-4" />
          AI Agent
        </Link>
        <ProfileMenu />
      </div>
      {renderMobileMenu()}
    </>
  );

  const renderOrganizerNav = () => (
    <>
      <div className="hidden md:flex items-center gap-5">
        <NavLink to="/organizer-dashboard">Dashboard</NavLink>
        <NavLink to="/organizer-dashboard/events">Events</NavLink>
        <NavLink to="/organizer-dashboard/create">Create</NavLink>
        <NavLink to="/organizer-dashboard/registrations">Registrations</NavLink>
        <NavLink to="/organizer-dashboard/scan-tickets">Scan</NavLink>
        <NavLink to="/organizer-dashboard/analytics">Analytics</NavLink>
        <Link 
          to="/ai-agent"
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 hover:scale-105"
        >
          <Sparkles className="w-4 h-4" />
          AI Agent
        </Link>
        <ThemeToggle />
        <ProfileMenu />
      </div>
      {renderMobileMenu()}
    </>
  );

  const renderAdminNav = () => (
    <>
      <div className="hidden md:flex items-center gap-5">
        <NavLink to="/admin">Dashboard</NavLink>
        <NavLink to="/admin/users">Users</NavLink>
        <NavLink to="/admin/events">Events</NavLink>
        <NavLink to="/admin/approvals">Approvals</NavLink>
        <NavLink to="/admin/analytics">Analytics</NavLink>
        <ThemeToggle />
        <ProfileMenu />
      </div>
      {renderMobileMenu()}
    </>
  );

  const ThemeToggle = () => (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300 hover:scale-110"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 text-yellow-500" />
      ) : (
        <Moon className="w-5 h-5 text-indigo-600" />
      )}
    </button>
  );

  const ProfileMenu = () => (
    <div className="relative profile-menu-container">
      <button
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300 hover:scale-105"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
        <span className="text-gray-800 dark:text-white text-sm font-medium hidden lg:inline">
          {user.name}
        </span>
      </button>

      {profileMenuOpen && (
        <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl py-2 z-50 animate-slide-down">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
            <p className="text-gray-800 dark:text-white font-semibold text-sm">{user.name}</p>
            <p className="text-gray-500 dark:text-gray-400 text-xs capitalize mt-0.5">{user.role}</p>
          </div>
          <button
            onClick={() => {
              navigate('/settings');
              setProfileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm font-medium">Profile Settings</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      )}
    </div>
  );

  const renderMobileMenu = () => (
    <>
      <button 
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="md:hidden p-2 text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-4 right-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl py-4 px-4 animate-slide-down">
          {!user ? (
            <div className="flex flex-col gap-2">
              <MobileNavLink to="/" onClick={() => setMobileMenuOpen(false)}>Events</MobileNavLink>
              <MobileNavLink to="/about" onClick={() => setMobileMenuOpen(false)}>About</MobileNavLink>
              <MobileNavLink to="/help" onClick={() => setMobileMenuOpen(false)}>Help</MobileNavLink>
              <div className="flex items-center justify-between px-4 py-3 mt-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Theme</span>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-indigo-600" />}
                </button>
              </div>
              <Link 
                to="/auth" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold text-center mt-2 hover:shadow-lg transition-all"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <MobileMenuContent user={user} handleLogout={handleLogout} setMobileMenuOpen={setMobileMenuOpen} toggleTheme={toggleTheme} theme={theme} cartCount={cartCount} navigate={navigate} />
          )}
        </div>
      )}
    </>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <div className="max-w-7xl mx-auto">
        <div 
          className={`transition-all duration-300 rounded-2xl ${
            isScrolled 
              ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 shadow-lg shadow-gray-200/20 dark:shadow-gray-900/40' 
              : 'bg-white/60 dark:bg-gray-900/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50'
          }`}
        >
          <div className="flex justify-between items-center px-6 h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform duration-300">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Evently
              </span>
            </Link>

            {renderNavigation()}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, children }) {
  return (
    <Link 
      to={to}
      className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-gradient-to-r after:from-indigo-600 after:to-purple-600 hover:after:w-full after:transition-all after:duration-300"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ to, children, onClick }) {
  return (
    <Link 
      to={to}
      onClick={onClick}
      className="px-4 py-3 text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors font-medium"
    >
      {children}
    </Link>
  );
}

function MobileMenuContent({ user, handleLogout, setMobileMenuOpen, toggleTheme, theme, cartCount, navigate }) {
  const getLinks = () => {
    if (user.role === 'student') {
      return [
        { to: '/student-dashboard', label: 'Home' },
        { to: '/student-dashboard/gallery', label: 'Gallery' },
        { to: '/student-dashboard/browse', label: 'Browse' },
        { to: '/student-dashboard/wishlist', label: 'Wishlist', icon: '❤️' },
        { to: '/student-dashboard/my-picks', label: 'My Picks', icon: '🛍️', badge: cartCount },
        { to: '/ai-agent', label: '✨ AI Agent' }
      ];
    } else if (user.role === 'organizer') {
      return [
        { to: '/organizer-dashboard', label: 'Dashboard' },
        { to: '/organizer-dashboard/events', label: 'Events' },
        { to: '/organizer-dashboard/create', label: 'Create' },
        { to: '/organizer-dashboard/registrations', label: 'Registrations' },
        { to: '/organizer-dashboard/scan-tickets', label: 'Scan Tickets' },
        { to: '/organizer-dashboard/analytics', label: 'Analytics' },
        { to: '/ai-agent', label: '✨ AI Agent' }
      ];
    } else {
      return [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/users', label: 'Users' },
        { to: '/admin/events', label: 'Events' },
        { to: '/admin/approvals', label: 'Approvals' },
        { to: '/admin/analytics', label: 'Analytics' }
      ];
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {getLinks().map((link) => (
        <div key={link.to} className="relative">
          <MobileNavLink to={link.to} onClick={() => setMobileMenuOpen(false)}>
            <div className="flex items-center justify-between">
              <span>{link.label}</span>
              {link.badge > 0 && (
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-full px-2 py-0.5">
                  {link.badge}
                </span>
              )}
            </div>
          </MobileNavLink>
        </div>
      ))}
      <div className="flex items-center justify-between px-4 py-3 mt-2 border-t border-gray-200 dark:border-gray-700">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Theme</span>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-indigo-600" />}
        </button>
      </div>
      <div className="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2">
        <div className="px-4 py-3">
          <p className="text-gray-800 dark:text-white font-semibold text-sm">{user.name}</p>
          <p className="text-gray-500 dark:text-gray-400 text-xs capitalize mt-0.5">{user.role}</p>
        </div>
        <button
          onClick={() => {
            navigate('/settings');
            setMobileMenuOpen(false);
          }}
          className="w-full text-left px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors font-medium flex items-center gap-2"
        >
          <Settings className="w-4 h-4" />
          Profile Settings
        </button>
        <button 
          onClick={handleLogout} 
          className="w-full text-left px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors font-medium flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}