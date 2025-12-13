package com.eventmate.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.eventmate.model.Booking;
import com.eventmate.model.Payment;
import com.eventmate.repository.PaymentRepository;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Optional<Payment> getPaymentById(Long id) {
        return paymentRepository.findById(id);
    }

    public Payment createPayment(Booking booking, BigDecimal amount, String paymentMethod) {
        Payment payment = new Payment(booking, amount, paymentMethod);
        return paymentRepository.save(payment);
    }

    public Payment updatePaymentStatus(Long paymentId, String paymentStatus) {
        Optional<Payment> paymentOptional = paymentRepository.findById(paymentId);
        if (paymentOptional.isPresent()) {
            Payment payment = paymentOptional.get();
            payment.setPaymentStatus(paymentStatus);
            return paymentRepository.save(payment);
        }
        return null;
    }

    public List<Payment> getPaymentsByBooking(Booking booking) {
        return paymentRepository.findByBooking(booking);
    }

    public Optional<Payment> getPaymentByTransactionId(String transactionId) {
        return paymentRepository.findByTransactionId(transactionId);
    }

    public List<Payment> getPaymentsByStatus(String paymentStatus) {
        return paymentRepository.findByPaymentStatus(paymentStatus);
    }

    public List<Payment> getPaymentsByBookingId(Long bookingId) {
        return paymentRepository.findByBookingId(bookingId);
    }

    public void deletePayment(Long id) {
        paymentRepository.deleteById(id);
    }
}