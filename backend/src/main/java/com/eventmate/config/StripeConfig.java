package com.eventmate.config;

import org.springframework.context.annotation.Configuration;

@Configuration
public class StripeConfig {
    
    // Stripe secret key - should be loaded from environment variables in production
    public static final String STRIPE_SECRET_KEY = System.getenv("STRIPE_SECRET_KEY");
    static {
        com.stripe.Stripe.apiKey = STRIPE_SECRET_KEY;
    }
}