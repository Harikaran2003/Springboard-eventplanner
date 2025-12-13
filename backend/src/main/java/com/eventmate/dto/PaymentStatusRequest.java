package com.eventmate.dto;

public class PaymentStatusRequest {
    private String paymentStatus;

    // Constructors
    public PaymentStatusRequest() {}

    public PaymentStatusRequest(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    // Getters and Setters
    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }
}