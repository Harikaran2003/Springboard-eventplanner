import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, Plus, Search, Bell, User, LogOut, Menu, X, CheckCircle, Clock, AlertCircle, 
  Edit, Trash2, Check, XCircle, Sparkles, Users, Ticket, DollarSign, BarChart2,
  TrendingUp, TrendingDown, Eye, EyeOff
} from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboardReal = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventData, setEventData] = useState({ name: '', description: '', eventDate: '', price: '' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
      navigate('/login');
    } else {
      setCurrentUser(user);
      fetchDashboardData();
    }
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      // Fetch all data in parallel
      const [statsData, notificationsData, bookingsData, eventsData] = await Promise.all([
        ApiService.getDashboardStats(),
        ApiService.getNotifications(),
        ApiService.getBookings(),
        ApiService.getEvents()
      ]);

      setStats(statsData);
      setNotifications(notificationsData);
      setUnreadCount(notificationsData.filter(n => !n.isRead).length);
      setBookings(bookingsData);
      setEvents(eventsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const data = await ApiService.getNotifications();
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const fetchBookings = async () => {
    try {
      const data = await ApiService.getBookings();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    }
  };

  const fetchEvents = async () => {
    try {
      const data = await ApiService.getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
      setEvents([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  const markAsRead = async (notificationId) => {
    try {
      await ApiService.markNotificationAsRead(notificationId);
      
      // Update local state
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      ));
      setUnreadCount(prev => prev - 1);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleBookingAction = async (notification, action) => {
    try {
      // Find the related booking
      const relatedBooking = bookings.find(booking => booking.id === notification.relatedBookingId);
      
      if (relatedBooking) {
        // Update the booking status
        const newStatus = action === 'accept' ? 'CONFIRMED' : 'CANCELLED';
        await ApiService.updateBooking(relatedBooking.id, { status: newStatus });
        
        // Update local bookings state
        setBookings(bookings.map(booking => 
          booking.id === relatedBooking.id ? { ...booking, status: newStatus } : booking
        ));
        
        // Mark notification as read
        await markAsRead(notification.id);
        
        // Update local notifications state to mark as read
        setNotifications(notifications.map(n => 
          n.id === notification.id ? { ...n, isRead: true } : n
        ));
        setUnreadCount(prev => prev - 1);
        
        alert(`Booking ${action === 'accept' ? 'accepted' : 'rejected'} successfully!`);
        
        // Refresh dashboard data
        fetchDashboardData();
      }
    } catch (error) {
      console.error(`Error ${action}ing booking:`, error);
      alert(`Error ${action}ing booking. Please try again.`);
    }
  };

  const formatDate = (dateString) => {
    // Handle null or undefined dates
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) return 'N/A';
      
      // Check if date is the Unix epoch (Jan 1, 1970)
      if (date.getTime() === 0) return 'N/A';
      
      const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
      return date.toLocaleDateString(undefined, options);
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'N/A';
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

  const handleBookingStatusChange = async (bookingId, newStatus) => {
    try {
      const bookingData = {
        status: newStatus
      };
      
      await ApiService.updateBooking(bookingId, bookingData);
      
      // Update local state
      setBookings(bookings.map(booking => 
        booking.id === bookingId ? { ...booking, status: newStatus } : booking
      ));
      
      alert(`Booking ${newStatus.toLowerCase()} successfully!`);
      
      // Refresh dashboard data
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Error updating booking status. Please try again.');
    }
  };

  // Added function to generate AI description
  const handleGenerateDescription = async () => {
    if (!eventData.name.trim()) {
      alert('Please enter an event name first');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await ApiService.generateEventDescription(eventData.name);
      if (response.description) {
        setEventData({ ...eventData, description: response.description });
      } else {
        alert('Failed to generate description. Please try again.');
      }
    } catch (error) {
      console.error('Error generating description:', error);
      alert('Error generating description. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        // Update existing event
        await ApiService.updateEvent(editingEvent.id, eventData);
        alert('Event updated successfully!');
      } else {
        // Create new event
        await ApiService.createEvent(eventData);
        alert('Event created successfully!');
      }
      
      // Reset form
      setEditingEvent(null);
      setEventData({ name: '', description: '', eventDate: '', price: '' });
      setShowEventForm(false);
      
      // Refresh events and dashboard data
      fetchEvents();
      fetchDashboardData();
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Error saving event. Please try again.');
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setEventData({
      name: event.name,
      description: event.description,
      eventDate: event.eventDate,
      price: event.price || ''
    });
    setShowEventForm(true);
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await ApiService.deleteEvent(eventId);
        alert('Event deleted successfully!');
        fetchEvents();
        fetchDashboardData();
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Error deleting event. Please try again.');
      }
    }
  };

  // Chart data
  const barChartData = {
    labels: ['Users', 'Events', 'Bookings', 'Payments'],
    datasets: [
      {
        label: 'Counts',
        data: stats ? [
          stats.totalUsers,
          stats.totalEvents,
          stats.totalBookings,
          stats.totalPayments
        ] : [0, 0, 0, 0],
        backgroundColor: [
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)'
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const pieChartData = {
    labels: stats?.bookingsByStatus ? Object.keys(stats.bookingsByStatus) : [],
    datasets: [
      {
        label: 'Bookings by Status',
        data: stats?.bookingsByStatus ? Object.values(stats.bookingsByStatus) : [],
        backgroundColor: [
          'rgba(255, 206, 86, 0.6)', // Pending - Yellow
          'rgba(75, 192, 192, 0.6)', // Confirmed - Teal
          'rgba(255, 99, 132, 0.6)'  // Cancelled - Red
        ],
        borderColor: [
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'System Overview',
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Bookings by Status',
      },
    },
  };

  // Stat cards
  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Total Events',
      value: stats?.totalEvents || 0,
      icon: Calendar,
      color: 'bg-purple-500',
      change: '+5%',
      changeType: 'positive'
    },
    {
      title: 'Total Bookings',
      value: stats?.totalBookings || 0,
      icon: Ticket,
      color: 'bg-yellow-500',
      change: '-2%',
      changeType: 'negative'
    },
    {
      title: 'Total Revenue',
      value: stats?.totalRevenue ? `$${parseFloat(stats.totalRevenue).toFixed(2)}` : '$0.00',
      icon: DollarSign,
      color: 'bg-green-500',
      change: '+18%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowEventForm(false)}></div>
            <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">
                      {editingEvent ? 'Edit Event' : 'Create New Event'}
                    </h3>
                    <div className="mt-2">
                      <form onSubmit={handleEventSubmit}>
                        <div className="mb-4">
                          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Event Name</label>
                          <input
                            type="text"
                            id="name"
                            className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            value={eventData.name}
                            onChange={(e) => setEventData({...eventData, name: e.target.value})}
                            required
                          />
                        </div>
                        <div className="mb-4">
                          <div className="flex justify-between items-center">
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <button
                              type="button"
                              onClick={handleGenerateDescription}
                              disabled={isGenerating || !eventData.name.trim()}
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Sparkles className="mr-1 h-3 w-3" />
                              {isGenerating ? 'Generating...' : 'AI Generate'}
                            </button>
                          </div>
                          <textarea
                            id="description"
                            rows={3}
                            className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            value={eventData.description}
                            onChange={(e) => setEventData({...eventData, description: e.target.value})}
                            required
                          />
                        </div>
                        <div className="mb-4">
                          <label htmlFor="eventDate" className="block text-sm font-medium text-gray-700">Event Date</label>
                          <input
                            type="datetime-local"
                            id="eventDate"
                            className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            value={eventData.eventDate}
                            onChange={(e) => setEventData({...eventData, eventDate: e.target.value})}
                            required
                          />
                        </div>
                        <div className="mb-4">
                          <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price ($)</label>
                          <input
                            type="number"
                            id="price"
                            className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            value={eventData.price}
                            onChange={(e) => setEventData({...eventData, price: e.target.value})}
                            required
                            min="0"
                            step="0.01"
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
                  onClick={handleEventSubmit}
                >
                  {editingEvent ? 'Update Event' : 'Create Event'}
                </button>
                <button
                  type="button"
                  className="inline-flex justify-center w-full px-4 py-2 mt-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setShowEventForm(false)}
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
                  onClick={() => setActiveTab('dashboard')}
                  className={`${
                    activeTab === 'dashboard' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <BarChart2 className="mr-4 h-6 w-6 text-gray-500" />
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('notifications')}
                  className={`${
                    activeTab === 'notifications' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md w-full text-left transition-all duration-200`}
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
                  onClick={() => setActiveTab('bookings')}
                  className={`${
                    activeTab === 'bookings' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Calendar className="mr-4 h-6 w-6 text-gray-500" />
                  Bookings
                </button>
                <button 
                  onClick={() => setActiveTab('events')}
                  className={`${
                    activeTab === 'events' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Calendar className="mr-4 h-6 w-6 text-gray-500" />
                  Events
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-white">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-bold text-gray-800">Event Planner</h1>
            </div>
            <div className="mt-5 flex-1 flex flex-col">
              <nav className="flex-1 px-2 space-y-1">
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`${
                    activeTab === 'dashboard' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <BarChart2 className="mr-3 h-6 w-6 text-gray-500" />
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('notifications')}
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
                  onClick={() => setActiveTab('bookings')}
                  className={`${
                    activeTab === 'bookings' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Calendar className="mr-3 h-6 w-6 text-gray-500" />
                  Bookings
                </button>
                <button 
                  onClick={() => setActiveTab('events')}
                  className={`${
                    activeTab === 'events' 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left transition-all duration-200`}
                >
                  <Calendar className="mr-3 h-6 w-6 text-gray-500" />
                  Events
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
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
              <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              <div className="py-4">
                <div className="rounded-lg">
                  {activeTab === 'dashboard' && (
                    <div>
                      {/* Stats Cards */}
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
                        {statCards.map((card, index) => (
                          <motion.div
                            key={index}
                            whileHover={{ y: -5 }}
                            className="bg-white overflow-hidden shadow rounded-lg"
                          >
                            <div className="p-5">
                              <div className="flex items-center">
                                <div className={`flex-shrink-0 rounded-md p-3 ${card.color} text-white`}>
                                  <card.icon className="h-6 w-6" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                  <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">{card.title}</dt>
                                    <dd className="flex items-baseline">
                                      <div className="text-2xl font-semibold text-gray-900">{card.value}</div>
                                      <div className={`ml-2 flex items-baseline text-sm font-semibold ${card.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                                        {card.changeType === 'positive' ? (
                                          <TrendingUp className="h-4 w-4" />
                                        ) : (
                                          <TrendingDown className="h-4 w-4" />
                                        )}
                                        {card.change}
                                      </div>
                                    </dd>
                                  </dl>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Charts */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        <div className="bg-white p-6 shadow rounded-lg">
                          <Bar data={barChartData} options={barChartOptions} />
                        </div>
                        <div className="bg-white p-6 shadow rounded-lg">
                          <Pie data={pieChartData} options={pieChartOptions} />
                        </div>
                      </div>

                      {/* Recent Activity */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Recent Bookings */}
                        <div className="bg-white shadow rounded-lg">
                          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Bookings</h3>
                          </div>
                          <div className="overflow-hidden">
                            <ul className="divide-y divide-gray-200">
                              {bookings.slice(0, 5).map((booking) => (
                                <li key={booking.id}>
                                  <div className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                      <p className="text-sm font-medium text-indigo-600 truncate">#{booking.id} {booking.event?.name}</p>
                                      <div className="ml-2 flex-shrink-0 flex">
                                        <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(booking.status || 'PENDING')}`}>
                                          {booking.status || 'PENDING'}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="mt-2 sm:flex sm:justify-between">
                                      <div className="sm:flex">
                                        <p className="flex items-center text-sm text-gray-500">
                                          {booking.user?.email}
                                        </p>
                                      </div>
                                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                                        <Calendar className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                                        <p>{formatDate(booking.bookingDate)}</p>
                                      </div>
                                    </div>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Recent Events */}
                        <div className="bg-white shadow rounded-lg">
                          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Events</h3>
                          </div>
                          <div className="overflow-hidden">
                            <ul className="divide-y divide-gray-200">
                              {events.slice(0, 5).map((event) => (
                                <li key={event.id}>
                                  <div className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                      <p className="text-sm font-medium text-indigo-600 truncate">{event.name}</p>
                                      <div className="ml-2 flex-shrink-0 flex">
                                        <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                          ${event.price || 0}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="mt-2 sm:flex sm:justify-between">
                                      <div className="sm:flex">
                                        <p className="flex items-center text-sm text-gray-500">
                                          {event.description?.substring(0, 50)}...
                                        </p>
                                      </div>
                                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                                        <Calendar className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                                        <p>{formatDate(event.eventDate)}</p>
                                      </div>
                                    </div>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'notifications' && (
                    <div className="bg-white rounded-xl shadow-md p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">Notifications</h2>
                        <button
                          onClick={fetchNotifications}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          Refresh
                        </button>
                      </div>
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
                                    {notification.relatedBookingId && !notification.isRead && (
                                      <div className="mt-2 flex space-x-2">
                                        <button
                                          onClick={() => handleBookingAction(notification, 'accept')}
                                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                        >
                                          <Check className="mr-1 h-3 w-3" />
                                          Accept
                                        </button>
                                        <button
                                          onClick={() => handleBookingAction(notification, 'reject')}
                                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                        >
                                          <XCircle className="mr-1 h-3 w-3" />
                                          Reject
                                        </button>
                                      </div>
                                    )}
                                    {notification.relatedBookingId && notification.isRead && (
                                      <div className="mt-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                          Booking request processed
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  {!notification.isRead && (
                                    <div className="flex-shrink-0">
                                      <button
                                        onClick={() => markAsRead(notification.id)}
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
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">Bookings</h2>
                        <button
                          onClick={fetchBookings}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          Refresh
                        </button>
                      </div>
                      {bookings.length === 0 ? (
                        <div className="text-center py-12">
                          <Clock className="mx-auto h-12 w-12 text-gray-400" />
                          <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings</h3>
                          <p className="mt-1 text-sm text-gray-500">No bookings have been made yet.</p>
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
                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">User</th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Date</th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                  {bookings.map((booking) => (
                                    <tr key={booking.id}>
                                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-0">#{booking.id}</td>
                                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{booking.event?.name || 'N/A'}</td>
                                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{booking.user?.email || 'N/A'}</td>
                                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{formatDate(booking.bookingDate) || 'N/A'}</td>
                                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                                        <select
                                          value={booking.status || 'PENDING'}
                                          onChange={(e) => handleBookingStatusChange(booking.id, e.target.value)}
                                          className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${getStatusColor(booking.status || 'PENDING')}`}
                                        >
                                          <option value="PENDING">PENDING</option>
                                          <option value="CONFIRMED">CONFIRMED</option>
                                          <option value="CANCELLED">CANCELLED</option>
                                        </select>
                                      </td>
                                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                        <button
                                          onClick={() => handleBookingStatusChange(booking.id, booking.status === 'CONFIRMED' ? 'CANCELLED' : 'CONFIRMED')}
                                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                          {booking.status === 'CONFIRMED' ? 'Cancel' : 'Confirm'}
                                        </button>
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
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">Events</h2>
                        <div className="flex space-x-2">
                          <button
                            onClick={fetchEvents}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Refresh
                          </button>
                          <button
                            onClick={() => {
                              setEditingEvent(null);
                              setEventData({ name: '', description: '', eventDate: '', price: '' });
                              setShowEventForm(true);
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Event
                          </button>
                        </div>
                      </div>
                      {events.length === 0 ? (
                        <div className="text-center py-12">
                          <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                          <h3 className="mt-2 text-sm font-medium text-gray-900">No events</h3>
                          <p className="mt-1 text-sm text-gray-500">Get started by creating a new event.</p>
                          <div className="mt-6">
                            <button
                              onClick={() => {
                                setEditingEvent(null);
                                setEventData({ name: '', description: '', eventDate: '', price: '' });
                                setShowEventForm(true);
                              }}
                              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              <Plus className="mr-2 h-4 w-4" />
                              Add Event
                            </button>
                          </div>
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
                                    ${event.price || 0}
                                  </span>
                                </div>
                                <div className="mt-4">
                                  <p className="text-sm text-gray-500">{event.description?.substring(0, 100)}...</p>
                                </div>
                                <div className="mt-4">
                                  <div className="flex items-center text-sm text-gray-500">
                                    <Calendar className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                                    {formatDate(event.eventDate)}
                                  </div>
                                </div>
                                <div className="mt-6 flex space-x-2">
                                  <button
                                    onClick={() => handleEditEvent(event)}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                  >
                                    <Edit className="mr-1 h-3 w-3" />
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteEvent(event.id)}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                  >
                                    <Trash2 className="mr-1 h-3 w-3" />
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardReal;