# Payment Service Implementation

## Overview
The payment service allows users to make payments for their event bookings. When a user books an event, they are prompted to make a payment based on the package price associated with that event.

## Features
- Payment processing for event bookings
- Multiple payment methods (Credit Card, Debit Card, PayPal, Bank Transfer)
- Payment status tracking
- Transaction ID recording

## Implementation Details

### Backend Components

1. **Payment Model** (`Payment.java`)
   - Represents a payment transaction
   - Linked to a booking via foreign key
   - Tracks amount, payment method, status, and transaction ID

2. **Payment Repository** (`PaymentRepository.java`)
   - Provides database access methods for payments
   - Includes methods to find payments by booking, transaction ID, and status

3. **Payment Service** (`PaymentService.java`)
   - Business logic for payment processing
   - Methods to create, update, and retrieve payments

4. **Payment Controller** (`PaymentController.java`)
   - REST API endpoints for payment operations
   - Exposes endpoints for creating payments and updating payment status

5. **DTOs**
   - `PaymentRequest.java` - For creating new payments
   - `PaymentStatusRequest.java` - For updating payment status

### Frontend Components

1. **Payment Form** (in `UserDashboardReal.jsx`)
   - Modal form that appears after booking submission
   - Shows booking details and event information
   - Allows users to select payment method and confirm payment amount

2. **API Integration** (`api.js`)
   - `createPayment()` - Sends payment data to backend
   - `updatePaymentStatus()` - Updates payment status (if needed)

## Workflow

1. User selects an event and clicks "Book Event"
2. User fills in special requests and submits booking
3. Booking is created in the system
4. Payment form modal appears with:
   - Booking ID
   - Event name
   - Pre-filled amount (based on package price)
   - Payment method selection
5. User confirms payment details and submits
6. Payment is processed and recorded in the database

## API Endpoints

- `POST /api/payments` - Create a new payment
- `PUT /api/payments/{id}/status` - Update payment status
- `GET /api/payments` - Get all payments
- `GET /api/payments/{id}` - Get a specific payment
- `DELETE /api/payments/{id}` - Delete a payment

## Database Schema

The payments table is automatically created with the following structure:
- id (BIGINT, Primary Key)
- booking_id (BIGINT, Foreign Key to bookings)
- amount (DECIMAL)
- payment_method (VARCHAR)
- payment_status (VARCHAR, default 'PENDING')
- transaction_id (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)