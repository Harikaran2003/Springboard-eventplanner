import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus, Search, Bell, User, LogOut, Menu, X, Info, CheckCircle, Clock, AlertCircle, Star, Sparkles, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api';
import FeedbackForm from '../components/FeedbackForm';
import { getStripe } from '../services/stripeService';
import { generateTicketPDF } from '../utils/ticketGenerator';

const UserDashboardReal = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [packages, setPackages] = useState([]);
  const [services, setServices] = useState([]);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [enquiryData, setEnquiryData] = useState({ subject: '', message: '' });
  const [bookingData, setBookingData] = useState({ eventId: '', specialRequests: '' });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('events');
  const [showEventEnquiryForm, setShowEventEnquiryForm] = useState(false);
  const [selectedEventForEnquiry, setSelectedEventForEnquiry] = useState(null);
  const [eventEnquiryData, setEventEnquiryData] = useState({ subject: '', message: '' });
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [selectedEventForFeedback, setSelectedEventForFeedback] = useState(null);
  const [userFeedback, setUserFeedback] = useState([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState(null);
  const [bookingPayments, setBookingPayments] = useState({});
  const [cardElement, setCardElement] = useState(null);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
      navigate('/login');
    } else {
      setCurrentUser(user);
      fetchEvents();
      fetchPackages();
      fetchServices();
      fetchUserNotifications(user.userId);
      fetchUserBookings(user.userId);
    }
  }, [navigate]);

  // Initialize Stripe Elements when payment form is shown
  useEffect(() => {
    let cardElementInstance;
    
    if (showPaymentForm && selectedBookingForPayment) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(async () => {
        const stripe = await getStripe();
        const elements = stripe.elements();
        
        cardElementInstance = elements.create('card', {
          style: {
            base: {
              fontSize: '16px',
              color: '#424770',
              '::placeholder': {
                color: '#aab7c4',
              },
            },
            invalid: {
              color: '#9e2146',
            },
          },
        });
        
        cardElementInstance.mount('#card-element');
        setCardElement(cardElementInstance);
        
        // Handle real-time validation errors
        cardElementInstance.on('change', ({error}) => {
          const displayError = document.getElementById('card-errors');
          if (error) {
            displayError.textContent = error.message;
          } else {
            displayError.textContent = '';
          }
        });
      }, 100);
      
      return () => {
        clearTimeout(timer);
        if (cardElementInstance) {
          cardElementInstance.destroy();
        }
      };
    }
  }, [showPaymentForm, selectedBookingForPayment]);

  const fetchEvents = async () => {
    try {
      const data = await ApiService.getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
      // Mock data as fallback
      const mockEvents = [
        {
          id: 1,
          name: 'Corporate Conference',
          description: 'Annual corporate conference with keynote speakers and networking opportunities',
          eventDate: '2023-12-15T10:00:00',
          eventPackage: { id: 1, name: 'Premium', price: 5000 },
          services: [
            { id: 1, name: 'Catering', description: 'Full catering service' },
            { id: 2, name: 'Audio Visual', description: 'Professional sound and lighting' }
          ]
        },
        {
          id: 2,
          name: 'Wedding Reception',
          description: 'Elegant wedding reception with full service',
          eventDate: '2023-11-20T16:00:00',
          eventPackage: { id: 2, name: 'Deluxe', price: 8000 },
          services: [
            { id: 1, name: 'Catering', description: 'Gourmet catering service' },
            { id: 3, name: 'Decorations', description: 'Floral arrangements and decorations' }
          ]
        },
        {
          id: 3,
          name: 'Birthday Party',
          description: 'Fun birthday celebration for all ages',
          eventDate: '2023-10-25T14:00:00',
          eventPackage: { id: 3, name: 'Basic', price: 1500 },
          services: [
            { id: 4, name: 'Entertainment', description: 'DJ and dance floor' }
          ]
        }
      ];
      setEvents(mockEvents);
    }
  };

  const fetchPackages = async () => {
    try {
      const data = await ApiService.getPackages();
      setPackages(data);
    } catch (error) {
      console.error('Error fetching packages:', error);
      // Mock data as fallback
      const mockPackages = [
        { id: 1, name: 'Basic', price: 1500, description: 'Essential event planning services' },
        { id: 2, name: 'Premium', price: 5000, description: 'Comprehensive event planning with premium services' },
        { id: 3, name: 'Deluxe', price: 8000, description: 'All-inclusive luxury event planning' }
      ];
      setPackages(mockPackages);
    }
  };

  const fetchServices = async () => {
    try {
      const data = await ApiService.getServices();
      setServices(data);
    } catch (error) {
      console.error('Error fetching services:', error);
      // Mock data as fallback
      const mockServices = [
        { id: 1, name: 'Catering', description: 'Professional catering services' },
        { id: 2, name: 'Audio Visual', description: 'Sound and lighting equipment' },
        { id: 3, name: 'Decorations', description: 'Floral arrangements and decorations' },
        { id: 4, name: 'Entertainment', description: 'DJ, band, or other entertainment' }
      ];
      setServices(mockServices);
    }
  };

  const fetchUserNotifications = async (userId) => {
    try {
      const data = await ApiService.getNotificationsByUserId(userId);
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      await ApiService.markNotificationAsRead(notificationId);
      
      // Update local state
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      ));
      setUnreadCount(prev => prev - 1);
      
      // Refresh notifications
      if (currentUser) {
        fetchUserNotifications(currentUser.userId);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const fetchUserBookings = async (userId) => {
    try {
      const data = await ApiService.getBookingsByUserId(userId);
      setBookings(data);
      
      // Fetch payments for each booking
      const paymentsData = {};
      for (const booking of data) {
        try {
          const payments = await ApiService.getPaymentsByBookingId(booking.id);
          paymentsData[booking.id] = payments;
        } catch (error) {
          console.error(`Error fetching payments for booking ${booking.id}:`, error);
          paymentsData[booking.id] = [];
        }
      }
      setBookingPayments(paymentsData);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  const handleSetActiveTab = (tab) => {
    setActiveTab(tab);
    // Refresh notifications when switching to the notifications tab
    if (tab === 'notifications' && currentUser) {
      fetchUserNotifications(currentUser.userId);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    try {
      // Fix the data structure to match the backend DTO
      const enquiryDataWithUser = {
        userId: currentUser.userId, // Use userId instead of user object
        subject: enquiryData.subject,
        message: enquiryData.message
      };
      
      await ApiService.createEnquiry(enquiryDataWithUser);
      
      alert('Enquiry submitted successfully!');
      setEnquiryData({ subject: '', message: '' });
      setShowEnquiryForm(false);
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      alert('Error submitting enquiry. Please try again.');
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      // Fix the data structure to match the backend DTO
      const bookingDataWithUser = {
        userId: currentUser.userId, // Use userId instead of user object
        eventId: selectedEvent.id,
        specialRequests: bookingData.specialRequests
      };
      
      await ApiService.createBooking(bookingDataWithUser);
      
      alert('Booking request submitted successfully!');
      setBookingData({ eventId: '', specialRequests: '' });
      setShowBookingForm(false);
      setSelectedEvent(null);
      
      // Refresh bookings
      if (currentUser) {
        fetchUserBookings(currentUser.userId);
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      alert('Error submitting booking. Please try again.');
    }
  };

  const handleEventEnquirySubmit = async (e) => {
    e.preventDefault();
    try {
      // Include event information in the subject
      const subjectWithEvent = `[${selectedEventForEnquiry?.name}] ${eventEnquiryData.subject}`;
      
      const enquiryDataWithUser = {
        userId: currentUser.userId,
        subject: subjectWithEvent,
        message: eventEnquiryData.message
      };
      
      await ApiService.createEnquiry(enquiryDataWithUser);
      
      alert('Enquiry submitted successfully!');
      setEventEnquiryData({ subject: '', message: '' });
      setShowEventEnquiryForm(false);
      setSelectedEventForEnquiry(null);
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      alert('Error submitting enquiry. Please try again.');
    }
  };

  const openEventEnquiryForm = (event) => {
    setSelectedEventForEnquiry(event);
    setEventEnquiryData({ subject: '', message: '' });
    setShowEventEnquiryForm(true);
  };

  const formatDate = (dateString) => {
    // Handle null or undefined dates
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      };
      return date.toLocaleDateString(undefined, options);
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const openBookingForm = (event) => {
    setSelectedEvent(event);
    setBookingData({ eventId: event.id, specialRequests: '' });
    setShowBookingForm(true);
  };

  const openFeedbackForm = (event) => {
    console.log('Opening feedback form for event:', event); // Debug log
    setSelectedEventForFeedback(event);
    setShowFeedbackForm(true);
  };

  const openPaymentForm = (booking) => {
    setSelectedBookingForPayment(booking);
    setShowPaymentForm(true);
  };

  const handleFeedbackSubmit = async (feedbackData) => {
    try {
      console.log('Submitting feedback data:', feedbackData); // Debug log
      const feedbackWithUser = {
        userId: currentUser.userId,
        eventId: feedbackData.eventId,
        rating: feedbackData.rating,
        comment: feedbackData.comment
      };
      
      const result = await ApiService.createFeedback(feedbackWithUser);
      console.log('Feedback submission result:', result); // Debug log
      
      alert('Feedback submitted successfully!');
      setShowFeedbackForm(false);
      setSelectedEventForFeedback(null);
      
      // Refresh bookings to update feedback status
      fetchUserBookings(currentUser.userId);
      
      // Also refresh feedback in admin dashboard
      // We'll need to implement a way to notify admin dashboard about new feedback
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Error submitting feedback. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowBookingForm(false)}></div>
            <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">Book Event: {selectedEvent?.name}</h3>
                    <div className="mt-2">
                      <form onSubmit={handleBookingSubmit}>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700">Event</label>
                          <div className="mt-1 text-gray-900">{selectedEvent?.name}</div>
                        </div>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700">Package</label>
                          <div className="mt-1 text-gray-900">{selectedEvent?.eventPackage?.name} - ${selectedEvent?.eventPackage?.price}</div>
                        </div>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700">Event Price</label>
                          <div className="mt-1 text-gray-900 font-bold">${selectedEvent?.price || 0}</div>
                        </div>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700">Services</label>
                          <div className="mt-1">
                            {selectedEvent?.services?.map(service => (
                              <div key={service.id} className="text-gray-900">{service.name}</div>
                            ))}
                          </div>
                        </div>
                        <div className="mb-4">
                          <label htmlFor="specialRequests" className="block text-sm font-medium text-gray-700">Special Requests</label>
                          <textarea
                            id="specialRequests"
                            rows={3}
                            className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            value={bookingData.specialRequests}
                            onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})}
                          />
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-4 py-2 text-base font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleBookingSubmit}
                >
                  Submit Booking
                </button>
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-4 py-2 mt-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setShowBookingForm(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enquiry Form Modal */}
      {showEnquiryForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowEnquiryForm(false)}></div>
            <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-2xl font-bold leading-6 text-gray-900 mb-4 pb-2 border-b border-gray-200">Submit Enquiry</h3>
                    <div className="mt-2">
                      <form onSubmit={handleEnquirySubmit}>
                        <div className="mb-6">
                          <label htmlFor="subject" className="block text-lg font-semibold text-gray-800 mb-2">
                            Subject
                          </label>
                          <input
                            type="text"
                            id="subject"
                            className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all duration-200 hover:border-gray-400"
                            value={enquiryData.subject}
                            onChange={(e) => setEnquiryData({...enquiryData, subject: e.target.value})}
                            required
                            placeholder="Enter subject for your enquiry"
                          />
                        </div>
                        <div className="mb-6">
                          <label htmlFor="message" className="block text-lg font-semibold text-gray-800 mb-2">
                            Message
                          </label>
                          <textarea
                            id="message"
                            rows={5}
                            className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all duration-200 hover:border-gray-400"
                            value={enquiryData.message}
                            onChange={(e) => setEnquiryData({...enquiryData, message: e.target.value})}
                            required
                            placeholder="Describe your enquiry in detail..."
                          />
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-6 py-3 text-base font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 border border-transparent rounded-xl shadow-sm hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-300 transform hover:scale-105"
                  onClick={handleEnquirySubmit}
                >
                  <Send className="mr-2" size={20} />
                  Submit Enquiry
                </button>
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-6 py-3 mt-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-xl shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-200"
                  onClick={() => setShowEnquiryForm(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event-Specific Enquiry Form Modal */}
      {showEventEnquiryForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowEventEnquiryForm(false)}></div>
            <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-2xl font-bold leading-6 text-gray-900 mb-4 pb-2 border-b border-gray-200">Enquire about: {selectedEventForEnquiry?.name}</h3>
                    <div className="mt-2">
                      <form onSubmit={handleEventEnquirySubmit}>
                        <div className="mb-6 bg-gray-50 rounded-lg p-4">
                          <label className="block text-lg font-semibold text-gray-800 mb-2">Event Details</label>
                          <div className="mt-1 text-gray-900 font-medium text-lg">{selectedEventForEnquiry?.name}</div>
                          <div className="mt-1 text-sm text-gray-500">{formatDate(selectedEventForEnquiry?.eventDate)}</div>
                        </div>
                        <div className="mb-6">
                          <label htmlFor="eventEnquirySubject" className="block text-lg font-semibold text-gray-800 mb-2">
                            Subject
                          </label>
                          <input
                            type="text"
                            id="eventEnquirySubject"
                            className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all duration-200 hover:border-gray-400"
                            value={eventEnquiryData.subject}
                            onChange={(e) => setEventEnquiryData({...eventEnquiryData, subject: e.target.value})}
                            required
                            placeholder="Enter subject for your enquiry"
                          />
                        </div>
                        <div className="mb-6">
                          <label htmlFor="eventEnquiryMessage" className="block text-lg font-semibold text-gray-800 mb-2">
                            Message
                          </label>
                          <textarea
                            id="eventEnquiryMessage"
                            rows={5}
                            className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all duration-200 hover:border-gray-400"
                            value={eventEnquiryData.message}
                            onChange={(e) => setEventEnquiryData({...eventEnquiryData, message: e.target.value})}
                            required
                            placeholder="Describe your enquiry about this event..."
                          />
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-6 py-3 text-base font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 border border-transparent rounded-xl shadow-sm hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-300 transform hover:scale-105"
                  onClick={handleEventEnquirySubmit}
                >
                  <Send className="mr-2" size={20} />
                  Submit Enquiry
                </button>
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-6 py-3 mt-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-xl shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-200"
                  onClick={() => setShowEventEnquiryForm(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="flex items-center justify-between px-4 py-5 border-b border-gray-200">
              <h2 className="text-lg font-semibold">Menu</h2>
              <button onClick={() => setSidebarOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <nav className="px-2 py-4 space-y-1">
                <button 
                  onClick={() => handleSetActiveTab('events')}
                  className={`${
                    activeTab === 'events' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Calendar className="mr-4 h-6 w-6 text-gray-500" />
                  My Events
                </button>
                <button 
                  onClick={() => handleSetActiveTab('bookings')}
                  className={`${
                    activeTab === 'bookings' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Clock className="mr-4 h-6 w-6 text-gray-500" />
                  My Bookings
                </button>
                <button 
                  onClick={() => handleSetActiveTab('notifications')}
                  className={`${
                    activeTab === 'notifications' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Bell className="mr-4 h-6 w-6 text-gray-500" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-auto inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <button 
                  onClick={() => setShowBookingForm(true)}
                  className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-2 py-2 text-base font-medium rounded-md w-full text-left"
                >
                  <Plus className="mr-4 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                  Book Event
                </button>
                <button 
                  onClick={() => setShowEnquiryForm(true)}
                  className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-2 py-2 text-base font-medium rounded-md w-full text-left"
                >
                  <Info className="mr-4 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                  Submit Enquiry
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
      
      {/* Main content */}
      <div className="md:flex">
        {/* Sidebar */}
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
          <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-white">
            <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
              <div className="flex items-center flex-shrink-0 px-4">
                <h1 className="text-xl font-bold text-gray-800">Event Planner</h1>
              </div>
              <div className="mt-5 flex-1 flex flex-col">
                <nav className="flex-1 px-2 space-y-1">
                  <button 
                    onClick={() => handleSetActiveTab('events')}
                    className={`${
                      activeTab === 'events' 
                        ? 'bg-gray-100 text-gray-900' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left`}
                  >
                    <Calendar className="mr-3 h-6 w-6 text-gray-500" />
                    My Events
                  </button>
                  <button 
                    onClick={() => handleSetActiveTab('bookings')}
                    className={`${
                      activeTab === 'bookings' 
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                    } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                  >
                    <Clock className="mr-3 h-6 w-6 text-gray-500" />
                    My Bookings
                  </button>
                  <button 
                    onClick={() => handleSetActiveTab('notifications')}
                    className={`${
                      activeTab === 'notifications' 
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                    } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                  >
                    <Bell className="mr-3 h-6 w-6 text-gray-500" />
                    Notifications
                    {unreadCount > 0 && (
                      <span className="ml-auto inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button 
                    onClick={() => setShowBookingForm(true)}
                    className="text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900 group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200"
                  >
                    <Plus className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                    Book Event
                  </button>
                  <button 
                    onClick={() => setShowEnquiryForm(true)}
                    className="text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900 group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200"
                  >
                    <Info className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                    Submit Enquiry
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
        
        {/* Content area */}
        <div className="md:pl-64 flex flex-col flex-1">
          {/* Top bar */}
          <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 bg-white shadow">
            <button
              type="button"
              className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="flex-1 px-4 flex justify-between">
              <div className="flex-1 flex">
                <div className="w-full flex md:ml-0">
                  <div className="relative w-full text-gray-400 focus-within:text-gray-600">
                    <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
                      <Search size={20} />
                    </div>
                    <input
                      className="block w-full h-full pl-8 pr-3 py-2 border-transparent text-gray-900 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-0 focus:border-transparent sm:text-sm"
                      placeholder="Search events"
                      type="search"
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center">
                <button className="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none relative">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <div className="ml-3 relative">
                  <div className="flex items-center">
                    <button className="flex items-center text-sm rounded-full focus:outline-none">
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
                        <User size={20} />
                      </div>
                      <span className="ml-2 text-gray-700 hidden md:block">{currentUser?.email}</span>
                    </button>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="ml-3 flex items-center text-sm rounded-full focus:outline-none text-gray-700 hover:text-gray-900 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-3 py-1 rounded-lg transition-all duration-200 shadow hover:shadow-md"
                >
                  <LogOut size={20} className="mr-1" />
                  <span className="hidden md:block">Logout</span>
                </button>
              </div>
            </div>
          </div>
          
          {/* Main content */}
          <main className="flex-1">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                <h1 className="text-2xl font-semibold text-gray-900">User Dashboard</h1>
              </div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                <div className="py-4">
                  <div className="rounded-lg">
                    {activeTab === 'events' && (
                      <div className="mb-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Available Events</h2>
                        {events.length === 0 ? (
                          <div className="text-center py-12">
                            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No events</h3>
                            <p className="mt-1 text-sm text-gray-500">Get started by booking your first event.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {events.map((event) => (
                              <motion.div
                                key={event.id}
                                whileHover={{ y: -5 }}
                                className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200"
                              >
                                <div className="p-6">
                                  <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">{event.name}</h3>
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                      {formatDate(event.eventDate)}
                                    </span>
                                  </div>
                                  <div className="mt-4">
                                    <p className="text-sm text-gray-500">{event.description}</p>
                                  </div>
                                  <div className="mt-4">
                                    <div className="flex items-center text-sm text-gray-500">
                                      <CheckCircle className="flex-shrink-0 mr-1.5 h-5 w-5 text-green-400" />
                                      Package: {event.eventPackage?.name} (${event.eventPackage?.price})
                                    </div>
                                  </div>
                                  <div className="mt-4">
                                    <h4 className="text-sm font-medium text-gray-700">Services:</h4>
                                    <ul className="mt-1 space-y-1">
                                      {event.services?.map(service => (
                                        <li key={service.id} className="flex items-center text-sm text-gray-500">
                                          <CheckCircle className="flex-shrink-0 mr-1.5 h-4 w-4 text-green-400" />
                                          {service.name}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div className="mt-6">
                                    <button 
                                      onClick={() => openBookingForm(event)}
                                      className="w-full px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg mb-2"
                                    >
                                      Book Event
                                    </button>
                                    <button 
                                      onClick={() => openEventEnquiryForm(event)}
                                      className="w-full px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-md hover:shadow-lg"
                                    >
                                      Ask Question
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    
                    {activeTab === 'notifications' && (
                      <div className="bg-white rounded-xl shadow-md p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Notifications</h2>
                        {notifications.length === 0 ? (
                          <div className="text-center py-12">
                            <Bell className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No notifications</h3>
                            <p className="mt-1 text-sm text-gray-500">You're all caught up!</p>
                          </div>
                        ) : (
                          <div className="flow-root">
                            <ul className="divide-y divide-gray-200">
                              {notifications.map((notification) => (
                                <li key={notification.id} className="py-4">
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                      {notification.isRead ? (
                                        <CheckCircle className="h-6 w-6 text-green-500" />
                                      ) : (
                                        <AlertCircle className="h-6 w-6 text-yellow-500" />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1 px-4">
                                      <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-medium text-gray-900">{notification.title}</h3>
                                        <p className="text-sm text-gray-500">{formatDate(notification.createdAt)}</p>
                                      </div>
                                      <p className="mt-1 text-sm text-gray-500">{notification.message}</p>
                                    </div>
                                    {!notification.isRead && (
                                      <div className="flex-shrink-0">
                                        <button
                                          onClick={() => markNotificationAsRead(notification.id)}
                                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                                        >
                                          Mark as read
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {activeTab === 'bookings' && (
                      <div className="bg-white rounded-xl shadow-md p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">My Bookings</h2>
                        {bookings.length === 0 ? (
                          <div className="text-center py-12">
                            <Clock className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings</h3>
                            <p className="mt-1 text-sm text-gray-500">You haven't made any bookings yet.</p>
                          </div>
                        ) : (
                          <div className="flow-root">
                            <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                              <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                                <table className="min-w-full divide-y divide-gray-300">
                                  <thead>
                                    <tr>
                                      <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0">Booking ID</th>
                                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Event</th>
                                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Date</th>
                                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Special Requests</th>
                                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Payment Status</th>
                                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Actions</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200">
                                    {bookings.map((booking) => (
                                      <tr key={booking.id}>
                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-0">#{booking.id}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{booking.event?.name || 'N/A'}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{formatDate(booking.bookingDate) || 'N/A'}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                          <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${getStatusColor(booking.status || 'PENDING')}`}>
                                            {booking.status || 'PENDING'}
                                          </span>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                          {booking.specialRequests || 'None'}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                          {bookingPayments[booking.id] && bookingPayments[booking.id].length > 0 ? (
                                            <span className="inline-flex rounded-full px-2 text-xs font-semibold leading-5 bg-green-100 text-green-800">
                                              Paid
                                            </span>
                                          ) : (
                                            <span className="inline-flex rounded-full px-2 text-xs font-semibold leading-5 bg-yellow-100 text-yellow-800">
                                              Pending
                                            </span>
                                          )}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                          {booking.status === 'CONFIRMED' && (
                                            <div className="flex space-x-2">
                                              {(!bookingPayments[booking.id] || bookingPayments[booking.id].length === 0) && (
                                                <button
                                                  onClick={() => openPaymentForm(booking)}
                                                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                                                >
                                                  <span className="mr-1">💳</span>
                                                  Pay Now
                                                </button>
                                              )}
                                              <button
                                                onClick={() => openFeedbackForm(booking.event)}
                                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 focus:outline-none shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                                                disabled={!booking.event}
                                              >
                                                <Star className="mr-1 h-4 w-4" />
                                                Give Feedback
                                              </button>
                                            </div>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {activeTab === 'events' && (
                      <div className="bg-white rounded-xl shadow-md p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <button 
                            onClick={() => setShowBookingForm(true)}
                            className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg text-white group"
                          >
                            <Plus className="h-8 w-8 text-white mb-2 group-hover:rotate-12 transition-transform duration-300" />
                            <span className="text-sm font-medium text-white">Book Event</span>
                          </button>
                          <button 
                            onClick={() => setShowEnquiryForm(true)}
                            className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-green-500 to-green-600 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg text-white group"
                          >
                            <Info className="h-8 w-8 text-white mb-2 group-hover:rotate-12 transition-transform duration-300" />
                            <span className="text-sm font-medium text-white">Submit Enquiry</span>
                          </button>
                          <button 
                            onClick={() => handleSetActiveTab('events')}
                            className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg text-white group"
                          >
                            <Search className="h-8 w-8 text-white mb-2 group-hover:rotate-12 transition-transform duration-300" />
                            <span className="text-sm font-medium text-white">Browse Events</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
          
          {/* Feedback Form Modal */}
          {showFeedbackForm && (
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowFeedbackForm(false)}></div>
                <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                  <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">Feedback for: {selectedEventForFeedback?.name}</h3>
                        <div className="mt-2">
                          <FeedbackForm 
                            eventId={selectedEventForFeedback?.id}
                            onSubmit={handleFeedbackSubmit}
                            onCancel={() => setShowFeedbackForm(false)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Form Modal */}
          {showPaymentForm && (
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowPaymentForm(false)}></div>
                <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                  <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">Payment for: {selectedBookingForPayment?.event?.name}</h3>
                        <div className="mt-2">
                          {bookingPayments[selectedBookingForPayment?.id] && bookingPayments[selectedBookingForPayment?.id].length > 0 ? (
                            <div className="mb-4 p-4 bg-green-50 rounded-md">
                              <h4 className="text-md font-medium text-green-800">Payment Already Processed</h4>
                              <p className="text-sm text-green-700">This booking has already been paid.</p>
                              <div className="mt-2">
                                {bookingPayments[selectedBookingForPayment?.id].map(payment => (
                                  <div key={payment.id} className="text-sm text-gray-700">
                                    <div>Amount: ${payment.amount}</div>
                                    <div>Method: {payment.paymentMethod}</div>
                                    <div>Status: {payment.paymentStatus}</div>
                                    <div>Date: {formatDate(payment.createdAt)}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Event</label>
                                <div className="mt-1 text-gray-900 font-medium">{selectedBookingForPayment?.event?.name}</div>
                              </div>
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Amount</label>
                                <div className="mt-1 text-gray-900 font-bold">${selectedBookingForPayment?.event?.price || 0}</div>
                              </div>
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Booking ID</label>
                                <div className="mt-1 text-gray-900">#{selectedBookingForPayment?.id}</div>
                              </div>
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                                <div className="mt-2">
                                  <div className="flex items-center mb-2">
                                    <input
                                      type="radio"
                                      id="credit-card"
                                      name="payment-method"
                                      value="Credit Card"
                                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                      defaultChecked
                                    />
                                    <label htmlFor="credit-card" className="ml-2 block text-sm text-gray-700">Credit Card</label>
                                  </div>
                                  <div className="flex items-center mb-2">
                                    <input
                                      type="radio"
                                      id="paypal"
                                      name="payment-method"
                                      value="PayPal"
                                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                    />
                                    <label htmlFor="paypal" className="ml-2 block text-sm text-gray-700">PayPal</label>
                                  </div>
                                  <div className="flex items-center">
                                    <input
                                      type="radio"
                                      id="bank-transfer"
                                      name="payment-method"
                                      value="Bank Transfer"
                                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                    />
                                    <label htmlFor="bank-transfer" className="ml-2 block text-sm text-gray-700">Bank Transfer</label>
                                  </div>
                                </div>
                              </div>
                              <div className="mb-4" id="card-element-container">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Card Information</label>
                                <div id="card-element" className="p-3 border border-gray-300 rounded-md"></div>
                                <div id="card-errors" className="text-red-500 text-sm mt-1" role="alert"></div>
                                <div className="text-xs text-gray-500 mt-2">
                                  Note: In test mode, use test card numbers like 4242 4242 4242 4242
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full px-4 py-2 text-base font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={async (event) => {
                        // Process payment
                        try {
                          // Disable button during processing
                          const button = event.target;
                          button.disabled = true;
                          button.textContent = 'Processing...';
                          
                          // Get selected payment method
                          const selectedPaymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'Credit Card';
                          
                          // For credit card payments, use Stripe
                          if (selectedPaymentMethod === 'Credit Card') {
                            const amount = parseFloat(selectedBookingForPayment?.event?.price) || 0;
                            
                            // Validate amount before processing
                            if (amount <= 0) {
                              throw new Error('Invalid payment amount. Please check the event price.');
                            }
                            
                            // Stripe requires amounts in cents (smallest currency unit)
                            const amountInCents = Math.round(amount * 100);
                            
                            // Ensure amount meets Stripe's minimum ($0.50 USD)
                            if (amountInCents < 50) {
                              throw new Error('Payment amount is below the minimum allowed by Stripe ($0.50). Current amount: $' + amount.toFixed(2));
                            }
                            
                            console.log('Processing payment with amount:', amount, 'amountInCents:', amountInCents);
                            
                            // Create payment intent on the backend
                            const response = await fetch('http://localhost:8082/api/stripe/create-payment-intent', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')).token : ''}`
                              },
                              body: JSON.stringify({
                                amount: amount,
                                currency: 'usd',
                                description: `Payment for ${selectedBookingForPayment?.event?.name}`
                              })
                            });
                            
                            const paymentIntentData = await response.json();
                            
                            if (paymentIntentData.error) {
                              throw new Error(paymentIntentData.error);
                            }
                            
                            // Confirm the payment using Stripe
                            const stripe = await getStripe();
                            const result = await stripe.confirmCardPayment(paymentIntentData.clientSecret, {
                              payment_method: {
                                card: cardElement,
                                billing_details: {
                                  name: currentUser?.email || 'Customer'
                                }
                              }
                            });
                            
                            if (result.error) {
                              throw new Error(result.error.message);
                            } else {
                              // Payment succeeded, save payment record
                              const paymentData = {
                                bookingId: selectedBookingForPayment?.id,
                                amount: amount,
                                paymentMethod: 'Credit Card'
                              };
                              
                              await ApiService.createPayment(paymentData);
                              
                              // Fetch the created payment to get full details
                              const payments = await ApiService.getPaymentsByBookingId(selectedBookingForPayment?.id);
                              const latestPayment = payments.length > 0 ? payments[payments.length - 1] : null;
                              
                              // Show success message on the web page
                              setPaymentSuccessData({
                                booking: selectedBookingForPayment,
                                event: selectedBookingForPayment.event,
                                payment: latestPayment
                              });
                              setShowPaymentSuccess(true);
                              setShowPaymentForm(false);
                              
                              // Generate and download ticket
                              if (latestPayment) {
                                generateTicketPDF(selectedBookingForPayment, selectedBookingForPayment.event, latestPayment);
                              }
                              
                              // Refresh bookings to update payment status
                              fetchUserBookings(currentUser.userId);
                            }
                          } else {
                            // For other payment methods, use the existing flow
                            const amount = parseFloat(selectedBookingForPayment?.event?.price) || 0;
                            
                            // Validate amount before processing
                            if (amount <= 0) {
                              throw new Error('Invalid payment amount. Please check the event price.');
                            }
                            
                            // Ensure amount meets minimum requirement for other payment methods
                            if (amount < 0.50) {
                              throw new Error('Payment amount is below the minimum allowed ($0.50). Current amount: $' + amount.toFixed(2));
                            }
                            
                            const paymentData = {
                              bookingId: selectedBookingForPayment?.id,
                              amount: amount,
                              paymentMethod: selectedPaymentMethod
                            };
                            
                            console.log('Processing non-credit card payment with data:', paymentData);
                            // Check if paymentData is valid before sending
                            if (!paymentData.bookingId || paymentData.amount === undefined || paymentData.amount === null || isNaN(paymentData.amount)) {
                              throw new Error('Invalid payment data');
                            }
                            await ApiService.createPayment(paymentData);
                            
                            // Fetch the created payment to get full details
                            const payments = await ApiService.getPaymentsByBookingId(selectedBookingForPayment?.id);
                            const latestPayment = payments.length > 0 ? payments[payments.length - 1] : null;
                            
                            // Show success message on the web page
                            setPaymentSuccessData({
                              booking: selectedBookingForPayment,
                              event: selectedBookingForPayment.event,
                              payment: latestPayment
                            });
                            setShowPaymentSuccess(true);
                            setShowPaymentForm(false);
                            
                            // Generate and download ticket
                            if (latestPayment) {
                              generateTicketPDF(selectedBookingForPayment, selectedBookingForPayment.event, latestPayment);
                            }
                            
                            // Refresh bookings to update payment status
                            fetchUserBookings(currentUser.userId);
                          }
                        } catch (error) {
                          console.error('Error processing payment:', error);
                          alert(`Error processing payment: ${error.message}`);
                        } finally {
                          // Re-enable button after processing
                          const button = event.target;
                          button.disabled = false;
                          button.textContent = 'Process Payment';
                        }
                      }}
                    >
                      Process Payment
                    </button>
                    <button
                      type="button"
                      className="inline-flex justify-center w-full px-4 py-2 mt-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={() => setShowPaymentForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Success Message Modal */}
          {showPaymentSuccess && paymentSuccessData && (
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"></div>
                <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                  <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                        <h3 className="text-2xl font-bold text-center text-green-600 mb-4">🎉 Payment Successful!</h3>
                        <div className="mt-2 bg-green-50 rounded-lg p-6">
                          <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                              <CheckCircle className="h-6 w-6 text-green-600" />
                            </div>
                            <div className="mt-3 text-center">
                              <h3 className="text-lg leading-6 font-medium text-gray-900">
                                Thank you for your payment!
                              </h3>
                              <div className="mt-2">
                                <p className="text-sm text-gray-500">
                                  Your ticket has been generated and downloaded automatically.
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-4 bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                            <h4 className="text-md font-semibold text-gray-800 mb-2">Payment Details</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="text-gray-600">Event:</div>
                              <div className="font-medium">{paymentSuccessData.event?.name}</div>
                              
                              <div className="text-gray-600">Amount:</div>
                              <div className="font-medium">${paymentSuccessData.payment?.amount?.toFixed(2)}</div>
                              
                              <div className="text-gray-600">Payment Method:</div>
                              <div className="font-medium">{paymentSuccessData.payment?.paymentMethod}</div>
                              
                              <div className="text-gray-600">Booking ID:</div>
                              <div className="font-medium">#{paymentSuccessData.booking?.id}</div>
                            </div>
                          </div>
                          
                          <div className="mt-4 text-center text-xs text-gray-500">
                            <p>If you didn't receive the ticket, please check your downloads folder.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full px-4 py-2 text-base font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={() => {
                        setShowPaymentSuccess(false);
                        setPaymentSuccessData(null);
                      }}
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboardReal;