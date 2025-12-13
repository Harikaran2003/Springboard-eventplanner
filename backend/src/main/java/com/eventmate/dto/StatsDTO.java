package com.eventmate.dto;

import java.math.BigDecimal;
import java.util.Map;

public class StatsDTO {
    private long totalUsers;
    private long totalEvents;
    private long totalBookings;
    private long totalPayments;
    private BigDecimal totalRevenue;
    private Map<String, Long> bookingsByStatus;
    private Map<String, Long> usersByRole;
    
    // Constructors
    public StatsDTO() {}
    
    public StatsDTO(long totalUsers, long totalEvents, long totalBookings, long totalPayments, BigDecimal totalRevenue) {
        this.totalUsers = totalUsers;
        this.totalEvents = totalEvents;
        this.totalBookings = totalBookings;
        this.totalPayments = totalPayments;
        this.totalRevenue = totalRevenue;
    }
    
    // Getters and Setters
    public long getTotalUsers() {
        return totalUsers;
    }
    
    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }
    
    public long getTotalEvents() {
        return totalEvents;
    }
    
    public void setTotalEvents(long totalEvents) {
        this.totalEvents = totalEvents;
    }
    
    public long getTotalBookings() {
        return totalBookings;
    }
    
    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }
    
    public long getTotalPayments() {
        return totalPayments;
    }
    
    public void setTotalPayments(long totalPayments) {
        this.totalPayments = totalPayments;
    }
    
    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }
    
    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }
    
    public Map<String, Long> getBookingsByStatus() {
        return bookingsByStatus;
    }
    
    public void setBookingsByStatus(Map<String, Long> bookingsByStatus) {
        this.bookingsByStatus = bookingsByStatus;
    }
    
    public Map<String, Long> getUsersByRole() {
        return usersByRole;
    }
    
    public void setUsersByRole(Map<String, Long> usersByRole) {
        this.usersByRole = usersByRole;
    }
}