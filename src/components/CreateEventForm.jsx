import React, { useState, useRef, useEffect } from 'react';
import { Calendar, DollarSign, Upload, CheckCircle, ArrowLeft, ArrowRight, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CreateEventForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    eventType: 'Hackathon',
    description: '',
    category: '',
    startDate: '',
    endDate: '',
    duration: '',
    locationType: 'Offline',
    venue: '',
    city: '',
    state: '',
    onlineLink: '',
    ticketPrice: '',
    maxAttendees: '',
    termsAccepted: false
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Date Picker States
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [startMonth, setStartMonth] = useState(new Date());
  const [endMonth, setEndMonth] = useState(new Date());
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [startTime, setStartTime] = useState({ hours: 12, minutes: 0, period: 'PM' });
  const [endTime, setEndTime] = useState({ hours: 12, minutes: 0, period: 'PM' });
  
  const startPickerRef = useRef(null);
  const endPickerRef = useRef(null);

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (startPickerRef.current && !startPickerRef.current.contains(e.target)) {
        setShowStartPicker(false);
      }
      if (endPickerRef.current && !endPickerRef.current.contains(e.target)) {
        setShowEndPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };

  const formatDisplayDate = (date, time) => {
    if (!date) return 'Select date and time';
    const d = new Date(date);
    const hours = time.period === 'PM' && time.hours !== 12 ? time.hours + 12 : 
                  time.period === 'AM' && time.hours === 12 ? 0 : time.hours;
    d.setHours(hours);
    d.setMinutes(time.minutes);
    
    const day = d.getDate().toString().padStart(2, '0');
    const mon = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hrs = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    
    return `${day}/${mon}/${year}, ${hrs}:${mins}`;
  };

  const isDateDisabled = (date, isEndDate) => {
    if (!date) return false;
    if (isEndDate && selectedStartDate) {
      const min = new Date(selectedStartDate);
      min.setHours(0, 0, 0, 0);
      const check = new Date(date);
      check.setHours(0, 0, 0, 0);
      return check < min;
    }
    return false;
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date, selectedDate) => {
    if (!date || !selectedDate) return false;
    return date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

const handleConfirmStartDate = () => {
  if (selectedStartDate) {
    const finalDate = new Date(selectedStartDate);
    
    // Fix for 12-hour time conversion
    let hours = startTime.hours;
    if (startTime.period === 'PM' && hours !== 12) {
      hours = hours + 12;
    } else if (startTime.period === 'AM' && hours === 12) {
      hours = 0;
    }
    
    finalDate.setHours(hours, startTime.minutes, 0, 0);
    
    // Store in ISO format for consistency
    setFormData(prev => ({ 
      ...prev, 
      startDate: finalDate.toISOString() 
    }));
    
    setShowStartPicker(false);
    
    console.log('Start Date Set:', {
      selected: selectedStartDate,
      time: startTime,
      final: finalDate.toISOString()
    });
  }
};

const handleConfirmEndDate = () => {
  if (selectedEndDate) {
    const finalDate = new Date(selectedEndDate);
    
    // Fix for 12-hour time conversion
    let hours = endTime.hours;
    if (endTime.period === 'PM' && hours !== 12) {
      hours = hours + 12;
    } else if (endTime.period === 'AM' && hours === 12) {
      hours = 0;
    }
    
    finalDate.setHours(hours, endTime.minutes, 0, 0);
    
    // Validate that end date is after start date
    if (formData.startDate && finalDate <= new Date(formData.startDate)) {
      alert('End date and time must be after start date and time');
      return;
    }
    
    setFormData(prev => ({ 
      ...prev, 
      endDate: finalDate.toISOString() 
    }));
    
    setShowEndPicker(false);
    
    console.log('End Date Set:', {
      selected: selectedEndDate,
      time: endTime,
      final: finalDate.toISOString()
    });
  }
};

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'bannerImage') {
      setBannerFile(files[0]);
    } else if (name === 'galleryImages') {
      setGalleryFiles(Array.from(files));
    }
  };

const handleNext = () => {
  if (step === 1) {
    const errors = [];
    if (!formData.title?.trim()) errors.push('Event Title');
    if (!formData.eventType?.trim()) errors.push('Event Type');
    if (!formData.description?.trim()) errors.push('Description');
    if (!formData.category?.trim()) errors.push('Category');
    
    // Check if dates are set in formData (after confirmation)
    if (!formData.startDate) {
      errors.push('Start Date & Time - Please click Confirm after selecting');
    }
    if (!formData.endDate) {
      errors.push('End Date & Time - Please click Confirm after selecting');
    }
    
    if (!formData.locationType?.trim()) errors.push('Location Type');
    
    // Enhanced date validation - only if both dates exist
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const now = new Date();
      
      // Check if start date is in the past
      if (start < now) {
        errors.push('Start Date cannot be in the past');
      }
      
      // Check if end date is after start date
      if (end <= start) {
        errors.push('End Date must be after Start Date');
      }
      
      // Optional: Check if dates are too far in future (e.g., 2 years)
      const twoYearsFromNow = new Date();
      twoYearsFromNow.setFullYear(twoYearsFromNow.getFullYear() + 2);
      if (start > twoYearsFromNow) {
        errors.push('Start Date cannot be more than 2 years in the future');
      }
    }
    
    if (errors.length > 0) {
      alert(`Please fix the following:\n\n${errors.join('\n')}`);
      return;
    }
  }
  
  if (step === 2) {
    const errors = [];
    if (formData.ticketPrice === '' || formData.ticketPrice === null) {
      errors.push('Ticket Price (enter 0 for free events)');
    }
    if (!formData.maxAttendees) errors.push('Max Attendees');
    if (!formData.termsAccepted) errors.push('You must accept Terms & Conditions');
    
    if (errors.length > 0) {
      alert(`Please complete:\n\n${errors.join('\n')}`);
      return;
    }
  }
  
  setStep(prev => prev + 1);
};

const handleSubmit = async () => {
  setLoading(true);
  try {
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    const formDataToSend = new FormData();
    
    // Prepare the data object first
    const dataToSend = {
      ...formData,
      // Ensure dates are in ISO format
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
      // Ensure numbers are properly formatted
      ticketPrice: parseFloat(formData.ticketPrice) || 0,
      maxAttendees: parseInt(formData.maxAttendees) || 0,
      // Ensure booleans
      termsAccepted: Boolean(formData.termsAccepted)
    };
    
    console.log('Submitting event data:', dataToSend);
    
    // Append all form data
    Object.keys(dataToSend).forEach(key => {
      if (dataToSend[key] !== null && dataToSend[key] !== undefined && dataToSend[key] !== '') {
        formDataToSend.append(key, dataToSend[key]);
      }
    });
    
    // Append files
    if (bannerFile) {
      formDataToSend.append('bannerImage', bannerFile);
      console.log('Banner file attached:', bannerFile.name);
    }
    
    if (galleryFiles.length > 0) {
      galleryFiles.forEach(file => {
        formDataToSend.append('galleryImages', file);
      });
      console.log('Gallery files attached:', galleryFiles.length);
    }

    const res = await fetch(`${apiUrl}/api/events`, {
      method: 'POST',
      credentials: 'include',
      body: formDataToSend
    });
    
    const data = await res.json();
    
    console.log('Server response:', data);
    
    if (!res.ok) {
      throw new Error(data.message || `HTTP error! status: ${res.status}`);
    }
    
    if (data.success) {
      alert('Event created successfully! 🎉');
      window.location.href = '/organizer-dashboard/events';
    } else {
      throw new Error(data.message || 'Failed to create event');
    }
  } catch (error) {
    console.error('Submission error:', error);
    alert(`Error: ${error.message}`);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-24 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map(num => (
              <div key={num} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= num ? 'bg-indigo-600 text-white' : 'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>{num}</div>
                {num < 3 && <div className={`w-32 h-1 mx-2 ${step > num ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`} />}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm">
            <span className={step >= 1 ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-500'}>Basic Details</span>
            <span className={step >= 2 ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-500'}>Pricing & Capacity</span>
            <span className={step >= 3 ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-500'}>Media Upload</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-indigo-600" />
                Basic Event Details
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event Title *</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 dark:text-white"
                  placeholder="Enter event title" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event Type *</label>
                  <select name="eventType" value={formData.eventType} onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white">
                    <option>Hackathon</option>
                    <option>Concert</option>
                    <option>Seminar</option>
                    <option>Workshop</option>
                    <option>Conference</option>
                    <option>Festival</option>
                    <option>Sports</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category *</label>
                  <input type="text" name="category" value={formData.category} onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                    placeholder="e.g., Technology" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description *</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows={4}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                  placeholder="Describe your event..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Start Date Picker */}
                <div className="relative" ref={startPickerRef}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Start Date & Time <span className="text-red-500">*</span>
                  </label>
                  <button type="button" onClick={() => setShowStartPicker(!showStartPicker)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white text-left flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors">
                    <span className={!selectedStartDate ? 'text-gray-500' : ''}>
                      {formatDisplayDate(selectedStartDate, startTime)}
                    </span>
                    <Calendar className="w-5 h-5 text-gray-400" />
                  </button>

                  {showStartPicker && (
                    <div className="absolute z-50 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl p-4 w-96">
                      <div className="flex items-center justify-between mb-4">
                        <button type="button" onClick={() => setStartMonth(new Date(startMonth.getFullYear(), startMonth.getMonth() - 1))}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {monthNames[startMonth.getMonth()]} {startMonth.getFullYear()}
                        </h3>
                        <button type="button" onClick={() => setStartMonth(new Date(startMonth.getFullYear(), startMonth.getMonth() + 1))}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-2">
                        {dayNames.map(day => (
                          <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">{day}</div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-4">
                        {getDaysInMonth(startMonth).map((date, idx) => (
                          <button key={idx} type="button"
                            onClick={() => date && setSelectedStartDate(date)}
                            disabled={!date}
                            className={`aspect-square p-2 text-sm rounded-lg transition-all
                              ${!date ? 'invisible' : ''}
                              ${isSelected(date, selectedStartDate) ? 'bg-indigo-600 text-white font-semibold shadow-lg scale-105' : ''}
                              ${isToday(date) && !isSelected(date, selectedStartDate) ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 font-medium' : ''}
                              ${date && !isSelected(date, selectedStartDate) && !isToday(date) ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300' : ''}
                            `}>
                            {date?.getDate()}
                          </button>
                        ))}
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Time</span>
                        </div>
                        <div className="flex items-center justify-center gap-3">
                          <select value={startTime.hours} onChange={(e) => setStartTime(prev => ({ ...prev, hours: parseInt(e.target.value) }))}
                            className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 text-center">
                            {[...Array(12)].map((_, i) => (
                              <option key={i + 1} value={i + 1}>{(i + 1).toString().padStart(2, '0')}</option>
                            ))}
                          </select>
                          <span className="text-2xl font-bold text-gray-400">:</span>
                          <select value={startTime.minutes} onChange={(e) => setStartTime(prev => ({ ...prev, minutes: parseInt(e.target.value) }))}
                            className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 text-center">
                            {[...Array(12)].map((_, i) => (
                              <option key={i * 5} value={i * 5}>{(i * 5).toString().padStart(2, '0')}</option>
                            ))}
                          </select>
                          <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                            {['AM', 'PM'].map(period => (
                              <button key={period} type="button" onClick={() => setStartTime(prev => ({ ...prev, period }))}
                                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${
                                  startTime.period === period ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}>
                                {period}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="button" onClick={() => setShowStartPicker(false)}
                          className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium">
                          Cancel
                        </button>
                        <button type="button" onClick={handleConfirmStartDate} disabled={!selectedStartDate}
                          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* End Date Picker */}
                <div className="relative" ref={endPickerRef}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    End Date & Time <span className="text-red-500">*</span>
                  </label>
                  <button type="button" onClick={() => setShowEndPicker(!showEndPicker)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white text-left flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors">
                    <span className={!selectedEndDate ? 'text-gray-500' : ''}>
                      {formatDisplayDate(selectedEndDate, endTime)}
                    </span>
                    <Calendar className="w-5 h-5 text-gray-400" />
                  </button>

                  {showEndPicker && (
                    <div className="absolute z-50 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl p-4 w-96">
                      <div className="flex items-center justify-between mb-4">
                        <button type="button" onClick={() => setEndMonth(new Date(endMonth.getFullYear(), endMonth.getMonth() - 1))}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {monthNames[endMonth.getMonth()]} {endMonth.getFullYear()}
                        </h3>
                        <button type="button" onClick={() => setEndMonth(new Date(endMonth.getFullYear(), endMonth.getMonth() + 1))}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-2">
                        {dayNames.map(day => (
                          <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">{day}</div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-4">
                        {getDaysInMonth(endMonth).map((date, idx) => (
                          <button key={idx} type="button"
                            onClick={() => date && !isDateDisabled(date, true) && setSelectedEndDate(date)}
                            disabled={!date || isDateDisabled(date, true)}
                            className={`aspect-square p-2 text-sm rounded-lg transition-all
                              ${!date ? 'invisible' : ''}
                              ${isDateDisabled(date, true) ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed' : ''}
                              ${isSelected(date, selectedEndDate) ? 'bg-indigo-600 text-white font-semibold shadow-lg scale-105' : ''}
                              ${isToday(date) && !isSelected(date, selectedEndDate) ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 font-medium' : ''}
                              ${date && !isSelected(date, selectedEndDate) && !isToday(date) && !isDateDisabled(date, true) ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300' : ''}
                            `}>
                            {date?.getDate()}
                          </button>
                        ))}
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Time</span>
                        </div>
                        <div className="flex items-center justify-center gap-3">
                          <select value={endTime.hours} onChange={(e) => setEndTime(prev => ({ ...prev, hours: parseInt(e.target.value) }))}
                            className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 text-center">
                            {[...Array(12)].map((_, i) => (
                              <option key={i + 1} value={i + 1}>{(i + 1).toString().padStart(2, '0')}</option>
                            ))}
                          </select>
                          <span className="text-2xl font-bold text-gray-400">:</span>
                          <select value={endTime.minutes} onChange={(e) => setEndTime(prev => ({ ...prev, minutes: parseInt(e.target.value) }))}
                            className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 text-center">
                            {[...Array(12)].map((_, i) => (
                              <option key={i * 5} value={i * 5}>{(i * 5).toString().padStart(2, '0')}</option>
                            ))}
                          </select>
                          <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                            {['AM', 'PM'].map(period => (
                              <button key={period} type="button" onClick={() => setEndTime(prev => ({ ...prev, period }))}
                                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${
                                  endTime.period === period ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}>
                                {period}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="button" onClick={() => setShowEndPicker(false)}
                          className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium">
                          Cancel
                        </button>
                        <button type="button" onClick={handleConfirmEndDate} disabled={!selectedEndDate}
                          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration</label>
                <input type="text" name="duration" value={formData.duration} onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                  placeholder="e.g., 3 hours" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location Type *</label>
                <select name="locationType" value={formData.locationType} onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white">
                  <option>Offline</option>
                  <option>Online</option>
                  <option>Hybrid</option>
                </select>
              </div>

              {(formData.locationType === 'Offline' || formData.locationType === 'Hybrid') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Venue</label>
                    <input type="text" name="venue" value={formData.venue} onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="Venue name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City</label>
                    <input type="text" name="city" value={formData.city} onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="City" />
                  </div>
                </div>
              )}

              {(formData.locationType === 'Online' || formData.locationType === 'Hybrid') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Online Meeting Link</label>
                  <input type="url" name="onlineLink" value={formData.onlineLink} onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                    placeholder="https://meet.google.com/..." />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-indigo-600" />
                Pricing & Capacity
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ticket Price (₹) *</label>
                  <input type="number" name="ticketPrice" value={formData.ticketPrice} onChange={handleChange} min="0"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                    placeholder="500" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Platform charges 5% commission</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Attendees *</label>
                  <input type="number" name="maxAttendees" value={formData.maxAttendees} onChange={handleChange} min="1"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                    placeholder="100" />
                </div>
              </div>

              {formData.ticketPrice && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-4">
                  <h3 className="font-semibold text-indigo-900 dark:text-indigo-300 mb-2">Revenue Breakdown</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-700 dark:text-gray-300">Ticket Price:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">₹{formData.ticketPrice}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700 dark:text-gray-300">Platform Commission (5%):</span>
                      <span className="font-semibold text-red-600 dark:text-red-400">-₹{(formData.ticketPrice * 0.05).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-indigo-200 dark:border-indigo-700">
                      <span className="text-gray-700 dark:text-gray-300">You'll Receive:</span>
                      <span className="font-bold text-green-600 dark:text-green-400">₹{(formData.ticketPrice * 0.95).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <input type="checkbox" name="termsAccepted" checked={formData.termsAccepted} onChange={handleChange}
                  className="mt-1 w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500" />
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  <p className="font-medium mb-1">Terms & Conditions</p>
                  <p>I agree that a 5% platform commission will be deducted from each ticket sale. I accept responsibility for the event content and attendee safety.</p>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Upload className="w-6 h-6 text-indigo-600" />
                Media Upload
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event Banner Image</label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                  <input type="file" name="bannerImage" onChange={handleFileChange} accept="image/*" className="hidden" id="bannerUpload" />
                  <label htmlFor="bannerUpload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-400">Click to upload banner image</p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                    {bannerFile && <p className="text-sm text-green-600 dark:text-green-400 mt-2">✓ {bannerFile.name}</p>}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gallery Images (Optional)</label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                  <input type="file" name="galleryImages" onChange={handleFileChange} accept="image/*" multiple className="hidden" id="galleryUpload" />
                  <label htmlFor="galleryUpload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-400">Click to upload gallery images</p>
                    <p className="text-xs text-gray-500 mt-1">Up to 5 images</p>
                    {galleryFiles.length > 0 && <p className="text-sm text-green-600 dark:text-green-400 mt-2">✓ {galleryFiles.length} image(s) selected</p>}
                  </label>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-green-900 dark:text-green-300">Ready to Submit!</h3>
                    <p className="text-sm text-green-700 dark:text-green-400 mt-1">Your event will be reviewed and published within 24 hours.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
            {step > 1 && (
              <button onClick={() => setStep(prev => prev - 1)}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
            
            {step < 3 ? (
              <button onClick={handleNext}
                className="ml-auto px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2">
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading}
                className="ml-auto px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Event'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}