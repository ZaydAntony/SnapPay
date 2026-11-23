# SnapPay
# Frontend Link: https://pos-frontend-owt9.onrender.com
![alt text](image.png) | ![alt text](image-1.png)
![alt text](image-2.png)
**STK push, as copy-paste components.**

You know that feeling when a customer says "I'll pay via M-Pesa" and you suddenly
remember you have to deal with OAuth tokens, Base64 passwords, and a callback
URL that Safaricom will silently reject if it's not HTTPS? Yeah. SnapPay exists
so you never have to feel that again as a vibecoder.

Connect your daraja or Kcb Buni credentials once. Get a payment link. Your customer's phone
buzzes with a real STK prompt. You get paid. That's the whole pitch.

---

## What's in here

- 🔐 **Multi-provider payments**: Daraja (M-Pesa) today, KCB Buni too. One `PaymentProfile`, one adapter interface, zero if/else spaghetti.
- 💳 **Checkout pages**: `fixed` price, `flexible` (pay what you want, with an optional minimum), or `api` (fully API-driven). Shareable links, or embed the snippet directly.
- 📊 **Transactions dashboard**: pending payments flip to completed without a manual refresh, with a status lookup as a fallback when a callback never arrives.
- 🔒 **Secrets encrypted at rest**: every credential, every provider, via Fernet.
- ⚡ **A frontend that doesn't look like a Bootstrap tutorial**: clean UI and  animation wherever something's actually happening.

## Stack

| Layer    | Tech |
|----------|------|
| Backend  | Django, Django REST Framework, Djoser + SimpleJWT, Fernet encryption, WhiteNoise, gunicorn |
| Database | MySQL locally, PostgreSQL in production (via `DATABASE_URL`) |
| Frontend | React 19, Vite, Tailwind, React Router, Axios |


## Testing a real push

1. Use `254708374149`, Safaricom's official sandbox number. It auto-completes without a real PIN.
2. Shortcode `174379` + the sandbox passkey from your Daraja app's **M-Pesa Express → Simulate** page (not the app's main credentials page).
3. Watch the Transactions tab. `pending` should flip to `completed` within a few seconds.
