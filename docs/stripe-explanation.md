# Stripe Checkout - Implementation Summary

1. Create a Checkout Session server-side with Stripe SDK including line_items, amount, currency and metadata (attach application_id).
2. Store a `payment_requests` record in the database with `session_id`, `application_id`, `status='pending'`.
3. Return the session URL to the frontend and redirect the user to Stripe Checkout.
4. Configure a Stripe webhook endpoint on the server to receive payment_intent or checkout.session.completed events.
5. On webhook verify signature, fetch the matching `payment_requests` row via session_id.
6. Update payment_requests.status = 'paid' (or 'failed') based on event.
7. Update related application: set `stage = 'payment_completed'` and append timeline entry.
8. Secure webhooks (verify signature) and idempotency (store event ids).

This flow ensures payment state is tracked in Supabase and application progresses accordingly.
