# SaaS Subscription System Documentation

## Overview
This document outlines the subscription system for converting Fit2Goal into a digital product (SaaS). Each outlet requires an active subscription to use the platform.

## Subscription Tiers

### 1. **Starter** - Rp 99,000/month
Perfect for small gyms just getting started
- **Max Members**: 50
- **Max Staff**: 3
- **Max Trainers**: 2
- **Features**:
  - Basic member management
  - Attendance tracking
  - Basic reports

### 2. **Ekonomis** - Rp 199,000/month
Great for growing fitness centers
- **Max Members**: 150
- **Max Staff**: 8
- **Max Trainers**: 5
- **Features**:
  - Full member management
  - Attendance tracking
  - Staff management
  - Subscription plans
  - Basic POS
  - Reports

### 3. **Ideal** - Rp 399,000/month
Ideal for established gyms
- **Max Members**: 500
- **Max Staff**: 20
- **Max Trainers**: 15
- **Features**:
  - Everything in Ekonomis
  - Full POS system
  - Inventory management
  - Advanced reports
  - Multi-outlet support

### 4. **Bisnis** - Rp 799,000/month
For large fitness chains and enterprises
- **Max Members**: Unlimited
- **Max Staff**: Unlimited
- **Max Trainers**: Unlimited
- **Features**:
  - Everything in Ideal
  - API access
  - Custom integrations
  - Priority support
  - White-label options

## Billing Periods

- **Monthly**: Standard pricing
- **Quarterly**: 10% discount
- **Yearly**: 20% discount

## Database Schema

### Tables Created:

1. **`subscription_tiers`**
   - Stores available subscription plans
   - Pricing for different billing periods
   - Feature limits and flags

2. **`outlet_subscriptions`**
   - Tracks each outlet's active subscription
   - Subscription period and status
   - Payment gateway information
   - Auto-renewal settings

3. **`payment_transactions`**
   - Records all payment attempts
   - Integration with Xendit/Midtrans
   - Payment status tracking
   - Transaction history

4. **`outlets` (modified)**
   - Added `subscription_status` column
   - Added `subscription_expires_at` column
   - Added `trial_ends_at` column (14 days free trial)

## Subscription Statuses

- **`trial`**: Free trial period (14 days)
- **`active`**: Paid and currently active
- **`past_due`**: Payment failed, grace period
- **`cancelled`**: Cancelled by user
- **`expired`**: Subscription ended

## Payment Gateways

### Supported Gateways:
1. **Xendit** - Indonesian payment gateway
2. **Midtrans** - Indonesian payment gateway

### Payment Methods:
- Credit/Debit Card
- Bank Transfer
- E-Wallet (GoPay, OVO, Dana, etc.)
- QRIS
- Virtual Account
- Other

## Free Trial

- **Duration**: 14 days
- **Starts**: When outlet is created
- **Features**: Full access to Starter tier features
- **After Trial**: Must subscribe to continue using

## How It Works

### 1. **New Outlet Registration**
```
1. User creates account
2. Creates outlet
3. Outlet starts with 14-day free trial
4. trial_ends_at = now() + 14 days
5. subscription_status = 'trial'
```

### 2. **Subscription Purchase**
```
1. User selects subscription tier
2. Chooses billing period (monthly/quarterly/yearly)
3. Redirected to payment gateway (Xendit/Midtrans)
4. Payment processed
5. Subscription activated
6. current_period_start = now()
7. current_period_end = now() + billing_period
8. subscription_status = 'active'
```

### 3. **Subscription Renewal**
```
1. 7 days before expiry: Send reminder email
2. 1 day before expiry: Send final reminder
3. On expiry date:
   - If auto_renew = true: Charge payment method
   - If payment succeeds: Extend period
   - If payment fails: status = 'past_due'
4. Grace period: 3 days
5. After grace period: status = 'expired'
```

### 4. **Access Control**
```
Middleware checks:
1. Is outlet subscription active?
2. Is subscription expired?
3. Is trial period over?
4. Redirect to billing page if inactive
```

## Implementation Steps

### Phase 1: Database Setup ✅
- [x] Create SQL migration
- [ ] Run migration in Supabase
- [ ] Verify tables created

### Phase 2: TypeScript Interfaces
- [ ] Create subscription types
- [ ] Update outlet types
- [ ] Create payment types

### Phase 3: Service Layer
- [ ] Subscription service
- [ ] Payment service
- [ ] Billing service

### Phase 4: Payment Gateway Integration
- [ ] Xendit SDK setup
- [ ] Midtrans SDK setup
- [ ] Webhook handlers
- [ ] Payment callbacks

### Phase 5: UI Components
- [ ] Subscription plans page
- [ ] Billing dashboard
- [ ] Payment page
- [ ] Subscription management

### Phase 6: Middleware & Protection
- [ ] Subscription check middleware
- [ ] Trial expiry checks
- [ ] Feature limit enforcement

### Phase 7: Notifications
- [ ] Trial ending emails
- [ ] Payment reminders
- [ ] Payment success/failure
- [ ] Subscription expired

## API Endpoints (To Be Created)

### Subscriptions
- `GET /api/subscriptions/tiers` - List available tiers
- `GET /api/subscriptions/current` - Get current subscription
- `POST /api/subscriptions/subscribe` - Create subscription
- `POST /api/subscriptions/cancel` - Cancel subscription
- `POST /api/subscriptions/reactivate` - Reactivate subscription

### Payments
- `POST /api/payments/create` - Create payment
- `POST /api/payments/webhook/xendit` - Xendit webhook
- `POST /api/payments/webhook/midtrans` - Midtrans webhook
- `GET /api/payments/history` - Payment history

### Billing
- `GET /api/billing/invoice/:id` - Get invoice
- `GET /api/billing/invoices` - List invoices
- `POST /api/billing/update-payment-method` - Update payment

## Environment Variables Needed

```env
# Xendit
XENDIT_SECRET_KEY=your_xendit_secret_key
XENDIT_PUBLIC_KEY=your_xendit_public_key
XENDIT_WEBHOOK_TOKEN=your_webhook_verification_token

# Midtrans
MIDTRANS_SERVER_KEY=your_midtrans_server_key
MIDTRANS_CLIENT_KEY=your_midtrans_client_key
MIDTRANS_IS_PRODUCTION=false

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Security Considerations

1. **Payment Data**: Never store credit card details
2. **Webhooks**: Verify webhook signatures
3. **RLS Policies**: Ensure users can only see their own data
4. **Encryption**: Encrypt sensitive payment gateway tokens
5. **PCI Compliance**: Use payment gateway's hosted pages

## Testing Strategy

1. **Test Mode**: Use sandbox/test credentials
2. **Test Scenarios**:
   - Successful payment
   - Failed payment
   - Subscription renewal
   - Cancellation
   - Trial expiry
   - Grace period
3. **Webhook Testing**: Use ngrok for local testing

## Next Steps

1. Run the SQL migration in Supabase
2. Create TypeScript interfaces
3. Set up payment gateway accounts (Xendit/Midtrans)
4. Implement subscription service layer
5. Build subscription UI
6. Integrate payment gateways
7. Add middleware protection
8. Test thoroughly before launch
