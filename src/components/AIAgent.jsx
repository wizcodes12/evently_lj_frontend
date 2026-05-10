import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles, Send, ArrowLeft, TrendingUp, Calendar, DollarSign,
  MapPin, Users, Target, Lightbulb, CheckCircle, Download,
  ChevronRight, BarChart3, Zap, ArrowRight
} from 'lucide-react';

const MARKET_TRENDS = {
  trending_categories: ["Tech", "Music", "Workshops"],
  high_demand_locations: ["Mumbai", "Bangalore", "Delhi"],
  popular_price_ranges: { low: "500-1500", medium: "1500-3000", high: "3000+" },
  audience_insights: {
    "Tech": "Growing 35% YoY, high engagement",
    "Music": "Peak season, 50% increase in bookings",
    "Sports": "Strong local following, premium pricing works",
    "Workshops": "Skill-based events are trending",
    "Comedy": "Evening slots work best, moderate pricing",
    "Networking": "Free events get 3x more registrations"
  }
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap');

  .ai-agent-root {
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
    min-height: 100vh;
    background: #fafafa;
    padding: 96px 16px 48px;
    color: #0a0a0a;
  }

  .ai-agent-root * {
    box-sizing: border-box;
  }

  .agent-shell {
    max-width: 680px;
    margin: 0 auto;
  }

  /* Top badge */
  .agent-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #fff;
    border: 1px solid #e5e5e5;
    border-radius: 100px;
    padding: 4px 12px 4px 8px;
    font-size: 12px;
    font-weight: 500;
    color: #666;
    margin-bottom: 32px;
    letter-spacing: 0.01em;
  }

  .agent-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #22c55e;
    animation: pulse-dot 2s infinite;
  }

  @keyframes pulse-dot {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  /* Welcome screen */
  .welcome-header {
    margin-bottom: 40px;
  }

  .welcome-title {
    font-size: 32px;
    font-weight: 600;
    color: #0a0a0a;
    line-height: 1.2;
    letter-spacing: -0.02em;
    margin: 0 0 10px;
  }

  .welcome-sub {
    font-size: 15px;
    color: #888;
    line-height: 1.6;
    margin: 0;
    font-weight: 400;
  }

  .welcome-card {
    background: #fff;
    border: 1px solid #e5e5e5;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 12px;
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .welcome-card-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: #f4f4f4;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #555;
  }

  .welcome-card-title {
    font-size: 13px;
    font-weight: 600;
    color: #0a0a0a;
    margin: 0 0 3px;
  }

  .welcome-card-desc {
    font-size: 13px;
    color: #888;
    margin: 0;
    line-height: 1.5;
  }

  .start-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 14px 18px;
    background: #0a0a0a;
    color: #fff;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    margin-top: 24px;
    transition: background 0.15s, transform 0.1s;
    font-family: inherit;
    letter-spacing: -0.01em;
  }

  .start-btn:hover {
    background: #1a1a1a;
  }

  .start-btn:active {
    transform: scale(0.99);
  }

  .start-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  /* Progress bar */
  .progress-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .progress-label {
    font-size: 12px;
    color: #999;
    font-weight: 500;
    font-family: 'Geist Mono', monospace;
  }

  .progress-track {
    width: 100%;
    height: 2px;
    background: #e8e8e8;
    border-radius: 100px;
    margin-bottom: 28px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: #0a0a0a;
    border-radius: 100px;
    transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* Question */
  .question-label {
    font-size: 12px;
    font-weight: 500;
    color: #bbb;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 10px;
  }

  .question-text {
    font-size: 22px;
    font-weight: 600;
    color: #0a0a0a;
    letter-spacing: -0.02em;
    line-height: 1.3;
    margin: 0 0 6px;
  }

  .question-hint {
    font-size: 13px;
    color: #aaa;
    margin: 0 0 24px;
  }

  /* Options grid */
  .options-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 20px;
  }

  .option-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    background: #fff;
    border: 1px solid #e5e5e5;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #333;
    cursor: pointer;
    transition: all 0.12s;
    text-align: left;
    font-family: inherit;
  }

  .option-btn:hover {
    border-color: #ccc;
    background: #f9f9f9;
  }

  .option-btn.selected {
    border-color: #0a0a0a;
    background: #0a0a0a;
    color: #fff;
  }

  .option-check {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 1.5px solid #ddd;
    flex-shrink: 0;
    transition: all 0.12s;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .option-btn.selected .option-check {
    background: rgba(255,255,255,0.2);
    border-color: rgba(255,255,255,0.3);
  }

  .continue-btn {
    width: 100%;
    padding: 13px;
    background: #0a0a0a;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .continue-btn:hover { background: #1a1a1a; }
  .continue-btn:disabled { opacity: 0.3; cursor: not-allowed; }

  .back-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #aaa;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    margin-top: 16px;
    font-family: inherit;
    transition: color 0.12s;
  }

  .back-btn:hover { color: #555; }

  /* Thinking */
  .thinking-wrap {
    padding: 60px 0;
    text-align: center;
    animation: fade-in 0.3s ease;
  }

  .thinking-spinner {
    width: 40px;
    height: 40px;
    border: 2px solid #e5e5e5;
    border-top-color: #0a0a0a;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin: 0 auto 20px;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .thinking-title {
    font-size: 16px;
    font-weight: 600;
    color: #0a0a0a;
    margin: 0 0 6px;
    letter-spacing: -0.01em;
  }

  .thinking-sub {
    font-size: 13px;
    color: #aaa;
    margin: 0;
  }

  /* Results */
  .results-header {
    margin-bottom: 28px;
  }

  .results-eyebrow {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #aaa;
    margin: 0 0 6px;
  }

  .results-title {
    font-size: 26px;
    font-weight: 600;
    color: #0a0a0a;
    letter-spacing: -0.02em;
    margin: 0 0 6px;
  }

  .results-sub {
    font-size: 14px;
    color: #888;
    margin: 0;
  }

  /* Event card */
  .event-card {
    background: #fff;
    border: 1px solid #e5e5e5;
    border-radius: 10px;
    padding: 18px;
    margin-bottom: 8px;
    transition: border-color 0.15s, box-shadow 0.15s;
  }

  .event-card:hover {
    border-color: #ccc;
    box-shadow: 0 2px 12px rgba(0,0,0,0.05);
  }

  .event-card-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 10px;
    gap: 12px;
  }

  .event-rank {
    font-family: 'Geist Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    color: #ccc;
    white-space: nowrap;
    padding-top: 2px;
  }

  .event-name {
    font-size: 15px;
    font-weight: 600;
    color: #0a0a0a;
    margin: 0 0 4px;
    letter-spacing: -0.01em;
    flex: 1;
  }

  .event-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 12px;
    color: #999;
  }

  .event-meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .event-price {
    text-align: right;
    flex-shrink: 0;
  }

  .event-price-val {
    font-size: 16px;
    font-weight: 700;
    color: #0a0a0a;
    font-family: 'Geist Mono', monospace;
    letter-spacing: -0.02em;
  }

  .event-price-type {
    font-size: 11px;
    color: #bbb;
    font-weight: 500;
  }

  .trending-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: #fef3c7;
    color: #92400e;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 100px;
    letter-spacing: 0.02em;
  }

  .event-reasons {
    border-top: 1px solid #f0f0f0;
    padding-top: 12px;
    margin-top: 12px;
  }

  .reasons-label {
    font-size: 11px;
    font-weight: 600;
    color: #bbb;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 8px;
  }

  .reason-item {
    font-size: 12px;
    color: #666;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 4px;
  }

  .reason-dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #ccc;
    margin-top: 5px;
    flex-shrink: 0;
  }

  .match-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
  }

  .match-track {
    flex: 1;
    height: 3px;
    background: #f0f0f0;
    border-radius: 100px;
    overflow: hidden;
  }

  .match-fill {
    height: 100%;
    background: #0a0a0a;
    border-radius: 100px;
    transition: width 1s ease;
  }

  .match-pct {
    font-size: 11px;
    font-weight: 600;
    color: #aaa;
    font-family: 'Geist Mono', monospace;
    white-space: nowrap;
  }

  /* Strategy card */
  .strategy-block {
    background: #fff;
    border: 1px solid #e5e5e5;
    border-radius: 10px;
    padding: 18px;
    margin-bottom: 8px;
  }

  .strategy-block-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #bbb;
    margin-bottom: 8px;
  }

  .strategy-block-title {
    font-size: 18px;
    font-weight: 700;
    color: #0a0a0a;
    letter-spacing: -0.02em;
    margin: 0 0 4px;
  }

  .strategy-block-text {
    font-size: 13px;
    color: #666;
    line-height: 1.6;
    margin: 0;
  }

  .pricing-row {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
  }

  .price-tier {
    background: #fafafa;
    border: 1px solid #e8e8e8;
    border-radius: 8px;
    padding: 14px 12px;
    text-align: center;
  }

  .price-tier.featured {
    background: #0a0a0a;
    border-color: #0a0a0a;
  }

  .price-tier-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #bbb;
    margin-bottom: 6px;
  }

  .price-tier.featured .price-tier-label { color: #666; }

  .price-tier-val {
    font-size: 17px;
    font-weight: 700;
    color: #0a0a0a;
    font-family: 'Geist Mono', monospace;
    letter-spacing: -0.02em;
  }

  .price-tier.featured .price-tier-val { color: #fff; }

  .roi-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
  }

  .roi-cell {
    background: #fafafa;
    border: 1px solid #e8e8e8;
    border-radius: 8px;
    padding: 12px 10px;
    text-align: center;
  }

  .roi-cell-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #bbb;
    margin-bottom: 6px;
  }

  .roi-cell-val {
    font-size: 15px;
    font-weight: 700;
    color: #0a0a0a;
    font-family: 'Geist Mono', monospace;
    letter-spacing: -0.02em;
  }

  .tip-item {
    display: flex;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid #f5f5f5;
    font-size: 13px;
    color: #444;
    line-height: 1.5;
    align-items: flex-start;
  }

  .tip-item:last-child { border-bottom: none; }

  .tip-num {
    font-family: 'Geist Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    color: #ccc;
    min-width: 18px;
    padding-top: 1px;
  }

  .growth-item {
    display: flex;
    gap: 10px;
    padding: 8px 0;
    font-size: 13px;
    color: #444;
    line-height: 1.5;
    align-items: flex-start;
  }

  .growth-arrow {
    color: #22c55e;
    font-size: 13px;
    font-weight: 600;
    padding-top: 1px;
  }

  /* Action buttons */
  .action-row {
    display: flex;
    gap: 8px;
    margin-top: 24px;
  }

  .action-primary {
    flex: 1;
    padding: 13px;
    background: #0a0a0a;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background 0.15s;
  }

  .action-primary:hover { background: #1a1a1a; }
  .action-primary:disabled { opacity: 0.4; cursor: not-allowed; }

  .action-secondary {
    padding: 13px 18px;
    background: #fff;
    color: #555;
    border: 1px solid #e5e5e5;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    transition: border-color 0.15s, color 0.15s;
  }

  .action-secondary:hover { border-color: #ccc; color: #333; }

  .empty-state {
    padding: 40px 20px;
    text-align: center;
    background: #fff;
    border: 1px solid #e5e5e5;
    border-radius: 10px;
  }

  .empty-state p { font-size: 14px; color: #888; margin: 0 0 16px; }

  @keyframes fade-in {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .animate-in {
    animation: fade-in 0.3s ease forwards;
  }

  @media (max-width: 520px) {
    .options-grid { grid-template-columns: 1fr; }
    .roi-grid { grid-template-columns: repeat(3, 1fr); }
    .pricing-row { grid-template-columns: 1fr; }
  }
`;

export default function AIAgent() {
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState('welcome');
  const [answers, setAnswers] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const topRef = useRef(null);
  
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [step, recommendations]);

useEffect(() => {
  if (!authLoading && user?.role === 'student') {
    fetchEvents();
  }
}, [user, authLoading]);

  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/events/public`);
      const data = await res.json();
      if (data.success && data.events) {
        setEvents(data.events.map(event => ({
          id: event._id,
          name: event.title,
          category: event.category || event.eventType || 'General',
          location: event.city || event.location || 'Online',
          price: event.ticketPrice || 0,
          type: event.ticketPrice === 0 ? 'Free' : event.ticketPrice > 3000 ? 'VIP' : 'Paid',
          date: event.startDate || event.date,
          trending: event.availableTickets < 100 || false,
          description: event.description,
          availableTickets: event.availableTickets,
          locationType: event.locationType,
          bannerImage: event.bannerImage,
          eventType: event.eventType
        })));
      }
    } catch (error) {
      setEvents([]);
    } finally {
      setLoadingEvents(false);
    }
  };

  const userQuestions = {
    interests: {
      question: "What type of events interest you?",
      options: ["Music", "Tech", "Sports", "Comedy", "Workshops", "Networking", "Food", "Wellness"],
      multiple: true,
      icon: Target
    },
    location: {
      question: "Which city are you looking in?",
      options: ["Mumbai", "Delhi", "Bangalore", "Pune", "Ahmedabad", "Hyderabad", "Goa", "Rishikesh", "Any"],
      multiple: false,
      icon: MapPin
    },
    budget: {
      question: "What's your ticket budget?",
      options: ["Under ₹1000", "₹1000 – ₹2000", "₹2000 – ₹3500", "₹3500+", "Flexible"],
      multiple: false,
      icon: DollarSign
    },
    timeframe: {
      question: "When do you want to attend?",
      options: ["This Week", "This Month", "Next Month", "Anytime Soon"],
      multiple: false,
      icon: Calendar
    },
    eventType: {
      question: "What experience are you after?",
      options: ["Free Events", "Paid Events", "VIP/Premium Events", "No Preference"],
      multiple: false,
      icon: Sparkles
    }
  };

  const organizerQuestions = {
    strengths: {
      question: "What are your key organizer strengths?",
      options: ["Marketing & Promotion", "Speaker/Artist Connections", "Venue Access", "Sponsorship Network", "Content Creation", "Community Building"],
      multiple: true,
      icon: TrendingUp
    },
    budget: {
      question: "What's your available budget?",
      options: ["Under ₹50K", "₹50K – ₹2L", "₹2L – ₹5L", "₹5L+"],
      multiple: false,
      icon: DollarSign
    },
    capacity: {
      question: "What's your target venue capacity?",
      options: ["50–100 people", "100–300 people", "300–500 people", "500+ people"],
      multiple: false,
      icon: Users
    },
    category: {
      question: "Which event category?",
      options: ["Tech Conference", "Music Festival", "Workshop Series", "Sports Event", "Networking Meetup", "Comedy Show"],
      multiple: false,
      icon: Target
    },
    audience: {
      question: "Who's your target audience?",
      options: ["Students & Youth", "Working Professionals", "Entrepreneurs", "Tech Enthusiasts", "General Public"],
      multiple: false,
      icon: Users
    }
  };

  const getQuestionFlow = () => user?.role === 'student' ? userQuestions : organizerQuestions;

  const handleAnswer = (questionKey, answer) => {
    setIsThinking(true);
    setTimeout(() => {
      setAnswers(prev => ({ ...prev, [questionKey]: answer }));
      const questions = getQuestionFlow();
      const questionKeys = Object.keys(questions);
      const currentIndex = questionKeys.indexOf(questionKey);
      if (currentIndex < questionKeys.length - 1) {
        setStep(questionKeys[currentIndex + 1]);
      } else {
        generateRecommendations({ ...answers, [questionKey]: answer });
      }
      setIsThinking(false);
    }, 700);
  };

  const generateRecommendations = async (userAnswers) => {
    setIsThinking(true);
    await new Promise(r => setTimeout(r, 1200));
    if (user?.role === 'student') {
      generateUserRecommendations(userAnswers);
    } else {
      generateOrganizerStrategy(userAnswers);
    }
    setStep('results');
    setIsThinking(false);
  };

  const generateUserRecommendations = (userAnswers) => {
    if (events.length === 0) { setRecommendations([]); return; }
    let filteredEvents = [...events];

    if (userAnswers.interests?.length > 0) {
      filteredEvents = filteredEvents.filter(event =>
        userAnswers.interests.some(interest =>
          event.category?.toLowerCase().includes(interest.toLowerCase()) ||
          event.eventType?.toLowerCase().includes(interest.toLowerCase())
        )
      );
    }

    if (userAnswers.location && userAnswers.location !== "Any") {
      filteredEvents = filteredEvents.filter(event =>
        event.location?.toLowerCase().includes(userAnswers.location.toLowerCase())
      );
    }

    if (userAnswers.budget) {
      const budgetMap = {
        "Under ₹1000": [0, 1000], "₹1000 – ₹2000": [1000, 2000],
        "₹2000 – ₹3500": [2000, 3500], "₹3500+": [3500, 999999], "Flexible": [0, 999999]
      };
      const [min, max] = budgetMap[userAnswers.budget] || [0, 999999];
      filteredEvents = filteredEvents.filter(e => e.price >= min && e.price <= max);
    }

    if (userAnswers.timeframe) {
      const now = new Date();
      const days = { "This Week": 7, "This Month": 30, "Next Month": 60, "Anytime Soon": 365 };
      const futureDate = new Date(now.getTime() + (days[userAnswers.timeframe] || 365) * 86400000);
      filteredEvents = filteredEvents.filter(e => {
        const d = new Date(e.date);
        return d >= now && d <= futureDate;
      });
    }

    if (userAnswers.eventType && userAnswers.eventType !== "No Preference") {
      const typeMap = { "Free Events": "Free", "Paid Events": "Paid", "VIP/Premium Events": "VIP" };
      const t = typeMap[userAnswers.eventType];
      if (t) filteredEvents = filteredEvents.filter(e => e.type === t);
    }

    filteredEvents.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0));

    const recs = filteredEvents.slice(0, 5).map(event => {
      const reasons = [];
      if (userAnswers.interests?.some(i => event.category?.toLowerCase().includes(i.toLowerCase())))
        reasons.push(`Matches your interest in ${event.category}`);
      if (event.trending) reasons.push("Currently trending with high demand");
      if (userAnswers.location === event.location) reasons.push(`Location match: ${event.location}`);
      if (event.price === 0) reasons.push("Free entry — great value");
      else if (event.price < 1500) reasons.push("Budget-friendly pricing");
      const insight = MARKET_TRENDS.audience_insights[event.category];
      if (insight) reasons.push(insight);
      if (event.availableTickets && event.availableTickets < 50) reasons.push("Limited seats — book soon");
      return {
        ...event,
        reasons: reasons.length > 0 ? reasons : ["Popular event in your area"],
        matchScore: (() => {
          let s = 0;
          if (userAnswers.interests?.some(i => event.category?.toLowerCase().includes(i.toLowerCase()))) s += 40;
          if (event.trending) s += 25;
          if (userAnswers.location === event.location || userAnswers.location === "Any") s += 20;
          if (event.price === 0 && userAnswers.budget === "Under ₹1000") s += 15;
          return s;
        })()
      };
    });

    setRecommendations(recs.sort((a, b) => b.matchScore - a.matchScore));
  };

  const generateOrganizerStrategy = (userAnswers) => {
    const cat = userAnswers.category || "Tech Conference";
    const catData = {
      "Tech Conference": { name: "Future Tech Summit 2026", pricing: { basic: "₹2,500", premium: "₹5,000", vip: "₹10,000" }, tips: ["Partner with tech companies for sponsorships", "Invite industry thought leaders as speakers", "Offer structured networking sessions between talks", "Create demo zones for product showcases"], insights: "Tech conferences seeing 35% YoY growth. High-value audience with premium pricing tolerance." },
      "Music Festival": { name: "Rhythm & Beats Festival 2026", pricing: { basic: "₹1,500", premium: "₹3,000", vip: "₹6,000" }, tips: ["Book trending artists early to lock best rates", "Use early bird pricing to boost initial ticket velocity", "Create photogenic zones for social media reach", "Partner with food vendors for added revenue"], insights: "Music events in peak season, 50% booking increase. Youth demographic highly engaged." },
      "Workshop Series": { name: "Skill Builder Workshop Series", pricing: { basic: "₹1,200", premium: "₹2,500", vip: "₹4,500" }, tips: ["Focus on in-demand skills like AI and digital marketing", "Include certificates to increase perceived value", "Bundle multiple workshops for higher revenue per attendee", "Record sessions for additional digital product revenue"], insights: "Skill-based workshops trending strongly. Professionals actively invest in career development." },
      "Sports Event": { name: "Championship Sports Fest", pricing: { basic: "₹1,000", premium: "₹2,500", vip: "₹5,000" }, tips: ["Tiered tickets with exclusive hospitality access", "Partner with sports brands for co-sponsorship", "Family bundle packages improve ticket volume", "Meet & greet sessions add premium value"], insights: "Strong local following. Premium pricing works for exclusive access tiers." },
      "Networking Meetup": { name: "Industry Connect Night", pricing: { basic: "Free / ₹500", premium: "₹1,500", vip: "₹3,000" }, tips: ["Keep base entry free to maximize attendance", "Monetize through premium networking packages", "Partner with co-working spaces for venue support", "Add structured activities to elevate the experience"], insights: "Free/low-cost events see 3x more registrations. Upsell premium tiers for revenue." },
      "Comedy Show": { name: "Stand-Up Comedy Night", pricing: { basic: "₹800", premium: "₹1,500", vip: "₹2,500" }, tips: ["Evening slots (7–10 PM) perform best", "Book a mix of popular and emerging comedians", "Group and couple discounts increase volume", "Dinner + show bundles boost average order value"], insights: "Evening slots most profitable. High-volume moderate pricing strategy works best." }
    };

    const selected = catData[cat] || catData["Tech Conference"];
    const capacityMap = { "50–100 people": 75, "100–300 people": 200, "300–500 people": 400, "500+ people": 600 };
    const budgetMap = { "Under ₹50K": 40000, "₹50K – ₹2L": 125000, "₹2L – ₹5L": 350000, "₹5L+": 700000 };
    const avgCap = capacityMap[userAnswers.capacity] || 200;
    const budget = budgetMap[userAnswers.budget] || 125000;
    const avgTicketPrice = avgCap < 150 ? 2000 : avgCap < 350 ? 1500 : 1200;
    const expectedAttendees = Math.floor(avgCap * 0.6);
    const projectedRevenue = expectedAttendees * avgTicketPrice;
    const profit = projectedRevenue - budget;
    const roi = ((profit / budget) * 100).toFixed(0);

    const strengthTips = [];
    if (userAnswers.strengths?.includes("Marketing & Promotion")) strengthTips.push("Leverage your marketing skills for organic viral campaigns");
    if (userAnswers.strengths?.includes("Speaker/Artist Connections")) strengthTips.push("Your network is your differentiator — secure exclusive talent early");
    if (userAnswers.strengths?.includes("Venue Access")) strengthTips.push("Redirect venue savings into programming and promotion quality");
    if (userAnswers.strengths?.includes("Sponsorship Network")) strengthTips.push("Use sponsorships to lower ticket prices and improve accessibility");
    if (userAnswers.strengths?.includes("Content Creation")) strengthTips.push("Build pre-event hype with content and extend the lifecycle post-event");
    if (userAnswers.strengths?.includes("Community Building")) strengthTips.push("A loyal community drives recurring events and organic word-of-mouth");

    const capacityAdvice = {
      "50–100 people": "Intimate setting ideal for workshops and premium experiences. Focus on high-value tickets.",
      "100–300 people": "Sweet spot for professional conferences. Balanced pricing strategy recommended.",
      "300–500 people": "Scale-ready for festivals and large workshops. Tiered pricing with multiple packages.",
      "500+ people": "Large-scale events need robust ticketing and volume-focused promotional campaigns."
    };

    const budgetAdvice = {
      "Under ₹50K": "Organic marketing and partnerships are key. Co-host to split costs. Keep venue lean.",
      "₹50K – ₹2L": "Invest in venue quality and 1–2 quality speakers. Social media ads will stretch reach.",
      "₹2L – ₹5L": "Professional event is fully achievable. Strong speakers, solid production, full marketing.",
      "₹5L+": "Premium event territory. Top-tier talent, exceptional production, multi-channel marketing push."
    };

    setRecommendations([{
      eventName: selected.name,
      category: cat,
      pricing: selected.pricing,
      capacityAdvice: capacityAdvice[userAnswers.capacity] || "Optimize based on venue layout.",
      budgetAdvice: budgetAdvice[userAnswers.budget] || "Plan expenses methodically.",
      tips: selected.tips,
      strengthTips: strengthTips.length > 0 ? strengthTips : ["Focus on your core competencies to differentiate."],
      marketInsights: selected.insights,
      audienceType: userAnswers.audience,
      projectedROI: {
        expectedAttendees,
        projectedRevenue: `₹${(projectedRevenue / 1000).toFixed(0)}K`,
        estimatedProfit: `₹${(profit / 1000).toFixed(0)}K`,
        roi: `${roi}%`,
        breakeven: `${Math.ceil(budget / avgTicketPrice)} tickets`
      },
      growthStrategy: [
        "Build an email list during registration for future marketing",
        "Create post-event content and testimonials for social proof",
        "Offer early bird discounts for the next event to current attendees",
        "Partner with complementary organizers for cross-promotion",
        "Implement referral programs with discount incentives"
      ]
    }]);
  };

  const downloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/ai-agent/generate-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userRole: user?.role, userName: user?.name || 'User', answers, recommendations })
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Evently-AI-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('PDF error:', error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleReset = () => { setStep('welcome'); setAnswers({}); setRecommendations([]); };

  const handleBack = () => {
    const questions = getQuestionFlow();
    const questionKeys = Object.keys(questions);
    const currentIndex = questionKeys.indexOf(step);
    setStep(currentIndex > 0 ? questionKeys[currentIndex - 1] : 'welcome');
  };

  // ─── RENDER: WELCOME ─────────────────────────────────────────────
  const renderWelcome = () => (
    <div className="animate-in">
      <div className="agent-badge">
        <div className="agent-badge-dot"></div>
        AI Agent · {user?.role === 'student' ? 'Discovery Mode' : 'Strategy Mode'}
      </div>

      <div className="welcome-header">
        <h1 className="welcome-title">
          {user?.role === 'student' ? 'Find events you\'ll love' : 'Plan your next event'}
        </h1>
        <p className="welcome-sub">
          {user?.role === 'student'
            ? 'Answer 5 quick questions and get personalized event picks based on your taste and location.'
            : 'Share your goals and I\'ll generate a data-backed strategy with pricing, ROI projections, and growth tactics.'}
        </p>
      </div>

      <div className="welcome-card">
        <div className="welcome-card-icon"><Zap size={16} /></div>
        <div>
          <p className="welcome-card-title">{user?.role === 'student' ? 'Smart Matching' : 'Strategic Blueprint'}</p>
          <p className="welcome-card-desc">
            {user?.role === 'student'
              ? 'Your picks are matched against live events using interest, location, budget and timing filters.'
              : 'Get pricing tiers, ROI projections, capacity advice and a growth strategy tailored to your strengths.'}
          </p>
        </div>
      </div>

      <div className="welcome-card">
        <div className="welcome-card-icon"><BarChart3 size={16} /></div>
        <div>
          <p className="welcome-card-title">Market Insights</p>
          <p className="welcome-card-desc">
            Recommendations backed by current market trends and audience behavior data.
          </p>
        </div>
      </div>

      {loadingEvents && user?.role === 'student' && (
        <div className="welcome-card">
          <div className="welcome-card-icon">
            <div style={{ width: 14, height: 14, border: '1.5px solid #ddd', borderTopColor: '#555', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
          </div>
          <div>
            <p className="welcome-card-title">Loading events...</p>
            <p className="welcome-card-desc">Fetching the latest available events from our database.</p>
          </div>
        </div>
      )}

      <button
        className="start-btn"
        onClick={() => setStep(Object.keys(getQuestionFlow())[0])}
disabled={authLoading || (loadingEvents && user?.role === 'student')}      >
        <span>Get started</span>
        <ArrowRight size={16} />
      </button>

      <p style={{ fontSize: 12, color: '#bbb', textAlign: 'center', marginTop: 14 }}>
        5 questions · takes under 2 minutes
      </p>
    </div>
  );

  // ─── RENDER: QUESTION ─────────────────────────────────────────────
  const renderQuestion = (questionKey) => {
    const questions = getQuestionFlow();
    const question = questions[questionKey];
    const questionKeys = Object.keys(questions);
    const currentIndex = questionKeys.indexOf(questionKey) + 1;
    const total = questionKeys.length;

    return (
      <div className="animate-in">
        <div className="progress-row">
          <span className="progress-label">{String(currentIndex).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <span className="progress-label">{Math.round((currentIndex / total) * 100)}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${(currentIndex / total) * 100}%` }}></div>
        </div>

        <p className="question-label">Question {currentIndex}</p>
        <h2 className="question-text">{question.question}</h2>
        <p className="question-hint">{question.multiple ? 'Select all that apply' : 'Choose one'}</p>

        <div className="options-grid">
          {question.options.map((option, i) => {
            const isSelected = question.multiple
              ? answers[questionKey]?.includes(option)
              : answers[questionKey] === option;
            return (
              <button
                key={i}
                className={`option-btn${isSelected ? ' selected' : ''}`}
                onClick={() => {
                  if (question.multiple) {
                    const current = answers[questionKey] || [];
                    const updated = current.includes(option)
                      ? current.filter(x => x !== option)
                      : [...current, option];
                    setAnswers(prev => ({ ...prev, [questionKey]: updated }));
                  } else {
                    handleAnswer(questionKey, option);
                  }
                }}
              >
                <span>{option}</span>
                <div className="option-check">
                  {isSelected && <CheckCircle size={10} color={question.multiple ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.7)'} />}
                </div>
              </button>
            );
          })}
        </div>

        {question.multiple && (
          <button
            className="continue-btn"
            onClick={() => handleAnswer(questionKey, answers[questionKey] || [])}
            disabled={!answers[questionKey] || answers[questionKey].length === 0}
          >
            Continue <ChevronRight size={15} />
          </button>
        )}

        <button className="back-btn" onClick={handleBack}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>
    );
  };

  // ─── RENDER: THINKING ─────────────────────────────────────────────
  const renderThinking = () => (
    <div className="thinking-wrap">
      <div className="thinking-spinner"></div>
      <p className="thinking-title">
        {step === 'results' ? 'Building your recommendations' : 'Processing...'}
      </p>
      <p className="thinking-sub">
        {user?.role === 'student'
          ? 'Matching events against your preferences'
          : 'Generating your strategic blueprint'}
      </p>
    </div>
  );

  // ─── RENDER: USER RESULTS ─────────────────────────────────────────
  const renderUserResults = () => (
    <div className="animate-in">
      <div className="results-header">
        <p className="results-eyebrow">Your Recommendations</p>
        <h2 className="results-title">
          {recommendations.length > 0
            ? `${recommendations.length} event${recommendations.length > 1 ? 's' : ''} matched`
            : 'No events found'}
        </h2>
        <p className="results-sub">
          {recommendations.length > 0
            ? 'Sorted by relevance score based on your preferences.'
            : 'Try adjusting your preferences for broader results.'}
        </p>
      </div>

      {recommendations.length === 0 ? (
        <div className="empty-state">
          <p>No events match your exact criteria right now.</p>
          <button className="continue-btn" style={{ width: 'auto', display: 'inline-flex' }} onClick={handleReset}>
            Try different preferences
          </button>
        </div>
      ) : (
        <>
          {recommendations.map((event, index) => (
            <div key={event.id} className="event-card">
              <div className="event-card-top">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="event-rank">#{String(index + 1).padStart(2, '0')}</span>
                    {event.trending && (
                      <span className="trending-tag">
                        <TrendingUp size={10} /> Trending
                      </span>
                    )}
                  </div>
                  <p className="event-name">{event.name}</p>
                  <div className="event-meta">
                    <span className="event-meta-item"><Target size={11} />{event.category}</span>
                    <span className="event-meta-item"><MapPin size={11} />{event.location}</span>
                    <span className="event-meta-item">
                      <Calendar size={11} />
                      {new Date(event.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    {event.availableTickets && (
                      <span className="event-meta-item"><Users size={11} />{event.availableTickets} left</span>
                    )}
                  </div>
                </div>
                <div className="event-price">
                  <div className="event-price-val">{event.price === 0 ? 'FREE' : `₹${event.price}`}</div>
                  <div className="event-price-type">{event.type}</div>
                </div>
              </div>

              <div className="event-reasons">
                <p className="reasons-label">Why this matches</p>
                {event.reasons.map((r, i) => (
                  <div key={i} className="reason-item">
                    <div className="reason-dot"></div>
                    <span>{r}</span>
                  </div>
                ))}
                <div className="match-row">
                  <div className="match-track">
                    <div className="match-fill" style={{ width: `${event.matchScore}%` }}></div>
                  </div>
                  <span className="match-pct">{event.matchScore}%</span>
                </div>
              </div>
            </div>
          ))}

          <div className="action-row">
            <button className="action-primary" onClick={downloadPDF} disabled={isGeneratingPDF}>
              {isGeneratingPDF ? (
                <><div style={{ width: 14, height: 14, border: '1.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div> Generating…</>
              ) : (
                <><Download size={14} /> Download PDF</>
              )}
            </button>
            <button className="action-secondary" onClick={handleReset}>Start over</button>
          </div>
        </>
      )}
    </div>
  );

  // ─── RENDER: ORGANIZER RESULTS ────────────────────────────────────
  const renderOrganizerResults = () => {
    const strategy = recommendations[0];
    if (!strategy) return (
      <div className="empty-state">
        <p>Could not generate strategy.</p>
        <button className="continue-btn" style={{ width: 'auto', display: 'inline-flex' }} onClick={handleReset}>Try again</button>
      </div>
    );

    return (
      <div className="animate-in">
        <div className="results-header">
          <p className="results-eyebrow">Event Blueprint</p>
          <h2 className="results-title">Your strategic plan</h2>
          <p className="results-sub">Tailored to your budget, strengths and target audience.</p>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Recommended Concept</p>
          <p className="strategy-block-title">{strategy.eventName}</p>
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            <span style={{ fontSize: 12, color: '#999' }}>Category: <strong style={{ color: '#555' }}>{strategy.category}</strong></span>
            <span style={{ fontSize: 12, color: '#999' }}>Audience: <strong style={{ color: '#555' }}>{strategy.audienceType}</strong></span>
          </div>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Pricing Tiers</p>
          <div className="pricing-row">
            <div className="price-tier">
              <p className="price-tier-label">Basic</p>
              <p className="price-tier-val">{strategy.pricing.basic}</p>
            </div>
            <div className="price-tier featured">
              <p className="price-tier-label">Premium</p>
              <p className="price-tier-val">{strategy.pricing.premium}</p>
            </div>
            <div className="price-tier">
              <p className="price-tier-label">VIP</p>
              <p className="price-tier-val">{strategy.pricing.vip}</p>
            </div>
          </div>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Projected Metrics</p>
          <div className="roi-grid">
            {[
              { label: 'Attendees', val: strategy.projectedROI.expectedAttendees },
              { label: 'Revenue', val: strategy.projectedROI.projectedRevenue },
              { label: 'Profit', val: strategy.projectedROI.estimatedProfit },
              { label: 'ROI', val: strategy.projectedROI.roi },
              { label: 'Breakeven', val: strategy.projectedROI.breakeven },
            ].map((m, i) => (
              <div key={i} className="roi-cell">
                <p className="roi-cell-label">{m.label}</p>
                <p className="roi-cell-val">{m.val}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Market Insight</p>
          <p className="strategy-block-text">{strategy.marketInsights}</p>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Capacity Advice</p>
          <p className="strategy-block-text">{strategy.capacityAdvice}</p>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Budget Advice</p>
          <p className="strategy-block-text">{strategy.budgetAdvice}</p>
        </div>

        <div className="strategy-block">
          <p className="strategy-block-label">Strategic Recommendations</p>
          {strategy.tips.map((tip, i) => (
            <div key={i} className="tip-item">
              <span className="tip-num">0{i + 1}</span>
              <span>{tip}</span>
            </div>
          ))}
        </div>

        {strategy.strengthTips.length > 0 && (
          <div className="strategy-block">
            <p className="strategy-block-label">Leverage Your Strengths</p>
            {strategy.strengthTips.map((tip, i) => (
              <div key={i} className="tip-item">
                <span className="tip-num">—</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        )}

        <div className="strategy-block">
          <p className="strategy-block-label">Long-Term Growth</p>
          {strategy.growthStrategy.map((item, i) => (
            <div key={i} className="growth-item">
              <span className="growth-arrow">→</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="action-row">
          <button className="action-primary" onClick={downloadPDF} disabled={isGeneratingPDF}>
            {isGeneratingPDF ? (
              <><div style={{ width: 14, height: 14, border: '1.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div> Generating…</>
            ) : (
              <><Download size={14} /> Download PDF</>
            )}
          </button>
          <button className="action-secondary" onClick={handleReset}>New strategy</button>
        </div>
      </div>
    );
  };

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Geist, sans-serif' }}>
        <p style={{ color: '#aaa', fontSize: 14 }}>Please log in to access AI Agent.</p>
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="ai-agent-root">
        <div ref={topRef} />
        <div className="agent-shell">
          {isThinking && renderThinking()}
          {!isThinking && step === 'welcome' && renderWelcome()}
          {!isThinking && step !== 'welcome' && step !== 'results' && renderQuestion(step)}
          {!isThinking && step === 'results' && (user?.role === 'student' ? renderUserResults() : renderOrganizerResults())}
        </div>
      </div>
    </>
  );
}