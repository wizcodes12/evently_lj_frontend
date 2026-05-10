import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="w-full bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1920&h=1080&fit=crop" 
            alt="Team collaboration"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70 dark:from-black/80 dark:via-black/70 dark:to-black/80"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Our Story
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Evently was born from a simple idea: every student deserves to discover amazing events that match their passions.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Our Mission
              </h2>
              <p className="text-xl text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                We believe that college is more than just academics. It's about connections, experiences, and memories that last a lifetime.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-10">
                Our mission is to democratize event discovery and management, making it easy for students to find their community and for organizers to reach their audience.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <StatCard number="50K+" label="Active Students" />
                <StatCard number="500+" label="Universities" />
                <StatCard number="10K+" label="Events Hosted" />
                <StatCard number="2M+" label="Total Attendees" />
              </div>
            </div>

            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=800&fit=crop" 
                alt="Team collaboration"
                className="w-full rounded-3xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 dark:text-white mb-16">
            Our Core Values
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, idx) => (
              <ValueCard key={idx} value={value} />
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 dark:text-white mb-16">
            Meet the Team
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {teamMembers.map((member, idx) => (
              <TeamCard key={idx} member={member} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-24 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 dark:text-white mb-16">
            Why Choose Evently?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {whyChoose.map((reason, idx) => (
              <ReasonCard key={idx} reason={reason} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-16 text-center">
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Join Our Community
              </h2>
              <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                Be part of the movement transforming how students discover and celebrate campus life
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link 
                  to="/auth"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-600 rounded-full font-bold hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link 
                  to="/help"
                  className="px-8 py-4 border-2 border-white text-white rounded-full font-bold hover:bg-white/10 transition-all duration-300"
                >
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ number, label }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <p className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">{number}</p>
      <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">{label}</p>
    </div>
  );
}

function ValueCard({ value }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="text-5xl mb-4">{value.icon}</div>
      <h3 className="text-gray-900 dark:text-white font-bold text-xl mb-3">{value.title}</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{value.description}</p>
    </div>
  );
}

function TeamCard({ member }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 mx-auto mb-4 flex items-center justify-center text-4xl shadow-lg">
        {member.avatar}
      </div>
      <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-1">{member.name}</h3>
      <p className="text-indigo-600 dark:text-indigo-400 text-sm font-medium mb-3">{member.role}</p>
      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{member.bio}</p>
    </div>
  );
}

function ReasonCard({ reason }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start gap-4">
        <div className="text-4xl flex-shrink-0">{reason.icon}</div>
        <div>
          <h3 className="text-gray-900 dark:text-white font-bold text-xl mb-2">{reason.title}</h3>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{reason.description}</p>
        </div>
      </div>
    </div>
  );
}

const values = [
  {
    icon: '🎯',
    title: 'Community First',
    description: 'Everything we do is centered around creating meaningful connections'
  },
  {
    icon: '🚀',
    title: 'Innovation',
    description: 'We constantly push boundaries to improve the event experience'
  },
  {
    icon: '✨',
    title: 'Excellence',
    description: 'We pursue perfection in every detail of our platform'
  },
  {
    icon: '🤝',
    title: 'Inclusivity',
    description: 'Every student deserves access to amazing events, regardless of background'
  }
];

const teamMembers = [
  {
    name: 'Sarah Johnson',
    role: 'Co-Founder & CEO',
    bio: 'Former student organizer with a passion for connecting people',
    avatar: '👩‍💼'
  },
  {
    name: 'Alex Chen',
    role: 'Co-Founder & CTO',
    bio: 'Tech enthusiast building the future of event management',
    avatar: '👨‍💻'
  },
  {
    name: 'Maya Patel',
    role: 'Head of Community',
    bio: 'Dedicated to making Evently the hub for campus life',
    avatar: '👩‍🔬'
  }
];

const whyChoose = [
  {
    icon: '📱',
    title: 'User-Friendly Platform',
    description: 'Intuitive design makes discovering and joining events effortless for students'
  },
  {
    icon: '🎨',
    title: 'Beautiful Design',
    description: 'Modern, premium interface that feels great to use'
  },
  {
    icon: '🔒',
    title: 'Secure & Trusted',
    description: 'Your data is safe with industry-standard security measures'
  },
  {
    icon: '⚡',
    title: 'Lightning Fast',
    description: 'Optimized performance for seamless browsing and registration'
  },
  {
    icon: '🌍',
    title: 'Global Scale',
    description: 'Connect with students and organizers from universities worldwide'
  },
  {
    icon: '💬',
    title: '24/7 Support',
    description: 'Our dedicated team is always ready to help you'
  }
];