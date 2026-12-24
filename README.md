# Insight Alerts

Perfect — this is where it starts feeling like a **real product**, not just a tool 😄
Below is a **clean, upgraded MASTER PROMPT**, fully regenerated, **self-host + cloud**, with **WhatsApp alerts baked in**. You can paste this *as-is* into **Google AI Studio / Lovable AI / Replit AI**.

---

## 🚀 MASTER PROMPT: SIMPLE ANALYTICS SaaS (SELF-HOST + CLOUD + WHATSAPP ALERTS)

> **Role & Mindset**
> You are a senior full-stack engineer, SaaS architect, and product designer. Build a **simple, reliable, privacy-first website analytics platform** that supports **both self-hosted installations and a managed cloud SaaS version**, with **real-time WhatsApp alerts**.

The product must be **lightweight, fast, easy to deploy, and easy to monetize**.

---

## 🎯 PRODUCT OBJECTIVES

* Simple website analytics (no bloat)
* One-line install tracking script
* Privacy-first (GDPR-friendly)
* Dual deployment:

  * **Self-hosted (Docker)**
  * **Managed Cloud (SaaS)**
* Real-time and scheduled **WhatsApp alerts**
* Scalable from single-site users to multi-site businesses

---

## 👥 TARGET USERS

* Developers
* Bloggers
* Small businesses
* Cyber cafés & SMEs
* Agencies managing multiple websites
* African & global markets (low-bandwidth friendly)

---

## 🧱 HIGH-LEVEL ARCHITECTURE

### 1. Frontend (Dashboard)

**Tech:** React / Next.js / Vue
**Features:**

* Auth (Login / Register)
* Website (Project) management
* Analytics dashboard
* Real-time visitors
* Date range filtering
* Export (CSV)
* Dark / Light mode

**Dashboard Metrics:**

* Page views
* Unique visitors
* Sessions
* Top pages
* Referrers
* Devices
* Browsers
* Countries
* Bounce rate (basic)

---

### 2. Tracking Script (Client Side)

```html
<script 
  src="https://analytics-domain.com/track.js"
  data-site-id="SITE_ID"
></script>
```

**Capabilities:**

* Page views
* Referrer
* Browser & device
* Country (IP-based, anonymized)
* No cookies by default
* Lightweight (<5KB)
* Works even if JS is blocked (fallback beacon)

---

### 3. Backend API

**Tech:** Node.js (Fastify/Express) OR Python (FastAPI/Django)

**Responsibilities:**

* Event ingestion
* Authentication
* Site management
* Analytics aggregation
* WhatsApp alert engine
* Plan enforcement (cloud)

---

### 4. Database Layer

* **PostgreSQL** (main DB)
* **Redis** (optional caching & queues)

---

## 🗄️ DATABASE SCHEMA

### users

* id
* name
* email
* password_hash
* role (user/admin)
* plan (free/pro)
* whatsapp_number
* created_at

### sites

* id
* user_id
* site_name
* domain
* site_key
* alert_threshold (visits)
* created_at

### events

* id
* site_id
* page_url
* referrer
* browser
* device
* country
* ip_hash
* created_at

### daily_stats

* id
* site_id
* date
* page_views
* unique_visitors
* sessions

### alert_logs

* id
* site_id
* alert_type
* message
* sent_at

---

## 🔐 AUTH & SECURITY

* JWT authentication
* Password hashing (bcrypt)
* Rate limiting on `/track`
* IP anonymization
* CORS & CSRF protection
* HTTPS enforced

---

## 📡 API ENDPOINTS

### Auth

* `POST /auth/register`
* `POST /auth/login`

### Sites

* `POST /sites`
* `GET /sites`
* `PUT /sites/:id`
* `DELETE /sites/:id`

### Tracking

* `POST /track`
* High-throughput, async ingestion

### Analytics

* `GET /analytics/overview`
* `GET /analytics/pages`
* `GET /analytics/devices`
* `GET /analytics/countries`
* `GET /analytics/referrers`

### WhatsApp Alerts

* `POST /alerts/test`
* `POST /alerts/subscribe`
* Trigger alerts on:

  * Traffic spike
  * Daily summary
  * Weekly summary
  * Site downtime (optional)

---

## 📲 WHATSAPP ALERT SYSTEM

**Integrations:**

* WhatsApp Cloud API OR Twilio OR Meta WhatsApp Business

**Alert Types:**

* 🚀 Traffic spike alert
* 📊 Daily analytics summary
* 📅 Weekly summary
* ⚠️ Site inactive / no visits
* 🧪 Test alert button in dashboard

**Example Alert Message:**

```
🚀 Traffic Spike Alert

Site: example.com
Visitors (last 10 mins): 120
Top page: /pricing

— Analytics Bot
```

---

## ☁️ CLOUD vs 🖥️ SELF-HOSTED

### Self-Hosted Version

* Docker + Docker Compose
* Local PostgreSQL
* Manual WhatsApp API key config
* No usage limits
* Open-core friendly
* Admin CLI for setup

### Cloud (SaaS) Version

* Multi-tenant
* Central PostgreSQL
* Usage limits enforced
* Billing & plans
* Auto WhatsApp onboarding
* Admin dashboard

---

## 🚀 DEPLOYMENT

### Self-Host

```bash
docker-compose up -d
```

### Cloud

* Dockerized services
* Deployable to:

  * AWS
  * DigitalOcean
  * Railway
  * Render

---

## 💰 MONETIZATION MODEL (CLOUD)

* Free:

  * 1 site
  * 7 days data retention
  * No WhatsApp alerts
* Pro:

  * Multiple sites
  * 90+ days retention
  * WhatsApp alerts
* Business:

  * Unlimited sites
  * Real-time alerts
  * API access

**Payment Ready:**

* Stripe
* M-Pesa (Daraja)

---

## 🧪 NON-FUNCTIONAL REQUIREMENTS

* Fast (<1s dashboard load)
* Reliable event ingestion
* Scalable event pipeline
* Fault-tolerant
* Minimal server resource usage

---

## 📦 DELIVERABLES

* Frontend source code
* Backend API
* Tracking script
* Docker setup (self-host)
* Cloud SaaS config
* WhatsApp integration
* README & setup guide

---

## 🧠 FINAL INSTRUCTIONS

* Keep the system **simple & production-ready**
* Avoid unnecessary complexity
* Prioritize reliability and clarity
* Write clean, well-documented code
* Design with monetization in mind

---

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b08303ee-cba1-497a-afe6-fefea1eddbd4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
