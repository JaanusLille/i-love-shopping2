# Wolfram Electronics

Wolfram Electronics is a modern full-stack €-commerce platform for electronics. Currently based in Estonia, but looking to expand. 

Built with Spring-Boot, React and PostgreSQL, this application provides you a complete shopping experience with user authentification, product browsing, faceted search, and shopping cart functionality.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Database Schema (ERD)](#database-schema-erd)
- [Database Scalability & Growth Support](#database-scalability--growth-support)
- [Stripe Integration](#stripe-integration)
- [RabbitMQ Integration](#rabbitmq-integration)
- [Encryption](#encryption)
- [PCI DSS Compliance](#pci-dss-compliance)
- [In-ADS Integration (Estonian Address Validation)](#in-ads-integration-estonian-address-validation)
- [Prerequisites](#prerequisites)
- [Docker Containers](#docker-containers)
- [Setup Instructions](#setup-instructions)
- [Usage Guide](#usage-guide)
  - [Accessing the Application](#accessing-the-application)
  - [User Authentication](#user-authentication)
  - [Product Browsing](#product-browsing)
  - [Shopping Cart](#shopping-cart)
  - [Checkout](#checkout)
  - [Order Management](#order-management)
- [System Configuration](#system-configuration)
- [Additional Notes](#additional-notes)
- [License](#license)









## Overview

Wolfram Electronics is a comprehensive €-commerce solution designed for selling you all the €lectronics that you did not know you needed. 
The application consists of:

- **Backend**: RESTful API built with Spring-Boot 3.5.7, providing you secure authentification, product management, and search capabilities
- **Frontend**: Modern React application with TypeScript, offering you an intuitive user interface for browsing products and purchasing products
- **Database**: PostgreSQL database for persistent data storage
- **Infrastructure**: Fully containerized with Docker for easy deployment and development

The application supports multiple authentification methods, advanced product search with faceted filtering, and a complete shopping cart experience.










## Features

### Authentication & Security
- **JWT-based Authentication**: Secure token-based authentification with access tokens and refresh tokens
- **OAuth2 Integration**: So you can sign in with Google
- **Two-Factor Authentication (2FA)**: Optional TOTP-based 2FA for enhanced security
- **Password Reset**: Email-based password recovery system
- **reCAPTCHA**: Bot Protection on registration and login

### Product Management
- **Product Catalog**: Browse products by category (Laptops, Desktops, Monitors, etc.)
- **Faceted Search**: Advanced search with filtering by multiple attributes (brand, price range, specifications)
- **Product Details**: Detailed product pages with images and specifications
- **Pagination**: Efficient pagination for large product lists
- **Sorting**: Multiple sorting options (relevance, price, etc.)

### User Features
- **User Registration & Login**: Secure account creation and authentification
- **User Profile**: View and manage account information
- **Shopping Cart**: Add products to cart and manage items
- **Account Management**: Delete your acccount if you think you can find better prices elsewhere

### Order & Checkout
- **Order Management**: View order history, order details, and cancel orders
- **Guest Checkout**: Complete purchases without creating an account; order lookup via email link
- **Registered User Checkout**: Checkout while logged in; orders linked to your account
- **Order Confirmation Emails**: Email sent after successful payment with order details
      **NOTE**: Currently the System is set up so that an Email is sent to your address even after unsuccessful transactions. 
- **Refund Confirmation Emails**: Email sent when a paid order is canceled and refunded
- **Stock Reservation During Checkout**: Items are reserved when you start checkout so they are held for you until payment or expiry

### Additional Features
- **Email Notifications**: Password reset emails via SMTP
- **CORS Configuration**: Properly configured for frontend <-> backend communication
- **Docker Support**: Complete containerization for easy deployment

















## Tech Stack

### Backend
- **Framework**: Spring Boot 3.5.7
- **Language**: Java 21
- **Security**: Spring Security with JWT
- **Database**: PostgreSQL 16
- **ORM (Object-Relational Mapping)**: Spring Data JPA / Hibernate
- **Build Tool**: Maven
- **Other**: OAuth2 Client, TOTP (Two-Factor Authentication), Spring Mail

### Frontend
- **Framework**: React 19.1.1
- **Language**: TypeScript
- **Build Tool**: Vite 7.1.7
- **Routing**: React Router DOM 7.9.6
- **HTTP Client**: Axios
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Web Server**: Nginx

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database Management**: pgAdmin


















## Database Schema (ERD)

The database schema consists of 13 tables organized around users, products, carts, orders, and their relationships. Below is our Entity Relationship Diagram:

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "has"
    users ||--o| carts : "has"
    users ||--o{ orders : "places"
    brands ||--o{ products : "has"
    categories ||--o{ products : "belongs to"
    products ||--o{ product_images : "has"
    products ||--o| laptop_details : "may have"
    products ||--o| desktop_details : "may have"
    products ||--o| monitor_details : "may have"
    carts ||--o{ cart_items : "has"
    cart_items }o--|| products : "references"
    orders ||--o{ order_items : "has"
    order_items }o--|| products : "references"
    users {
        bigint id PK
        varchar email UK
        varchar passwordHash
        varchar firstName
        varchar lastName
        varchar phoneNumber
        varchar provider
        varchar providerId
        varchar resetToken
        timestamp resetTokenExpiry
        varchar twoFactorSecret
        boolean twoFactorEnabled
        timestamp createdAt
        timestamp updatedAt
    }
    refresh_tokens {
        bigint id PK
        varchar token UK
        bigint user_id FK
        timestamp expiresAt
        boolean revoked
        timestamp createdAt
    }
    brands {
        bigint id PK
        varchar name UK
        varchar slug UK
    }
    categories {
        bigint id PK
        varchar name UK
        varchar slug UK
    }
    products {
        bigint id PK
        varchar sku UK
        varchar name
        text description
        integer priceCents
        varchar currency
        integer stock
        integer reservedStock
        decimal averageRating
        integer ratingCount
        bigint brand_id FK
        bigint category_id FK
        integer weightGrams
        integer lengthMm
        integer widthMm
        integer heightMm
        timestamp createdAt
        timestamp updatedAt
    }
    product_images {
        bigint id PK
        bigint product_id FK
        text url
        varchar alt
        integer sortOrder
    }
    laptop_details {
        bigint product_id PK
        integer ramGb
        integer storageGb
        integer displayWidthMm
        integer displayHeightMm
    }
    desktop_details {
        bigint product_id PK
        varchar cpuModel
        integer ramGb
        integer storageGb
        varchar gpuModel
        integer psuWattage
        varchar formFactor
    }
    monitor_details {
        bigint product_id PK
        double sizeInches
        integer resolutionWidth
        integer resolutionHeight
        integer refreshRateHz
        varchar panelType
    }
    carts {
        bigint id PK
        bigint user_id FK
        timestamp createdAt
        timestamp updatedAt
    }
    cart_items {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        integer quantity
        timestamp createdAt
        timestamp updatedAt
    }
    orders {
        bigint id PK
        varchar orderAccessToken UK
        bigint user_id FK
        integer totalCents
        varchar currency
        varchar status
        varchar paymentStatus
        timestamp processedAt
        text customerFirstName
        text customerLastName
        text customerEmail
        text customerPhone
        text shippingAddress
        text shippingPostalIndex
        text deliveryMethod
        text parcelMachine
        varchar stripeSessionId
        varchar stripePaymentIntentId
        timestamp createdAt
        timestamp updatedAt
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        integer quantity
        integer priceCents
        varchar currency
        timestamp createdAt
        timestamp updatedAt
    }
```

### Table Descriptions

#### `users`
Stores user account information including authentification credentials. Supports both traditional email/password authentification and OAuth2 providers (Google). Contains fields for password reset tokens and two-factor authentification (2FA) configuration. The `passwordHash` field is nullable to accommodate OAuth users who do not have a password. Optional `phoneNumber` for contact details.

#### `refresh_tokens`
Manages JWT refresh tokens for maintaining user sessions. Each token is linked to a user and has an expiration timestamp. Tokens can be revoked individually, allowing users to log out from specific devices or sessions.

#### `brands`
Contains product brand information. Each brand has a unique name and slug (slug = URL-friendly identifier) used for filtering and navigating in the product catalogue.

#### `categories`
Stores product categories (e.g., Laptops, Desktops, Monitors). Each category has a unique name and a unique slug used for organizing products and generating category-specific pages.

#### `products`
Main product table with core product information. Stores pricing in cents to avoid decimal precision issues in finances. Includes stock management (`stock`), reserved stock during checkout (`reservedStock`), ratings, and physical measurements. Each product belongs to one brand and one category. Category-specific details are stored in separate detail tables (laptop_details, desktop_details, monitor_details).

#### `product_images`
Stores image URLs and metadata for products. Each image is associated with a product and has a `sortOrder` field to control the display sequence in product galleries. Supports alt text for accessibility.

#### `laptop_details`
Category-specific details for laptop products. Uses a shared primary key with the `products` table (one-to-one relationship). Contains laptop-specific attributes like RAM, storage, and display dimensions.

#### `desktop_details`
Category-specific details for desktop computer products. Uses a shared primary key with the `products` table. Stores desktop-specific specifications including CPU, GPU, RAM, storage, PSU wattage, and form factor.

#### `monitor_details`
Category-specific details for monitor products. Uses a shared primary key with the `products` table. Contains monitor-specific attributes such as screen size, resolution, refresh rate, and panel type (IPS, VA, TN, OLED).

#### `carts`
One cart per user. Stores the users shopping cart. Each user has at most one cart (one-to-one with users). Cart line items are stored in `cart_items`.

#### `cart_items`
Line items in a shopping cart. Each row links a product to a cart with a quantity. Supports multiple items per cart and quantity updates. Timestamps track when items were added or updated.

#### `orders`
Stores placed orders (after checkout). Each order has a unique `orderAccessToken` for guest order lookup (e.g. link in email). Links to a user when logged in (nullable for guest checkout). Contains order total, currency, status (`PENDING_PAYMENT`, `PAID`, `PROCESSED`, `CANCELED`, `EXPIRED`), payment status, and optional `processedAt` when shipped. Customer and shipping data (name, email, phone, address, delivery method, parcel machine) are stored encrypted. Stripe identifiers (`stripeSessionId`, `stripePaymentIntentId`) are stored for payment reconciliation.

#### `order_items`
Line items of an order. Each row links a product to an order with quantity and a snapshot of `priceCents` at checkout time, so historical order totals remain correct even if product prices change later.

### Key Relationships

- **Users -> Refresh Tokens**: One-to-many. A user can have multiple active refresh tokens (for different devices/sessiones).
- **Users -> Carts**: One-to-one. Each user has at most one cart.
- **Users -> Orders**: One-to-many. A user can place many orders (user_id is nullable for guest checkout).
- **Brands -> Products**: One-to-many. Each product belongs to one brand.
- **Categories -> Products**: One-to-many. Each product belongs to one category.
- **Products -> Product Images**: One-to-many. Each product can have multiple images.
- **Products -> Detail Tables**: One-to-one. Each product can have details in one of the detail tables (laptop_details, desktop_details, monitor_details) based on its category. The detail tables use shared primary keys with the products table.
- **Carts -> Cart Items**: One-to-many. Each cart contains multiple cart items; each cart item references one product.
- **Orders -> Order Items**: One-to-many. Each order contains multiple order items; each order item references one product and stores a price snapshot.






















## Database Scalability & Growth Support

PostgreSQL 16 provides robust scalability features that support Wolfram Electronics groewth from a small startup to a large-scale e-commerce platform.

### Key Scalability Features

**Vertical Scaling (Scale Up)**
- **MVCC**: Handles concurrent transactions without blocking, supporting peak shopping periods
- **Advanced Indexing**: Multiple index types (B-tree, GIN, GiST) enable fast product searches and faceted filtering with millions of products
- **Query Optimization**: Cost-based optimizer and parallel execution handle complex faceted search queries efficiently

**Horizontal Scaling (Scale Out)**
- **Read Replicas**: Distribute product browsing and search across multiple read-only replicas
- **Logical Replication**: Replicate specific tables to separate databases for search services or analytics
- **Partitioning**: Partition large tables (products, order history) by date or category for improved performance

**Performance & Reliability**
- **Connection Pooling**: Manage thousands of concurrent connections efficiently
- **Materialized Views**: Cache extpensive query results (faceted search, category aggregations)
- **Full-Text Search**: Built-in search capabilities for product discovery
- **ACID Compliance**: Ensuures transaction integrity for orders and payments
- **Point-in-Time Recovery**: Protect against data loss with continuous archiving

### Growth Path

- **Current (Small-Medium)**: Single instance with indexed foreign keys, unique constraints, and connection pooling
- **Medium-Large**: Add read replicas, materialized views, and table partitioning
- **Large Scale**: Logicall replication, advanced partitiioning, full-text search indexes, database-level connection pooling
- **Enterprise**: Multi-region replication, sharding, integration with specialized services (Elasticsearch, Redis)

The current schema uses `bigint` primary keys, indexed foreign keys, unique constraints, and normalized design to support billions of records and future partitioning strategies.




















## Stripe Integration

Stripe is the payment provider used for accepting card payments at checkout. The application does not handle card data directly; customers are redirected to Stripe’s hosted Checkout page to pay, which keeps the platform out of scope for PCI compliance.

### Why Stripe?

- **Secure payments**: Card details are entered and processed by Stripe; the backend never sees card numbers.
- **Checkout Sessions**: Stripe Checkout provides a ready-made payment page (success/cancel URLs, email, line items).
- **Webhooks**: Stripe notifies the backend when a payment succeeds, fails, or a session expires, so order status and stock stay in sync even if the user closes the browser.
- **Refunds**: When a customer cancels a paid order, the backend creates a refund via the Stripe API.

### How It’s Implemented

**1. Checkout flow**

1. User reserves cart items (`POST /orders/reserve`); an order is created in `PENDING_PAYMENT` and stock is reserved.
2. User fills the checkout form (contact, shipping) and submits.
3. Backend creates a Stripe Checkout Session (`POST /orders/checkout`) with line items, total, success/cancel URLs, and `client_reference_id` = order ID. It stores `stripeSessionId` and `stripePaymentIntentId` on the order.
4. Frontend receives the session URL and redirects the user to Stripe’s hosted page.
5. User pays on Stripe. On success, Stripe redirects to `FRONTEND_URL/checkout/success?session_id={CHECKOUT_SESSION_ID}`; on cancel, to `FRONTEND_URL/checkout/cancel`. The frontend stores the session ID in `sessionStorage` before redirect so the cancel page can call the cancel API if the user abandons checkout.

**2. Webhooks**

The backend exposes a **public** endpoint (no JWT): `POST /orders/webhook`. Stripe sends events with a signature; the backend verifies it using `STRIPE_WEBHOOK_SECRET` and then:

- **`checkout.session.completed`** (with payment status `paid`): Marks the order as `PAID`, decreases product stock, releases reserved stock, clears the user’s cart (if logged in), and sends the order confirmation email.
- **`checkout.session.expired`**: Marks the order as `EXPIRED`, releases reserved stock, and publishes a status update.
- **`payment_intent.payment_failed`**: Releases reserved stock for the order, and can trigger failure notifications.

Webhooks are the source of truth for payment success so that orders are updated even if the user never hits the success URL.

**3. Cancellation and refunds**

- **Before payment**: User can cancel from the cancel page or by calling `POST /orders/cancel?sessionId=...`. Backend marks the order `CANCELED` and releases reserved stock.
- **After payment**: User cancels from “My Orders” (`POST /orders/{id}/cancel` or by token). Backend calls Stripe’s Refund API for the stored `stripePaymentIntentId`, then marks the order canceled and restores product stock.

**4. Where Stripe IDs are stored**

Each order stores:

- **`stripeSessionId`**: Used to look up the order when the user cancels from the cancel page and for webhook correlation.
- **`stripePaymentIntentId`**: Used for refunds and for `payment_intent.payment_failed` handling.

These fields are not encrypted so they can be used for API lookups (see `ENCRYPTION.md` in the backend).

### Configuration

Set these in the backend environment (e.g. `/wolfram-electronics/backend/.env` or Docker):

- **`STRIPE_SECRET_KEY`**: Secret key from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys) (use test key `sk_test_...` for development).
- **`STRIPE_WEBHOOK_SECRET`**: Signing secret for the webhook endpoint. In development, use the Stripe CLI (`stripe listen --forward-to localhost:8080/api/orders/webhook`) and set `STRIPE_WEBHOOK_SECRET` to the secret it prints.

The webhook endpoint (`/api/orders/webhook`) must be publicly reachable by Stripe and is explicitly allowed in Spring Security without authentication.




























## RabbitMQ Integration

RabbitMQ is a message broker used for **asynchronous payment status updates**. When an order’s payment status changes (paid, expired, failed, or canceled), the backend publishes a message to RabbitMQ instead of handling downstream actions directly.

### Role in the System

- **Publisher**: The `OrderServiceImpl` publishes a `PaymentStatusUpdateMessage` to the `payment.status.exchange` (topic exchange) whenever:
  - A payment succeeds (`checkout.session.completed`)
  - A checkout session expires (`checkout.session.expired`)
  - A payment fails (`payment_intent.payment_failed`)
  - A user cancels an order (before or after payment)

- **Consumer**: The `PaymentStatusConsumer` listens on the `payment.status.queue` and receives these messages. Currently it logs them; it can be extended to:
  - Update analytics or reporting systems
  - Send data to external systems (CRM, ERP)
  - Trigger other workflows
  - Log to a data warehouse
  - Integrate with monitoring or alerting

### Why RabbitMQ?

- **Decoupling**: Payment processing does not block on or depend on downstream consumers. If analytics or external systems are slow or unavailable, payment completion still succeeds.
- **Reliability**: Messages are persisted in the queue until consumed. If the consumer is temporarily down, messages are not lost.
- **Extensibility**: New consumers can subscribe to the same exchange without changing the order service. Multiple systems can react to payment events independently.

The RabbitMQ Management UI is available at `http://localhost:15672` (credentials: `wolfram` / `wolfram`) when running via Docker.




























## Encryption

Sensitive order and customer data is encrypted at rest using **AES-256-GCM** (authenticated encryption). This protects personally identifiable information (PII) and shipping details stored in the database.

### Encrypted Fields

The following fields on the `Order` entity are encrypted before being written to the database:

| Field | Description |
|-------|-------------|
| `customerFirstName` | Customer first name |
| `customerLastName` | Customer last name |
| `customerEmail` | Customer email address |
| `customerPhone` | Customer phone number |
| `shippingAddress` | Shipping address (normalized Estonian address) |
| `shippingPostalIndex` | Postal code |
| `deliveryMethod` | Selected delivery method |
| `parcelMachine` | Parcel machine identifier (if applicable) |

**Note:** `stripeSessionId` and `stripePaymentIntentId` are **not** encrypted because they must remain searchable for Stripe webhook handling and order lookups.

### How It Works

- **Algorithm:** AES-256-GCM (confidentiality and integrity)
- **Storage format:** Encrypted values are stored as `ENC:` + Base64(IV + ciphertext + tag)
- **Transparent to application code:** A JPA `AttributeConverter` encrypts on persist and decrypts on load
- **Backward compatibility:** Values without the `ENC:` prefix are returned as-is (legacy plaintext)

### Configuration

Set the encryption key via environment variable:

```bash
export ENCRYPTION_KEY="<base64-encoded-32-byte-key>"
```

Generate a key with:

```bash
openssl rand -base64 32
```

If `ENCRYPTION_KEY` is not set, a dev-only key is used (with a startup warning). **Always set a proper key in production.**

### Migration

To encrypt existing plaintext order data (one-time migration):

```properties
encryption.migrate-on-startup=true
```

Run the application once, then set back to `false`.

### Key Rotation

Key rotation requires a migration: decrypt with the old key, re-encrypt with the new key. See `wolfram-electronics/backend/ENCRYPTION.md` for details.















## PCI DSS Compliance

**PCI DSS** (Payment Card Industry Data Security Standard) is a set of security standards for organizations that handle cardholder data. Compliance is mandatory for merchants who process, store, or transmit credit card information.

### Why Sensitive Payment Data Should Not Be Stored on Application Servers

Cardholder data-including the **Primary Account Number (PAN)**, cardholder name, expiration date, and **CVV/CVC**-is highly sensitive. Storing it on your own servers creates significant risk and obligation:

- **Breach exposure:** A compromised application or database can expose millions of card numbers, leading to fraud, fines, and reputational damage.
- **Scope of compliance:** If you store, process, or transmit card data, your entire environment (servers, databases, networks, access controls) falls under PCI DSS. That means audits, penetration testing, and strict technical and operational controls.
- **Liability:** Merchants who store card data assume full responsibility for securing it. A single misconfiguration can invalidate compliance.

The recommended approach is to **never touch card data**. Use a PCI-compliant payment provider that hosts the payment form and processes cards on their infrastructure. Your application then receives only non-sensitive identifiers (e.g. payment intent IDs) and confirmation of success or failure.

### How This Application Achieves PCI DSS Compliance

Wolfram Electronics is designed so that **card data never reaches the application**. The system stays out of scope for the most burdensome PCI DSS requirements:

1. **Stripe Checkout (hosted payment page):** Customers are redirected to Stripe’s hosted Checkout page to enter card details. Card numbers, CVV, and expiry are entered only on Stripe’s domain and never sent to our servers.

2. **No card data stored:** The application does not store PAN, CVV, expiration date, or full magnetic-stripe data. The database holds only:
   - `stripeSessionId` and `stripePaymentIntentId` (opaque identifiers for webhooks and refunds)
   - Order totals, quantities, and product references
   - Customer and shipping data (encrypted at rest; see [Encryption](#encryption))

3. **Webhooks for confirmation:** Payment success is confirmed via Stripe webhooks, not by handling card data. The backend receives events such as `checkout.session.completed` and updates order status accordingly.

4. **Encryption of stored PII:** Customer names, email, phone, and shipping address are encrypted at rest with AES-256-GCM, reducing exposure if the database is compromised.

By delegating card handling to Stripe and avoiding storage of sensitive authentication data (SAD), the application minimizes its PCI DSS scope and relies on Stripe’s certified compliance for card processing.














## In-ADS Integration (Estonian Address Validation)

**In-ADS** (In-Aadress) is the official Estonian Address Data System provided by the Estonian Land Board (Maa-amet). This application integrates In-ADS to validate and normalize shipping addresses during checkout.

### Why In-ADS?

- **Official data source**: In-ADS contains all registered Estonian addresses, ensuring customers can only enter valid delivery locations
- **Autocomplete**: As the user types, matching addresses are suggested, reducing errors and improving UX
- **Normalized format**: Selected addresses are returned in a standardized format with components (street, house number, city, postal code) already parsed
- **Free to use**: The service is provided free of charge by the Estonian government

### How It's Implemented

**1. Script loading**

When the customer selects "Courier delivery" at checkout, the application dynamically loads the In-ADS JavaScript widget from:
```
https://inaadress.maaamet.ee/inaadress/js/inaadress.min.js
```

**2. Address input**

The widget replaces the standard address input field with an autocomplete-enabled search box. As the customer types, In-ADS queries the national address database and displays matching addresses.

**3. Address selection**

When the customer selects an address from the suggestions:
- The full normalized address string is stored (e.g., "Tartu maakond, Tartu linn, Tartu linn, Riia tn 15")
- The postal code (sihtnumber) is extracted automatically
- The address is marked as valid, allowing checkout to proceed

**4. Validation**

The checkout form requires a valid In-ADS address for courier delivery. Manually typed addresses that don't match the national database are rejected with an error message prompting the user to select from the suggestions.

### Configuration

No configuration is required. The In-ADS widget is loaded from Maa-amet's public CDN and works out of the box for Estonian addresses.

### More Information

- [In-ADS documentation](https://inaadress.maaamet.ee/)














##  Prerequisites

- **Docker Desktop** (Windows/Mac) or **Docker Engine + Docker Compose** (Linux)
- **Git** (For cloning the repository)










## Docker Containers

When you run `docker-compose up -d`, the following containers are created. All services share a bridge network (`wolfram-network`) so they can communicate by service name.

### `db` (wolfram-postgres)

| Characteristic | Value |
|----------------|-------|
| **Image** | `postgres:16` |
| **Port** | `15432` -> 5432 (host -> container) |
| **Volume** | `db-data` (persistent PostgreSQL data) |
| **Health check** | `pg_isready -U wolfram` |

PostgreSQL 16 database. Stores all application data: users, products, orders, carts, etc. Uses a named volume so data persists across container restarts. The backend connects to it at `db:5432` (internal) or `localhost:15432` (from the host). 

**Reason:** Persistent relational storage for the e-commerce platform.

### `rabbitmq` (wolfram-rabbitmq)

| Characteristic | Value |
|----------------|-------|
| **Image** | `rabbitmq:3.13-management` |
| **Ports** | `5672` (AMQP), `15672` (Management UI) |
| **Credentials** | `wolfram` / `wolfram` |
| **Health check** | `rabbitmq-diagnostics ping` |

RabbitMQ message broker with the management plugin. Used for asynchronous messaging (e.g. payment status updates, notifications). The management UI is available at `http://localhost:15672`.

**Reason:** Decouples payment webhook processing from real-time UI updates and other async workflows.

### `backend` (wolfram-backend)

| Characteristic | Value |
|----------------|-------|
| **Build** | Multi-stage: Maven + Eclipse Temurin 21 |
| **Port** | `8080` |
| **Depends on** | `db`, `rabbitmq` (waits for health) |
| **Config** | `./backend/.env` |

Spring Boot REST API. Handles authentication, products, cart, orders, Stripe checkout, webhooks, and email. Connects to PostgreSQL and RabbitMQ. 

**Reason:** Core application logic and business rules.

### `frontend` (wolfram-frontend)

| Characteristic | Value |
|----------------|-------|
| **Build** | Multi-stage: Node 22 (Vite build) -> nginx 1.27-alpine |
| **Port** | `80` |
| **Depends on** | `backend` |
| **Volume** | `./frontend/nginx.conf` (mounted read-only) |

Serves the React SPA and proxies `/api` requests to the backend. Static assets are built at image build time with `VITE_API_URL=/api` so the browser calls the same origin; nginx forwards `/api` to `http://backend:8080/api`. 

**Reason:** Single entry point for users (http://localhost) and CORS-free API access.

### `pgadmin` (wolfram-pgadmin)

| Characteristic | Value |
|----------------|-------|
| **Image** | `dpage/pgadmin4:8` |
| **Port** | `5050` -> 80 |
| **Credentials** | `admin@example.com` / `admin` |

pgAdmin 4 web UI for managing the PostgreSQL database. Connect to `db` with host `db`, port `5432`, user `wolfram`, password `wolfram`, database `wolframdb`. 

**Reason:** Development and debugging; inspect tables, run queries, manage schema.

### `test-server` (wolfram-test-server)

| Characteristic | Value |
|----------------|-------|
| **Image** | `node:22-alpine` |
| **Port** | `3001` -> 3000 |
| **Depends on** | `backend` |
| **Volume** | `../test` (test scripts and dependencies) |

Express.js server providing a web dashboard for running concurrency tests. Tests verify that the database locking mechanism prevents overselling when two users try to buy the same limited-stock product simultaneously.

**Dashboard URL:** http://localhost:3001

**Reason:** Concurrency tests require the real PostgreSQL database (not H2) to accurately test pessimistic locking behaviour. The web interface makes it easy to run tests and see results.























##  Setup Instructions

### Setup

Docker handles all dependencies automatically.

1. **Clone the repository**:
   ```bash
   git clone https://gitea.kood.tech/jaanuslille/i-love-shopping1.git
   cd i-love-shopping1/wolfram-electronics
   ```
2. **In the folder /wolfram-electronics/backend/, create the file ".env"**:

Here is an example of what it should look like: 

   ```env
   # -------------------------------------------------------------------------------

   # Google OAuth2 Credentials:
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret

   # -------------------------------------------------------------------------------

   # CAPTCHA Secret Key
   RECAPTCHA_SECRET_KEY=your-recaptcha-secret-key

   # -------------------------------------------------------------------------------

   # Email Configuration for password reset emails: 
   # These are for SMTP email sending
   SPRING_MAIL_USERNAME=your-email@gmail.com
   SPRING_MAIL_PASSWORD=your-app-password

   # -------------------------------------------------------------------------------

   # Frontend URL for CORS configueration
   # Default is http://localhost for Docker Setup
   FRONTEND_URL=http://localhost

   # -------------------------------------------------------------------------------

   # These are for Stripe: 
   STRIPE_SECRET_KEY=your-stripe-secret-key
   STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret

   # -------------------------------------------------------------------------------

   # Optional: Override default database connection
   # These are already set in docker-compose.yaml, but you can override if needed
   # SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/wolframdb
   # SPRING_DATASOURCE_USERNAME=wolfram
   # SPRING_DATASOURCE_PASSWORD=wolfram

   # -------------------------------------------------------------------------------
   ```
We will replace some of the data here sooon. 

3. **In the folder "/wolfram-electronics/frontend/", create the file ".env"**:

Here is an example of what it should look like: 

   ```env
   # -------------------------------------------------------------------------------
   VITE_API_URL=http://localhost:8080/api
   VITE_RECAPTCHA_SITE_KEY=ourcaptschasitekey
   # -------------------------------------------------------------------------------
   ```
We will replace some of the data here sooon. 

4. **Set up Google OAuth2 service** (for "Sign in with Google"):
   
   1. Go to [Google Cloud Console](https://console.cloud.google.com/)
   2. Create a new project or select an existing one
   3. Enable the **Google+ API**:
      - Navigate to "APIs & Services" -> "Library"
      - Search for "Google+ API" and enable it
   4. Create OAuth 2.0 credentials:
      - Go to "APIs & Services" -> "Credentials"
      - Click "Create Credentials" -> "OAuth client ID"
      - If prompted, configure the OAuth consent screen:
        - Choose "External" user type
        - Fill in the required information (app name, support email, etc.)
        - Add your email to test users if needed
      - For application type, select "Web application"
      - Add authorized redirect URIs:
        - `http://localhost/api/login/oauth2/code/google`
      - Click "Create"
   5. After creating, you will see your **Client ID** and **Client Secret** - keep these handy for the next step

5. **Copy Google OAuth2 credentials to the backend `.env` file**:
   
   Open the file `/wolfram-electronics/backend/.env` and replace the placeholder values:
   - Copy the **Client ID** string and paste it as the value for `GOOGLE_CLIENT_ID=`
   - Copy the **Client Secret** string and paste it as the value for `GOOGLE_CLIENT_SECRET=`
   
   Example:
   ```env
   GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrsštuvwõäöüxyzž
   ```

6. **Set up Google reCAPTCHA service** (for protection against the evil bot menace):
   
   
   1. Go to [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
   2. Click "Create" to register a new site
   
   3. Fill in the form:
      - **Label**: Enter a name for your site (e.g., "Wolfram Electronics")
      - **reCAPTCHA type**: Select "reCAPTCHA v2" -> "I am not a robot" Checkbox
      (Unless ofcource you are a robot)
      - **Domains**: Add your domain:
        - `localhost` 
   4. Accept the reCAPTCHA Terms of Service
   5. Click "Submit"
   6. After submission, you will see two keys:
      - **Site Key** - Keep this handy for the frontend `.env` file
      - **Secret Key** - Keep this handy for the backend `.env` file

7. **Copy reCAPTCHA credentials to the `.env` files**:
   
   **For the backend** (`/wolfram-electronics/backend/.env`):
   - Copy the **Secret Key** string and paste it as the value for `RECAPTCHA_SECRET_KEY=`
   
   **For the frontend** (`/wolfram-electronics/frontend/.env`):
   - Copy the **Site Key** string and paste it as the value for `VITE_RECAPTCHA_SITE_KEY=`
   
   Example backend `.env`:
   ```env
   RECAPTCHA_SECRET_KEY=6LcAbCdEfGhIjKlMnOpQrStUvWxYz1234567890
   ```
   
   Example frontend `.env`:
   ```env
   VITE_RECAPTCHA_SITE_KEY=6LcAbCdEfGhIjKlMnOpQrStUvWxYz1234567890
   ```

8. **Set up Google App Password service** (for Email functionality):
   
   1. Go to [Google Account App Passwords](https://myaccount.google.com/apppasswords)
   2. Sign in with the Google account you want to use for sending emails
   3. Enable 2-Step Verification (if you dont have it enabled yet):
      - Go to [Google Account Security](https://myaccount.google.com/security)
      - Enable "2-Step Verification" if its not already enabeled
      - App Passwords require 2-Step Verification to be active
   4. Create an App Password:
      - Return to [App Passwords page](https://myaccount.google.com/apppasswords)
      - Select "Mail" as the app type
      - Select "Other (Custom name)" as the device type
      - Enter a name like "Wolfram Electronics SMTP"
      - Click "Generate"
   5. Now you will see a 16-charachter password (e.g., `abcd efgh ijkl mnop`) - keep this handy for the next step
   6. Note the email address that youre using - keep it handy for the next step

9. **Copy email credentials to the backend `.env` file**:
   
   Open the file `/wolfram-electronics/backend/.env` and replace the placeholder values:
   - Copy your **Gmail address** and paste it as the value for `SPRING_MAIL_USERNAME=`
   - Copy the **16-character app password** ( remove any spaces ! ) and paste it as the value for `SPRING_MAIL_PASSWORD=`
   
   Example:
   ```env
   SPRING_MAIL_USERNAME=your-email@gmail.com
   SPRING_MAIL_PASSWORD=abcdefghijklmnop
   ```

10. **Set up Stripe** (for card payments at checkout):
   
   1. Go to [Stripe Dashboard](https://dashboard.stripe.com/) and create an account (or sign in)
   2. Get your API keys:
      - Navigate to [Developers -> API keys](https://dashboard.stripe.com/apikeys)
      - Copy the **Secret key** (starts with `sk_test_...` for test mode) and paste it as the value for `STRIPE_SECRET_KEY=` in `/wolfram-electronics/backend/.env`
   3. Install the [Stripe CLI](https://stripe.com/docs/stripe-cli) (required for local webhook forwarding)
   4. **Keep a PowerShell window open** with the Stripe listener running:
      ```powershell
      stripe listen --forward-to localhost:8080/api/orders/webhook
      ```
      This forwards Stripe webhook events to your local backend. The CLI will print a **webhook signing secret** (starts with `whsec_...`). Copy it and paste it as the value for `STRIPE_WEBHOOK_SECRET=` in `/wolfram-electronics/backend/.env`.
   
   **Important:** The Stripe listener must stay running whenever you use the application. If you close the PowerShell window, checkout payments will not be confirmed and orders will not update to "Paid".

11. **Start all services**:
   ```bash
   docker-compose up -d
   ```

12. **Wait**:

   Docker is building the image file of the application. 
   So make yourself a cup of tea (or strong coffee) while we wait. 

13. **See if everything is OK**:

   Look over the project and see if you can find anything wrong, or anything not OK. 
   If something not OK, please tell me in Discord. 

14. **Close application**:

   To stop all Docker services, run:
   ```bash
   docker-compose down
   ```
   
   This will stop and remove all containers. To also remove volumes (which will delete the database data), use:
   ```bash
   docker-compose down -v
   ```

























## Usage Guide

### Accessing the Application

Once the services are running:

- **Frontend**: Open your browser and navigate to:
  - http://localhost

- **Backend API**: Available at:
  - http://localhost:8080/api

- **pgAdmin** (Database Management): http://localhost:5050
  - Email: `admin@example.com`
  - Password: `admin`

- **RabbitMQ Management** (Message broker UI): http://localhost:15672
  - Username: `wolfram`
  - Password: `wolfram`

- **Test Dashboard** (Concurrency tests): http://localhost:3001
  - Run tests to verify the system prevents overselling when multiple users buy the same product

### User Authentication

#### Registration
1. Click on "Register" or navigate to the registration page
2. Fill in your details:
   - Email address
   - Password
   - First name
   - Last name
4. Submit the form
5. Youll be automatically logged in upon successful registration

#### Login
1. Click on "Login" or navigate to the login page
2. Enter your email and password
4. If 2FA is enabled for your account, you will be politely asked to enter the code from your authenticator app
5. Click "Sign In"

#### OAuth2 Login (Google)
1. Click on "Sign in with Google"
2. You willl be redirected to Google-s authentication page
3. Select your Google account
4. Grant permissions
5. You willll be redirected back and automatically logged in

#### Password Reset
1. Click on "Forgot Password" on the login page
2. Enter your email address
3. Check your email for a password reset link
4. Click the link and enter your new password

### Product Browsing

#### Browse by Category
- Navigate to category pages (Laptops, Desktops, Monitors)
- Products are displayed with pagination
- Use sorting options to organize products

#### Search Products
1. Use the search functionality
2. Apply filters using the faceted search:
   - Filter by brand
   - Filter by price range
   - Filter by specifications
3. Results update dynamically as you apply filters

#### View Product Details
1. Click on any product to view details
2. See product images, specifications, and description
3. Add the product to your cart

### Shopping Cart

1. **Add to Cart**: Click "Add to Cart" on any product page
2. **View Cart**: Navigate to the cart page to see all items
3. **Manage Items**: Update quantities or remove items
4. **Checkout**: Proceed to checkout (see [Checkout](#checkout) below)

### Checkout

Checkout supports both **guest checkout** (no account required) and **registered user checkout** (when logged in).

1. **Reserve items**: When you proceed to checkout, your cart items are reserved. Stock is held for you until you complete payment or the session expires. If some items are no longer available (e.g. another customer bought them), an unavailable-items popup will show; you can remove those items and continue with the rest.
2. **Fill in details**: Enter contact information (name, email, phone) and shipping address. For registered users, some fields are pre-filled.
3. **Pay with Stripe**: You are redirected to Stripe-s secure payment page. Enter your card details there.

**Stripe test card numbers** (for development/test mode):

| Result | Card Number | Description |
|--------|-------------|-------------|
| Success | `4242 4242 4242 4242` | Visa |
| Success | `5555 5555 5555 4444` | Mastercard |
| Success | `4000 0566 5566 5556` | Debit card |
| Decline | `4000 0000 0000 0002` | Card declined |
| Decline | `4000 0000 0000 9995` | Insufficient funds |

Use any name, any future expiry date and any 3-digit CVC. 

4. **Confirmation**: After successful payment, you are redirected to the success page. An order confirmation email is sent to the address you provided.

   **NOTE**: Currently the System is set up so that an Email is sent to your address even after unsuccessful transactions. 

5. **Guest orders**: If you checked out as a guest, use the link in the confirmation email to view or cancel your order.

### Order Management

- **View My Orders**: Log in and navigate to "My Orders" (or Order Management) to see your order history. Filter by status and date.
- **Order Details**: Click an order to see items, totals, shipping info, and status.
- **Cancel Order**: You can cancel orders that have not yet been shipped (status PENDING_PAYMENT or PAID). Canceling a paid order triggers a refund via Stripe and sends a refund confirmation email.
- **Guest order lookup**: Use the link in your confirmation email, or visit the order lookup page and enter your order access token.
- **Order auto-processing**: Paid orders are automatically marked as PROCESSED (shipped) after a configurable delay (default 2 minutes in development; configurable via `order.processing.minutes` in `application.properties`).

### Account Management

1. **View Profile**: Navigate to your account page to see your information
2. **Enable 2FA**: Set up two-factor authentification for enhanced security
3. **Delete Account**: Remove your account (if you find better prices somewhere else)













## System Configuration

### Environment Variables

The application uses environment variables for configuration. See `env.example` for all available options:

- **GOOGLE_CLIENT_ID** / **GOOGLE_CLIENT_SECRET**: For Google OAuth2 login
- **RECAPTCHA_SECRET_KEY**: For reCAPTCHA verification
- **STRIPE_SECRET_KEY** / **STRIPE_WEBHOOK_SECRET**: For Stripe payments (see [Stripe Integration](#stripe-integration))
- **ENCRYPTION_KEY**: Base64-encoded AES-256 key for encrypting order/customer data at rest (see [Encryption](#encryption))
- **SPRING_MAIL_USERNAME** / **SPRING_MAIL_PASSWORD**: For email functionality
- **SPRING_DATASOURCE_URL**: Database connection URL (default values are also provided)
- **SPRING_DATASOURCE_USERNAME**: Database username (default: `wolfram`)
- **SPRING_DATASOURCE_PASSWORD**: Database password (default: `wolfram`)

### JWT Configuration

JWT settings are configured in `application.properties`:
- Access token expiration: 30 minutes
- Refresh token expiration: 7 days

#### Understanding the JWT (JSON Web Token)

JWT is a compact, URL-safe token format used for securely transmitting information between parties. In this application, JWT-s are used for authentication, allowing users to access protected resources without repeatedly providing credentials.

A JWT consists of three parts separated by dots (`.`):

```
header.payload.signature
```

**1. Header**
The header typically contains two parts:
- **Type (`typ`)**: Indicates that this is a JWT token (usually set to "JWT")
- **Algorithm (`alg`)**: Specifies the signing algorithm used to create the signature (e.g., HS256, RS256)

Example header (Base64Url encoded):
```json
{
  "typ": "JWT",
  "alg": "HS256"
}
```

**2. Payload**
The payload contains the claims, which are statements about an entity (typically the user) and additional metadata. There are three types of claims:
- **Registered claims**: Standard claims defined in the JWT specification (e.g., `iss` - issuer, `exp` - expiration time, `sub` - subject)
- **Public claims**: Claims that can be defined at will by those using JWTs
- **Private claims**: Custom claims created to share information between parties

Example payload (Base64Url encoded):
```json
{
  "sub": "user123",
  "email": "user@example.com",
  "iat": 1516239022,
  "exp": 1516242622
}
```

**3. Signature**
The signature is created by taking the encoded header, encoded payload, a secret key (or private key), and the algorithm specified in the header, then signing them together. This ensures:
- **Integrity**: The token hasnt been tampered with
- **Authenticity**: The token was issued by a trusted party

The signature is created using the following formula:
```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret
)
```

**How JWT Works in This Application:**
1. User logs in with credentials (email/password or OAuth2)
2. Backend validates credentials and generates a JWT access token containing user information
3. Frontend stores the token (typically in memory or localStorage)
4. Frontend includes the token in the `Authorization` header for subsequent API requests: `Authorization: Bearer <token>`
5. Backend validates the token signature and extracts user information from the payload
6. If valid, the request is processed; if expired or invalid, the user must refresh or re-authenticate

**Security Considerations:**
- Access tokens have short expiration times (30 minutes) to limit exposure if compromised
- Refresh tokens are used to obtain new access tokens without re-authentication
- Tokens are signed with a secret key known only to the server
- Never expose the secret key in client-side code

### Database Configuration

- **Database**: PostgreSQL 16
- **Default Database**: `wolframdb`
- **Default User**: `wolfram`
- **Default Password**: `wolfram`
- **Port**: `15432`




















## Additional Notes

- The application uses Hibernate-s `ddl-auto=create` mode by default, witch will recreate the database schema and restart all data on startup. You can change this in `application.properties`.
- Initial data is seeded from `data.sql` on first startup.
- Access Tokens are stored in memory. 
- The frontend proxies API requests through Nginx.

<!-- ## License

MIT License*

*(This means that anyone can do anything they want with this)

Happy shopping 😊 -->









## License

MIT License*

*(This means that anyone can do anything they want with this)

Happy shopping 😊