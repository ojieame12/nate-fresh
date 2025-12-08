# NatePay Payment Services Architecture

## Overview

NatePay supports two payment providers to serve a global freelancer base:

1. **Stripe Express Connect** - Primary provider for US, EU, UK, and developed markets
2. **Flutterwave** - Alternative provider for Africa and mobile money payments

---

## Payment Provider Routing

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PAYMENT SERVICE ROUTER                                    │
│           Determines which payment provider to use                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ROUTING LOGIC:                                                              │
│                                                                              │
│  ┌──────────────────┐                                                       │
│  │ Payment Request  │                                                       │
│  │ {                │                                                       │
│  │   amount,        │                                                       │
│  │   currency,      │                                                       │
│  │   freelancerAcct,│                                                       │
│  │   clientCountry  │                                                       │
│  │ }                │                                                       │
│  └────────┬─────────┘                                                       │
│           │                                                                  │
│           ▼                                                                  │
│  ┌──────────────────────────────────────────────────────────────────┐       │
│  │                    ROUTING RULES                                  │       │
│  ├──────────────────────────────────────────────────────────────────┤       │
│  │                                                                   │       │
│  │ IF freelancer.stripeConnectId && currency in [USD, EUR, GBP,     │       │
│  │    CAD, AUD] → USE STRIPE                                         │       │
│  │                                                                   │       │
│  │ IF freelancer.flutterwaveSubaccountId && currency in             │       │
│  │    [NGN, GHS, KES, ZAR, TZS, UGX, RWF, XOF, XAF] → USE FLUTTER   │       │
│  │                                                                   │       │
│  │ IF both available → prefer based on client location               │       │
│  │    (lower fees, faster settlement)                                │       │
│  │                                                                   │       │
│  │ IF neither → prompt freelancer to set up payments                 │       │
│  │                                                                   │       │
│  └──────────────────────────────────────────────────────────────────┘       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Stripe Express Connect

### Overview

Stripe Connect Express allows freelancers to receive payments with minimal onboarding friction. NatePay acts as a platform, collecting payments from clients and automatically transferring funds to freelancers.

### Supported Countries & Currencies

**Countries**: US, UK, EU (27 countries), Canada, Australia, Singapore, Hong Kong, Japan, and 40+ more

**Currencies**: USD, EUR, GBP, CAD, AUD, JPY, SGD, HKD, and 135+ currencies

### Onboarding Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    STRIPE EXPRESS ONBOARDING                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. FREELANCER INITIATES                                                     │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ User clicks "Set Up Payments" in NatePay settings              │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  2. CREATE CONNECT ACCOUNT                                                   │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ POST /v1/accounts                                               │      │
│     │ {                                                               │      │
│     │   type: "express",                                              │      │
│     │   country: "US",                                                │      │
│     │   email: "freelancer@email.com",                                │      │
│     │   capabilities: {                                               │      │
│     │     card_payments: { requested: true },                         │      │
│     │     transfers: { requested: true }                              │      │
│     │   }                                                             │      │
│     │ }                                                               │      │
│     │                                                                 │      │
│     │ Response: { id: "acct_xxx", ... }                               │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  3. CREATE ACCOUNT LINK                                                      │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ POST /v1/account_links                                          │      │
│     │ {                                                               │      │
│     │   account: "acct_xxx",                                          │      │
│     │   refresh_url: "https://natepay.app/settings/payments/refresh", │      │
│     │   return_url: "https://natepay.app/settings/payments/complete", │      │
│     │   type: "account_onboarding"                                    │      │
│     │ }                                                               │      │
│     │                                                                 │      │
│     │ Response: { url: "https://connect.stripe.com/..." }             │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  4. REDIRECT TO STRIPE                                                       │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ User completes Stripe's hosted onboarding:                      │      │
│     │ • Personal/business info                                        │      │
│     │ • Bank account details                                          │      │
│     │ • Identity verification                                         │      │
│     │ • Tax information (if applicable)                               │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  5. WEBHOOK: account.updated                                                 │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ Update User record:                                             │      │
│     │ • stripeConnectId: "acct_xxx"                                   │      │
│     │ • stripeOnboardingComplete: true                                │      │
│     │ • stripePayoutsEnabled: account.payouts_enabled                 │      │
│     └────────────────────────────────────────────────────────────────┘      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Implementation

```typescript
// src/services/stripe.ts

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
});

// Onboarding
export async function createConnectAccount(
  email: string,
  country: string = 'US'
): Promise<{ accountId: string; onboardingUrl: string }> {
  // Create Express account
  const account = await stripe.accounts.create({
    type: 'express',
    country,
    email,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
    business_type: 'individual',
  });

  // Create onboarding link
  const accountLink = await stripe.accountLinks.create({
    account: account.id,
    refresh_url: `${process.env.APP_URL}/settings/payments/refresh`,
    return_url: `${process.env.APP_URL}/settings/payments/complete`,
    type: 'account_onboarding',
  });

  return {
    accountId: account.id,
    onboardingUrl: accountLink.url,
  };
}

// Check account status
export async function getAccountStatus(accountId: string): Promise<{
  payoutsEnabled: boolean;
  chargesEnabled: boolean;
  detailsSubmitted: boolean;
}> {
  const account = await stripe.accounts.retrieve(accountId);

  return {
    payoutsEnabled: account.payouts_enabled || false,
    chargesEnabled: account.charges_enabled || false,
    detailsSubmitted: account.details_submitted || false,
  };
}

// Create dashboard link for freelancer
export async function createDashboardLink(accountId: string): Promise<string> {
  const link = await stripe.accounts.createLoginLink(accountId);
  return link.url;
}
```

### Payment Processing

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    STRIPE PAYMENT FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. CLIENT CLICKS PAY                                                        │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ Client views quote and clicks "Pay Now"                         │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  2. CREATE CHECKOUT SESSION                                                  │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ POST /v1/checkout/sessions                                      │      │
│     │ {                                                               │      │
│     │   mode: "payment",                                              │      │
│     │   line_items: [{                                                │      │
│     │     price_data: {                                               │      │
│     │       currency: "usd",                                          │      │
│     │       product_data: { name: "Website Redesign" },               │      │
│     │       unit_amount: 300000  // $3,000.00                         │      │
│     │     },                                                          │      │
│     │     quantity: 1                                                 │      │
│     │   }],                                                           │      │
│     │   payment_intent_data: {                                        │      │
│     │     application_fee_amount: 7500,  // 2.5% platform fee         │      │
│     │     transfer_data: {                                            │      │
│     │       destination: "acct_freelancer"                            │      │
│     │     }                                                           │      │
│     │   },                                                            │      │
│     │   success_url: "https://natepay.app/pay/success?session={...}", │      │
│     │   cancel_url: "https://natepay.app/pay/cancel"                  │      │
│     │ }                                                               │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  3. CLIENT COMPLETES PAYMENT                                                 │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ • Redirect to Stripe Checkout                                   │      │
│     │ • Client enters card details                                    │      │
│     │ • Payment processed                                             │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  4. WEBHOOK: checkout.session.completed                                      │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ • Verify webhook signature                                      │      │
│     │ • Update Payment record (status: 'succeeded')                   │      │
│     │ • Update Request record (status: 'paid')                        │      │
│     │ • Create Activity record                                        │      │
│     │ • Send notifications                                            │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  5. AUTOMATIC TRANSFER                                                       │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ Stripe automatically transfers funds to freelancer:             │      │
│     │ • Total: $3,000.00                                              │      │
│     │ • Platform fee: -$75.00 (2.5%)                                  │      │
│     │ • Stripe fee: -$117.00 (2.9% + $0.30)                           │      │
│     │ • Freelancer receives: $2,808.00                                │      │
│     └────────────────────────────────────────────────────────────────┘      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Implementation

```typescript
// Create checkout session for one-time payment
export async function createCheckoutSession(
  request: Request,
  freelancerAccountId: string
): Promise<{ sessionId: string; url: string }> {
  const platformFee = Math.round(request.total * 0.025 * 100); // 2.5%

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: request.lineItems.map(item => ({
      price_data: {
        currency: request.currency.toLowerCase(),
        product_data: {
          name: item.description,
        },
        unit_amount: Math.round(item.total * 100),
      },
      quantity: 1,
    })),
    payment_intent_data: {
      application_fee_amount: platformFee,
      transfer_data: {
        destination: freelancerAccountId,
      },
      metadata: {
        requestId: request.id,
        freelancerId: request.userId,
      },
    },
    success_url: `${process.env.APP_URL}/pay/${request.id}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.APP_URL}/pay/${request.id}`,
    customer_email: request.clientEmail,
    metadata: {
      requestId: request.id,
    },
  });

  return {
    sessionId: session.id,
    url: session.url!,
  };
}

// Create subscription for recurring payments
export async function createSubscription(
  request: Request,
  freelancerAccountId: string,
  customerId: string
): Promise<{ subscriptionId: string }> {
  // Create or get product
  const product = await stripe.products.create({
    name: request.title,
    metadata: {
      requestId: request.id,
    },
  });

  // Create price with recurring interval
  const intervalMap: Record<string, Stripe.PriceCreateParams.Recurring.Interval> = {
    weekly: 'week',
    'bi-weekly': 'week',
    monthly: 'month',
    quarterly: 'month',
    yearly: 'year',
  };

  const intervalCountMap: Record<string, number> = {
    weekly: 1,
    'bi-weekly': 2,
    monthly: 1,
    quarterly: 3,
    yearly: 1,
  };

  const price = await stripe.prices.create({
    product: product.id,
    currency: request.currency.toLowerCase(),
    unit_amount: Math.round(request.total * 100),
    recurring: {
      interval: intervalMap[request.billingFrequency!],
      interval_count: intervalCountMap[request.billingFrequency!],
    },
  });

  // Create subscription
  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: price.id }],
    application_fee_percent: 2.5,
    transfer_data: {
      destination: freelancerAccountId,
    },
    metadata: {
      requestId: request.id,
      freelancerId: request.userId,
    },
  });

  return {
    subscriptionId: subscription.id,
  };
}
```

### Webhook Handler

```typescript
// src/api/webhooks/stripe.ts

export async function handleStripeWebhook(
  rawBody: string,
  signature: string
): Promise<void> {
  const event = stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );

  // Idempotency check
  const processed = await db.webhookEvents.findUnique({
    where: { eventId: event.id },
  });
  if (processed) return;

  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object);
      break;

    case 'payment_intent.succeeded':
      await handlePaymentSucceeded(event.data.object);
      break;

    case 'payment_intent.payment_failed':
      await handlePaymentFailed(event.data.object);
      break;

    case 'invoice.paid':
      await handleInvoicePaid(event.data.object);
      break;

    case 'invoice.payment_failed':
      await handleInvoicePaymentFailed(event.data.object);
      break;

    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object);
      break;

    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object);
      break;

    case 'account.updated':
      await handleAccountUpdated(event.data.object);
      break;

    case 'transfer.created':
      await handleTransferCreated(event.data.object);
      break;
  }

  // Mark event as processed
  await db.webhookEvents.create({
    data: {
      eventId: event.id,
      provider: 'stripe',
      processedAt: new Date(),
    },
  });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const requestId = session.metadata?.requestId;
  if (!requestId) return;

  // Update payment record
  await db.payments.update({
    where: { stripeSessionId: session.id },
    data: {
      status: 'succeeded',
      paidAt: new Date(),
    },
  });

  // Update request status
  await db.requests.update({
    where: { id: requestId },
    data: {
      status: 'paid',
      paidAt: new Date(),
    },
  });

  // Create activity
  await db.activities.create({
    data: {
      requestId,
      type: 'payment_received',
      title: 'Payment received',
      metadata: {
        amount: session.amount_total! / 100,
        currency: session.currency,
      },
    },
  });

  // Send notifications
  await notifyFreelancer(requestId, 'payment_received');
  await sendReceiptToClient(session.customer_email!, requestId);
}
```

---

## 2. Flutterwave

### Overview

Flutterwave provides payment processing for African markets with support for local payment methods including mobile money, bank transfers, and cards.

### Supported Countries & Payment Methods

**Countries**: Nigeria, Ghana, Kenya, South Africa, Tanzania, Uganda, Rwanda, Zambia, and 30+ African countries

**Payment Methods**:
- Card payments (Visa, Mastercard, Verve)
- Bank transfers
- Mobile money (M-Pesa, MTN Mobile Money, Airtel Money)
- USSD
- Bank account debits

### Subaccount Setup (Freelancer Onboarding)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FLUTTERWAVE SUBACCOUNT SETUP                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. FREELANCER INITIATES                                                     │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ User clicks "Set Up Payments (Africa)" in settings             │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  2. COLLECT BANK DETAILS                                                     │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ Form collects:                                                  │      │
│     │ • Bank name (from dropdown)                                     │      │
│     │ • Account number                                                │      │
│     │ • Business/personal name                                        │      │
│     │ • Phone number                                                  │      │
│     │ • Country                                                       │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  3. CREATE SUBACCOUNT                                                        │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ POST /v3/subaccounts                                            │      │
│     │ {                                                               │      │
│     │   account_bank: "044",  // First Bank Nigeria                   │      │
│     │   account_number: "0690000032",                                 │      │
│     │   business_name: "Freelancer Name",                             │      │
│     │   business_email: "freelancer@email.com",                       │      │
│     │   business_mobile: "+234...",                                   │      │
│     │   country: "NG",                                                │      │
│     │   split_type: "percentage",                                     │      │
│     │   split_value: 0.975  // 97.5% to freelancer (2.5% platform)    │      │
│     │ }                                                               │      │
│     │                                                                 │      │
│     │ Response: { id: "RS_xxx", subaccount_id: "...", ... }           │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  4. STORE SUBACCOUNT                                                         │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ Update User record:                                             │      │
│     │ • flutterwaveSubaccountId: "RS_xxx"                             │      │
│     │ • flutterwaveBankCode: "044"                                    │      │
│     │ • flutterwaveAccountNumber: "0690000032"                        │      │
│     └────────────────────────────────────────────────────────────────┘      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Implementation

```typescript
// src/services/flutterwave.ts

const FLUTTERWAVE_SECRET = process.env.FLUTTERWAVE_SECRET_KEY!;
const FLUTTERWAVE_API = 'https://api.flutterwave.com/v3';

interface SubaccountDetails {
  bankCode: string;
  accountNumber: string;
  businessName: string;
  email: string;
  phone: string;
  country: string;
}

export async function createSubaccount(
  details: SubaccountDetails
): Promise<{ subaccountId: string }> {
  const response = await fetch(`${FLUTTERWAVE_API}/subaccounts`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      account_bank: details.bankCode,
      account_number: details.accountNumber,
      business_name: details.businessName,
      business_email: details.email,
      business_mobile: details.phone,
      country: details.country,
      split_type: 'percentage',
      split_value: 0.975, // 97.5% to freelancer
    }),
  });

  const data = await response.json();

  if (data.status !== 'success') {
    throw new Error(data.message || 'Failed to create subaccount');
  }

  return {
    subaccountId: data.data.subaccount_id,
  };
}

// Get list of banks for a country
export async function getBanks(country: string): Promise<Array<{
  code: string;
  name: string;
}>> {
  const response = await fetch(
    `${FLUTTERWAVE_API}/banks/${country}`,
    {
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
      },
    }
  );

  const data = await response.json();
  return data.data.map((bank: any) => ({
    code: bank.code,
    name: bank.name,
  }));
}

// Verify bank account
export async function verifyBankAccount(
  accountNumber: string,
  bankCode: string
): Promise<{ accountName: string; valid: boolean }> {
  const response = await fetch(
    `${FLUTTERWAVE_API}/accounts/resolve`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        account_number: accountNumber,
        account_bank: bankCode,
      }),
    }
  );

  const data = await response.json();

  return {
    accountName: data.data?.account_name || '',
    valid: data.status === 'success',
  };
}
```

### Payment Processing

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FLUTTERWAVE PAYMENT FLOW                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  PAYMENT METHODS:                                                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐            │
│  │ Card        │ │ Bank        │ │ Mobile      │ │ USSD        │            │
│  │ (Visa/MC)   │ │ Transfer    │ │ Money       │ │             │            │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘            │
│                                                                              │
│  1. INITIALIZE PAYMENT                                                       │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ POST /v3/payments                                               │      │
│     │ {                                                               │      │
│     │   tx_ref: "natepay_req_xxx_timestamp",                          │      │
│     │   amount: 50000,                                                │      │
│     │   currency: "NGN",                                              │      │
│     │   redirect_url: "https://natepay.app/pay/callback",             │      │
│     │   customer: {                                                   │      │
│     │     email: "client@email.com",                                  │      │
│     │     name: "Client Name"                                         │      │
│     │   },                                                            │      │
│     │   subaccounts: [{                                               │      │
│     │     id: "RS_xxx"  // Freelancer's subaccount                    │      │
│     │   }],                                                           │      │
│     │   meta: {                                                       │      │
│     │     requestId: "req_xxx"                                        │      │
│     │   },                                                            │      │
│     │   customizations: {                                             │      │
│     │     title: "NatePay",                                           │      │
│     │     description: "Payment for Website Redesign",                │      │
│     │     logo: "https://natepay.app/logo.png"                        │      │
│     │   }                                                             │      │
│     │ }                                                               │      │
│     │                                                                 │      │
│     │ Response: { link: "https://checkout.flutterwave.com/..." }      │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  2. CLIENT REDIRECTED TO FLUTTERWAVE                                         │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ • Client selects payment method                                 │      │
│     │ • Enters payment details                                        │      │
│     │ • Completes payment                                             │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  3. WEBHOOK: charge.completed                                                │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ {                                                               │      │
│     │   event: "charge.completed",                                    │      │
│     │   data: {                                                       │      │
│     │     id: 123456,                                                 │      │
│     │     tx_ref: "natepay_req_xxx_timestamp",                        │      │
│     │     amount: 50000,                                              │      │
│     │     currency: "NGN",                                            │      │
│     │     status: "successful",                                       │      │
│     │     customer: { email: "client@email.com" }                     │      │
│     │   }                                                             │      │
│     │ }                                                               │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  4. VERIFY TRANSACTION                                                       │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ GET /v3/transactions/123456/verify                              │      │
│     │ Verify amount, currency, and status match expected values       │      │
│     └──────────────────────────┬─────────────────────────────────────┘      │
│                                │                                             │
│                                ▼                                             │
│  5. UPDATE RECORDS & AUTO-SPLIT                                              │
│     ┌────────────────────────────────────────────────────────────────┐      │
│     │ • Update Payment record (status: 'succeeded')                   │      │
│     │ • Update Request record (status: 'paid')                        │      │
│     │ • Funds auto-split: 97.5% to freelancer, 2.5% to platform       │      │
│     └────────────────────────────────────────────────────────────────┘      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Implementation

```typescript
// Initialize standard payment
export async function initializePayment(
  request: Request,
  subaccountId: string
): Promise<{ paymentLink: string; txRef: string }> {
  const txRef = `natepay_${request.id}_${Date.now()}`;

  const response = await fetch(`${FLUTTERWAVE_API}/payments`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tx_ref: txRef,
      amount: request.total,
      currency: request.currency,
      redirect_url: `${process.env.APP_URL}/pay/${request.id}/callback`,
      customer: {
        email: request.clientEmail,
        name: request.clientName,
      },
      subaccounts: [{ id: subaccountId }],
      meta: {
        requestId: request.id,
        freelancerId: request.userId,
      },
      customizations: {
        title: 'NatePay',
        description: `Payment for ${request.title}`,
        logo: `${process.env.APP_URL}/logo.png`,
      },
    }),
  });

  const data = await response.json();

  if (data.status !== 'success') {
    throw new Error(data.message || 'Failed to initialize payment');
  }

  return {
    paymentLink: data.data.link,
    txRef,
  };
}

// Verify transaction
export async function verifyTransaction(
  transactionId: string
): Promise<{
  verified: boolean;
  status: string;
  amount: number;
  currency: string;
  txRef: string;
}> {
  const response = await fetch(
    `${FLUTTERWAVE_API}/transactions/${transactionId}/verify`,
    {
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
      },
    }
  );

  const data = await response.json();

  return {
    verified: data.status === 'success' && data.data.status === 'successful',
    status: data.data?.status || 'unknown',
    amount: data.data?.amount || 0,
    currency: data.data?.currency || '',
    txRef: data.data?.tx_ref || '',
  };
}
```

### Webhook Handler

```typescript
// src/api/webhooks/flutterwave.ts

import crypto from 'crypto';

export async function handleFlutterwaveWebhook(
  rawBody: string,
  signature: string
): Promise<void> {
  // Verify webhook signature
  const hash = crypto
    .createHmac('sha256', process.env.FLUTTERWAVE_SECRET_HASH!)
    .update(rawBody)
    .digest('hex');

  if (hash !== signature) {
    throw new Error('Invalid webhook signature');
  }

  const event = JSON.parse(rawBody);

  // Idempotency check
  const processed = await db.webhookEvents.findUnique({
    where: { eventId: `fw_${event.data.id}` },
  });
  if (processed) return;

  switch (event.event) {
    case 'charge.completed':
      await handleChargeCompleted(event.data);
      break;

    case 'transfer.completed':
      await handleTransferCompleted(event.data);
      break;

    case 'subscription.cancelled':
      await handleSubscriptionCancelled(event.data);
      break;
  }

  // Mark event as processed
  await db.webhookEvents.create({
    data: {
      eventId: `fw_${event.data.id}`,
      provider: 'flutterwave',
      processedAt: new Date(),
    },
  });
}

async function handleChargeCompleted(data: any) {
  // Verify the transaction
  const verification = await verifyTransaction(data.id);

  if (!verification.verified) {
    console.error('Transaction verification failed:', data.id);
    return;
  }

  // Extract request ID from tx_ref (format: natepay_requestId_timestamp)
  const requestId = data.tx_ref.split('_')[1];

  // Update payment record
  await db.payments.update({
    where: { flutterwaveTxRef: data.tx_ref },
    data: {
      status: 'succeeded',
      paidAt: new Date(),
      providerPaymentId: String(data.id),
    },
  });

  // Update request status
  await db.requests.update({
    where: { id: requestId },
    data: {
      status: 'paid',
      paidAt: new Date(),
    },
  });

  // Create activity
  await db.activities.create({
    data: {
      requestId,
      type: 'payment_received',
      title: 'Payment received',
      metadata: {
        amount: data.amount,
        currency: data.currency,
        paymentMethod: data.payment_type,
      },
    },
  });

  // Send notifications
  await notifyFreelancer(requestId, 'payment_received');
}
```

---

## TypeScript Types

```typescript
// src/types/payment.ts

export type PaymentProvider = 'stripe' | 'flutterwave';

export interface FreelancerPaymentSetup {
  id: string;
  userId: string;

  // Stripe Connect
  stripeConnectId?: string;
  stripeOnboardingComplete: boolean;
  stripePayoutsEnabled: boolean;

  // Flutterwave
  flutterwaveSubaccountId?: string;
  flutterwaveBankCode?: string;
  flutterwaveAccountNumber?: string;

  // Preferences
  preferredProvider?: PaymentProvider;
  defaultCurrency: string;

  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentIntent {
  id: string;
  requestId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;

  // Provider-specific IDs
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  flutterwaveTxRef?: string;
  flutterwaveTransactionId?: string;

  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';

  // Fee breakdown
  platformFee: number;
  providerFee: number;
  freelancerPayout: number;

  // Client info
  clientEmail: string;
  clientName: string;

  // Timestamps
  createdAt: Date;
  paidAt?: Date;
  failureReason?: string;
}

export interface Payout {
  id: string;
  paymentId: string;
  userId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;

  // Provider-specific
  stripeTransferId?: string;
  flutterwaveTransferId?: string;

  status: 'pending' | 'in_transit' | 'paid' | 'failed';
  estimatedArrival?: Date;
  arrivedAt?: Date;

  createdAt: Date;
}

// Fee structure
export interface FeeStructure {
  platformPercentage: number;  // 2.5%
  stripe: {
    percentage: number;  // 2.9%
    fixedFee: number;    // $0.30
  };
  flutterwave: {
    local: number;       // 1.4%
    international: number; // 3.8%
  };
}

export const DEFAULT_FEES: FeeStructure = {
  platformPercentage: 2.5,
  stripe: {
    percentage: 2.9,
    fixedFee: 0.30,
  },
  flutterwave: {
    local: 1.4,
    international: 3.8,
  },
};
```

---

## Environment Variables

```bash
# .env.local

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Flutterwave
FLUTTERWAVE_SECRET_KEY=FLWSECK_...
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_...
FLUTTERWAVE_SECRET_HASH=natepay_webhook_hash

# App
APP_URL=https://natepay.app
```

---

## Fee Comparison

| Provider     | Transaction Fee | Settlement Time |
|-------------|-----------------|-----------------|
| **Stripe**  | 2.9% + $0.30    | 2-7 days        |
| **Flutterwave (Local)** | 1.4% | 24 hours |
| **Flutterwave (Intl)** | 3.8% | 24-48 hours |

**Platform Fee**: 2.5% on all transactions

### Example Calculations

**$3,000 USD via Stripe:**
- Gross: $3,000.00
- Stripe fee: $87.30 (2.9% + $0.30)
- Platform fee: $75.00 (2.5%)
- **Freelancer receives: $2,837.70**

**50,000 NGN via Flutterwave (local):**
- Gross: 50,000 NGN
- Flutterwave fee: 700 NGN (1.4%)
- Platform fee: 1,250 NGN (2.5%)
- **Freelancer receives: 48,050 NGN**

---

## Security Best Practices

1. **Webhook Verification**: Always verify webhook signatures
2. **Idempotency**: Store processed event IDs to prevent duplicates
3. **Amount Verification**: Always verify transaction amounts match expected
4. **HTTPS Only**: All API calls and callbacks over HTTPS
5. **Secrets Management**: Store API keys in environment variables
6. **PCI Compliance**: Use hosted checkout pages, never handle card data directly

---

## Related Documentation

- [Data Models](./DATA_MODELS.md) - Core entities and types
- [AI Services](./AI_SERVICES.md) - Whisper, Perplexity, Gemini integration
