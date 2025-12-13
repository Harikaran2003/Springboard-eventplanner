package com.eventmate.service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;

@Service
public class StripeService {

    public PaymentIntent createPaymentIntent(BigDecimal amountInCents, String currency, String description) throws StripeException {
        System.out.println("Creating payment intent with amountInCents: " + amountInCents + ", currency: " + currency);
        
        // Amount is already in cents from the controller, no need to multiply by 100 again
        long amount = amountInCents.longValue();
        
        System.out.println("Final amount for Stripe: " + amount);

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amount)
                .setCurrency(currency)
                .setDescription(description)
                .build();

        return PaymentIntent.create(params);
    }

    public Map<String, Object> createPaymentResponse(PaymentIntent paymentIntent) {
        Map<String, Object> responseData = new HashMap<>();
        responseData.put("clientSecret", paymentIntent.getClientSecret());
        responseData.put("paymentIntentId", paymentIntent.getId());
        return responseData;
    }
}