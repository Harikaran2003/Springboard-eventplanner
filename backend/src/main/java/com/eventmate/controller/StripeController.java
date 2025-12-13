package com.eventmate.controller;

import java.math.BigDecimal;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.eventmate.service.StripeService;
import com.stripe.exception.StripeException;

@RestController
@RequestMapping("/api/stripe")
@CrossOrigin(origins = "http://localhost:3001")
public class StripeController {

    @Autowired
    private StripeService stripeService;

    @PostMapping("/create-payment-intent")
    public ResponseEntity<Map<String, Object>> createPaymentIntent(@RequestBody Map<String, Object> payload) {
        try {
            // Extract data from payload
            BigDecimal amount = new BigDecimal(payload.get("amount").toString());
            String currency = payload.getOrDefault("currency", "usd").toString();
            String description = payload.getOrDefault("description", "Event Payment").toString();
            
            System.out.println("Received payment intent request with amount: " + amount + ", currency: " + currency);
            
            // Validate amount
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "Amount must be greater than zero. Received amount: " + amount.toString()));
            }
            
            // Convert to cents for Stripe (smallest currency unit)
            BigDecimal amountInCents = amount.multiply(new BigDecimal(100));
            
            System.out.println("Amount in cents: " + amountInCents);
            
            // Check minimum amount for USD ($0.50)
            if ("usd".equalsIgnoreCase(currency) && amountInCents.compareTo(new BigDecimal(50)) < 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "Amount must be at least $0.50 USD. Current amount: $" + amount.toString() + " (" + amountInCents.toString() + " cents)"));
            }

            // Create payment intent
            com.stripe.model.PaymentIntent paymentIntent = stripeService.createPaymentIntent(amountInCents, currency, description);
            
            // Create response
            Map<String, Object> responseData = stripeService.createPaymentResponse(paymentIntent);
            
            return ResponseEntity.ok(responseData);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid amount format: " + e.getMessage()));
        } catch (StripeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid request data: " + e.getMessage()));
        }
    }
}