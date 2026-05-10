import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight, Music, Code, Trophy, Palette, GraduationCap, Theater, Coffee, Sparkles, Search, Bell, Shield, BarChart, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Landing() {
  const [visibleSections, setVisibleSections] = useState({});
  const [currentSlide, setCurrentSlide] = useState(0);
  const sectionRefs = useRef({});

  useEffect(() => {
    const observers = {};
    const keys = ['hero', 'featured', 'categories', 'benefits', 'cta'];

    keys.forEach(key => {
      observers[key] = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          setVisibleSections(prev => ({ ...prev, [key]: true }));
        }
      }, { threshold: 0.1 });

      if (sectionRefs.current[key]) {
        observers[key].observe(sectionRefs.current[key]);
      }
    });

    return () => {
      keys.forEach(key => {
        if (observers[key]) observers[key].disconnect();
      });
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  return (
    <div className="w-full bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Hero Section with Carousel */}
      <section 
        ref={el => sectionRefs.current.hero = el}
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Background Images Carousel */}
        <div className="absolute inset-0">
          {heroSlides.map((slide, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                currentSlide === idx ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img 
                src={slide.image} 
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 dark:from-black/80 dark:via-black/60 dark:to-black/80"></div>
            </div>
          ))}
        </div>

        {/* Carousel Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-8 z-20 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-all duration-300 group"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-8 z-20 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-all duration-300 group"
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex gap-2">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                currentSlide === idx ? 'w-8 bg-white' : 'bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className={`text-center transition-all duration-700 ${visibleSections.hero ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-3xl mx-auto leading-relaxed">
              {heroSlides[currentSlide].subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link 
                to="/auth"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full text-base font-semibold hover:shadow-2xl hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-105"
              >
                Browse Events
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                to="/about"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-md border border-white/30 text-white rounded-full text-base font-semibold hover:bg-white/20 transition-all duration-300"
              >
                Learn More
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto pt-8 border-t border-white/20">
              <StatCard number="50K+" label="Active Users" />
              <StatCard number="1000+" label="Events Monthly" />
              <StatCard number="500+" label="Universities" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section 
        ref={el => sectionRefs.current.featured = el}
        className={`py-24 bg-gray-50 dark:bg-gray-900 transition-all duration-700 ${visibleSections.featured ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Trending This Week
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Discover the most popular events happening across campuses
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredEvents.map((event, idx) => (
              <EventCard key={idx} event={event} />
            ))}
          </div>
        </div>
      </section>

      {/* Event Categories Section */}
      <section 
        ref={el => sectionRefs.current.categories = el}
        className={`py-24 bg-white dark:bg-gray-950 transition-all duration-700 ${visibleSections.categories ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Browse by Category
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Find events that match your interests
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category, idx) => (
              <CategoryCard key={idx} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section 
        ref={el => sectionRefs.current.benefits = el}
        className={`py-24 bg-gray-50 dark:bg-gray-900 transition-all duration-700 ${visibleSections.benefits ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Evently
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Everything you need to discover and manage campus events
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {benefits.map((benefit, idx) => (
              <BenefitCard key={idx} benefit={benefit} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        ref={el => sectionRefs.current.cta = el}
        className={`py-24 bg-white dark:bg-gray-950 transition-all duration-700 ${visibleSections.cta ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-16 text-center">
            <div className="absolute inset-0 bg-grid-white/10 bg-grid"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Ready to Get Started?
              </h2>
              <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                Join thousands of students discovering amazing events every day
              </p>
              <Link 
                to="/auth"
                className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-white text-indigo-600 rounded-full font-bold hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                Get Started Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ number, label }) {
  return (
    <div className="text-center">
      <p className="text-3xl md:text-4xl font-bold text-white mb-2">{number}</p>
      <p className="text-gray-300 text-sm">{label}</p>
    </div>
  );
}

function EventCard({ event }) {
  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
      <div className="relative h-56 overflow-hidden">
        <img 
          src={event.image} 
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute top-4 right-4">
          <span className="px-4 py-1.5 bg-indigo-600 text-white rounded-full text-xs font-semibold shadow-lg">
            {event.category}
          </span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-1">
          {event.title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {event.description}
        </p>
        
        <div className="space-y-2 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {event.date}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {event.location}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {event.attendees} attending
          </div>
        </div>

        <button className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 hover:scale-105">
          View Details
        </button>
      </div>
    </div>
  );
}

function CategoryCard({ category }) {
  const Icon = category.icon;
  
  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
      <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
      </div>
      <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-2">{category.name}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400">{category.count} events</p>
    </div>
  );
}

function BenefitCard({ benefit }) {
  const Icon = benefit.icon;
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 group hover:-translate-y-1">
      <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{benefit.title}</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{benefit.description}</p>
    </div>
  );
}

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&h=1080&fit=crop",
    title: "Discover Campus Events That Matter",
    subtitle: "Connect with amazing experiences across university campuses"
  },
  {
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1920&h=1080&fit=crop",
    title: "Experience Unforgettable Moments",
    subtitle: "From concerts to tech talks, find events that inspire you"
  },
  {
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1920&h=1080&fit=crop",
    title: "Join a Thriving Community",
    subtitle: "Meet like-minded students and create lasting memories"
  }
];

const featuredEvents = [
  {
    title: "Summer Music Festival 2025",
    description: "Experience world-class performances from international and local artists",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=600&fit=crop",
    category: "Music",
    date: "June 15-17, 2025",
    location: "Central Campus",
    attendees: "4,234"
  },
  {
    title: "Tech Innovation Hackathon",
    description: "48-hour coding challenge with prizes for innovative solutions",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&h=600&fit=crop",
    category: "Technology",
    date: "March 22-24, 2025",
    location: "Tech Hub",
    attendees: "1,857"
  },
  {
    title: "Annual Sports Championship",
    description: "Premier sports competition featuring multiple disciplines",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=600&fit=crop",
    category: "Sports",
    date: "April 5-12, 2025",
    location: "Sports Complex",
    attendees: "3,421"
  }
];

const categories = [
  { icon: Music, name: "Music & Concerts", count: 234 },
  { icon: Code, name: "Tech & Innovation", count: 187 },
  { icon: Trophy, name: "Sports & Games", count: 156 },
  { icon: Palette, name: "Cultural Events", count: 298 },
  { icon: GraduationCap, name: "Workshops", count: 145 },
  { icon: Theater, name: "Performing Arts", count: 89 },
  { icon: Coffee, name: "Food & Social", count: 267 },
  { icon: Sparkles, name: "Special Events", count: 102 }
];

const benefits = [
  {
    icon: Search,
    title: "Discover Events Easily",
    description: "Find events with advanced filters and personalized recommendations tailored to your interests."
  },
  {
    icon: Bell,
    title: "Stay Informed",
    description: "Get real-time notifications about your favorite events and never miss important updates."
  },
  {
    icon: Shield,
    title: "Secure Registration",
    description: "Quick and secure event registration with integrated payment processing and data protection."
  },
  {
    icon: BarChart,
    title: "Track Your Events",
    description: "Manage your event history and track upcoming events in one centralized dashboard."
  }
];