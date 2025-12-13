// API service for handling HTTP requests
const API_BASE_URL = 'http://localhost:8082/api';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  console.log('Current user:', user); // Debug log
  return user && user.token ? {
    'Authorization': `Bearer ${user.token}`,
    'Content-Type': 'application/json',
  } : {
    'Content-Type': 'application/json',
  };
};

// Helper function to get public headers (no auth)
const getPublicHeaders = () => {
  return {
    'Content-Type': 'application/json',
  };
};

class ApiService {
  // Events
  static async getEvents() {
    const response = await fetch(`${API_BASE_URL}/events`);
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  static async getEventById(id) {
    const response = await fetch(`${API_BASE_URL}/events/${id}`);
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async createEvent(eventData) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/events`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(eventData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async updateEvent(id, eventData) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'PUT',
      headers: headers,
      body: JSON.stringify(eventData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async deleteEvent(id) {
    const headers = getAuthHeaders();
    console.log('Deleting event with headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'DELETE',
      headers: headers,
    });
    
    console.log('Delete response status:', response.status); // Debug log
    
    // Check if response is ok
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response;
  }

  // AI Description Generation
  static async generateAiDescription(eventName, keywords) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/ai/generate`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ eventTitle: eventName, keywords }),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // New AI Description Generation for event title only
  static async generateEventDescription(eventTitle) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/ai/generate`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ eventTitle }),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // Packages
  static async getPackages() {
    const response = await fetch(`${API_BASE_URL}/packages`);
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  // Services
  static async getServices() {
    const response = await fetch(`${API_BASE_URL}/services`);
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  // Bookings
  static async getBookings() {
    const headers = getAuthHeaders();
    console.log('Booking headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  static async getBookingsByUserId(userId) {
    const headers = getAuthHeaders();
    console.log('Booking by user headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/bookings/user/${userId}`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  static async createBooking(bookingData) {
    const headers = getAuthHeaders();
    console.log('Create booking headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(bookingData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async updateBooking(id, bookingData) {
    const headers = getAuthHeaders();
    console.log('Update booking headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'PUT',
      headers: headers,
      body: JSON.stringify(bookingData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // Enquiries
  static async getEnquiries() {
    const headers = getAuthHeaders();
    console.log('Enquiries headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/enquiries`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  static async createEnquiry(enquiryData) {
    const headers = getAuthHeaders();
    console.log('Create enquiry headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/enquiries`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(enquiryData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async updateEnquiry(id, enquiryData) {
    const headers = getAuthHeaders();
    console.log('Update enquiry headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/enquiries/${id}`, {
      method: 'PUT',
      headers: headers,
      body: JSON.stringify(enquiryData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // Add this method for replying to enquiries
  static async replyToEnquiry(id, message) {
    const headers = getAuthHeaders();
    console.log('Reply to enquiry headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/enquiries/${id}/reply`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ message: message }),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // Notifications
  static async getNotifications() {
    const headers = getAuthHeaders();
    console.log('Notifications headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  static async getNotificationsByUserId(userId) {
    const headers = getAuthHeaders();
    console.log('Notifications by user headers:', headers); // Debug log
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/user/${userId}`, {
        headers: headers
      });
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        console.error(`HTTP error! status: ${response.status}`);
        return []; // Return empty array on error
      }
      
      // Only try to parse JSON if there's content
      const text = await response.text();
      return text ? JSON.parse(text) : [];
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return []; // Return empty array on error
    }
  }

  static async getUnreadNotificationsByUserId(userId) {
    const headers = getAuthHeaders();
    console.log('Unread notifications headers:', headers); // Debug log
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/unread/${userId}`, {
        headers: headers
      });
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        console.error(`HTTP error! status: ${response.status}`);
        return []; // Return empty array on error
      }
      
      // Only try to parse JSON if there's content
      const text = await response.text();
      return text ? JSON.parse(text) : [];
    } catch (error) {
      console.error('Error fetching unread notifications:', error);
      return []; // Return empty array on error
    }
  }

  static async createNotification(notificationData) {
    const headers = getAuthHeaders();
    console.log('Create notification headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        userId: notificationData.user.id,
        title: notificationData.title,
        message: notificationData.message,
        relatedBookingId: notificationData.relatedBookingId
      }),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async markNotificationAsRead(id) {
    const headers = getAuthHeaders();
    console.log('Mark notification as read headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/notifications/${id}/mark-as-read`, {
      method: 'PUT',
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // Feedback
  static async getFeedback() {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  static async getFeedbackByUserId(userId) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/feedback/user/${userId}`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : [];
  }

  // Stats
  static async getDashboardStats() {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/stats/dashboard`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async createFeedback(feedbackData) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(feedbackData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async deleteFeedback(id) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/feedback/${id}`, {
      method: 'DELETE',
      headers: headers,
    });
    
    // Check if response is ok
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response;
  }

  // Payments
  static async createPayment(paymentData) {
    const headers = getAuthHeaders();
    console.log('Create payment headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/payments`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(paymentData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async updatePaymentStatus(id, paymentStatus) {
    const headers = getAuthHeaders();
    console.log('Update payment status headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/payments/${id}/status`, {
      method: 'PUT',
      headers: headers,
      body: JSON.stringify({ paymentStatus: paymentStatus }),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async getPaymentsByBookingId(bookingId) {
    const headers = getAuthHeaders();
    console.log('Get payments by booking ID headers:', headers); // Debug log
    const response = await fetch(`${API_BASE_URL}/payments/booking/${bookingId}`, {
      headers: headers
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  // User Authentication
  static async loginUser(loginData) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getPublicHeaders(),
      body: JSON.stringify(loginData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  static async registerUser(registrationData) {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: getPublicHeaders(),
      body: JSON.stringify(registrationData),
    });
    
    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Only try to parse JSON if there's content
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }
}

export default ApiService;