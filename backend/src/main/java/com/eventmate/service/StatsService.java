package com.eventmate.service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.eventmate.dto.StatsDTO;
import com.eventmate.model.Payment;
import com.eventmate.model.User;
import com.eventmate.repository.BookingRepository;
import com.eventmate.repository.EventRepository;
import com.eventmate.repository.PaymentRepository;
import com.eventmate.repository.UserRepository;

@Service
public class StatsService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private EventRepository eventRepository;
    
    @Autowired
    private BookingRepository bookingRepository;
    
    @Autowired
    private PaymentRepository paymentRepository;
    
    public StatsDTO getDashboardStats() {
        StatsDTO stats = new StatsDTO();
        
        // Get total counts
        stats.setTotalUsers(userRepository.count());
        stats.setTotalEvents(eventRepository.count());
        stats.setTotalBookings(bookingRepository.count());
        stats.setTotalPayments(paymentRepository.count());
        
        // Calculate total revenue
        List<Payment> allPayments = paymentRepository.findAll();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        for (Payment payment : allPayments) {
            if (payment.getAmount() != null) {
                totalRevenue = totalRevenue.add(payment.getAmount());
            }
        }
        stats.setTotalRevenue(totalRevenue);
        
        // Get bookings by status
        Map<String, Long> bookingsByStatus = new HashMap<>();
        bookingsByStatus.put("PENDING", (long) bookingRepository.findByStatus("PENDING").size());
        bookingsByStatus.put("CONFIRMED", (long) bookingRepository.findByStatus("CONFIRMED").size());
        bookingsByStatus.put("CANCELLED", (long) bookingRepository.findByStatus("CANCELLED").size());
        stats.setBookingsByStatus(bookingsByStatus);
        
        // Get users by role
        Map<String, Long> usersByRole = new HashMap<>();
        usersByRole.put("USER", (long) userRepository.findByRole(User.Role.USER).size());
        usersByRole.put("ADMIN", (long) userRepository.findByRole(User.Role.ADMIN).size());
        stats.setUsersByRole(usersByRole);
        
        return stats;
    }
}