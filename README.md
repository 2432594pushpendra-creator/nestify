# 🏠 Nestify - Full-Stack Rental Property Platform

A modern, responsive residential rental discovery and leasing web application built from scratch with **Node.js, Express.js, EJS, and MongoDB with Mongoose**, featuring vanilla **HTML5, CSS3, and JavaScript** on the frontend.

Designed with transparent Indian rupee pricing (₹/month), verified property listings across major Indian cities (Kanpur, Noida, Delhi NCR, Bangalore, Mumbai, Lucknow, Hyderabad, Pune), instant tour bookings, favourites management, and user authentication with bcrypt password hashing.

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database & ODM:** MongoDB, Mongoose
- **Templating Engine:** EJS (Embedded JavaScript)
- **Authentication & Security:** bcryptjs password hashing, express-session cookie management
- **Frontend:** Semantic HTML5, Custom CSS3 Design System with CSS Variables, Vanilla JavaScript (ES6+)
- **Fallback Architecture:** Zero-downtime in-memory demo fallback when MongoDB is offline

---

## 📁 Project Folder Structure

```
nestify/
├── .env.example                # Environment variables template
├── package.json                # Project dependencies and run scripts
├── server.js                   # Main Express application entry point
├── seed.js                     # MongoDB seeding script (32+ verified properties & demo users)
├── README.md                   # Complete documentation and viva guide
│
├── config/
│   └── db.js                   # Mongoose connection with fallback detection
│
├── controllers/
│   ├── propertyController.js   # Search, filters, details, inquiries, & favourites
│   ├── authController.js       # User signup, login, session, and logout
│   └── pageController.js       # Contact office, FAQ, and 404 handler
│
├── models/
│   ├── Property.js             # Mongoose schema for rental properties
│   ├── User.js                 # Mongoose schema for tenants & owners (with bcrypt pre-save)
│   └── Inquiry.js              # Mongoose schema for visit bookings & inquiries
│
├── routes/
│   ├── propertyRoutes.js       # Routes for /, /properties, /properties/:id, /favorites
│   ├── authRoutes.js           # Routes for /login, /signup, /logout
│   └── pageRoutes.js           # Routes for /contact
│
├── data/
│   └── sampleProperties.js     # 32+ realistic Indian rental properties dataset
│
├── public/
│   ├── css/
│   │   ├── style.css           # Global typography, color system, header, & footer
│   │   └── components.css      # Hero search, property cards, filter bar, & gallery
│   └── js/
│       ├── main.js             # Mobile navigation toggle & flash auto-dismiss
│       ├── filters.js          # Price range slider & dynamic filter sync
│       └── favorites.js        # Interactive heart toggle with AJAX & localStorage sync
│
└── views/
    ├── partials/
    │   ├── header.ejs          # Sticky navbar, brand logo, status indicator, auth pill
    │   ├── footer.ejs          # Footer with regional branch links, contacts, copyright
    │   ├── property-card.ejs   # Reusable property card with INR formatting & badges
    │   └── flash.ejs           # Dismissible success & error notifications
    └── pages/
        ├── index.ejs           # Homepage with hero search, cities grid, featured rentals
        ├── properties.ejs      # Filterable property catalog with multi-criteria search
        ├── property-details.ejs# High-res gallery, specs, amenities, financials, owner card
        ├── favorites.ejs       # Saved shortlists page with count
        ├── login.ejs           # Authentication page with demo quick-fill helper
        ├── signup.ejs          # Registration page with Tenant vs Owner role selector
        ├── contact.ejs         # Contact form, branch offices in Kanpur/Noida, FAQs
        └── 404.ejs             # Friendly error recovery page
```

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (version 18.x or later)
- (Optional) [MongoDB Community Server](https://www.mongodb.com/try/download/community) or MongoDB Atlas cluster

### 2. Clone and Install Dependencies
```bash
# Clone the repository
git clone <git clone https://github.com/2432594pushpendra-creator/nestify.git>
cd nestify

# Install all required npm packages
npm install
```

### 3. Environment Variables Configuration
Copy `.env.example` to create your local `.env` file:
```bash
cp .env.example .env
```

Your `.env` file contains:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/nestify
SESSION_SECRET=nestify-super-secret-academic-viva-key-2025
```

---

## 🍃 Running With MongoDB (Full-Stack Mode)

### Step 1: Start your local MongoDB service
- **macOS (Homebrew):**
  ```bash
  brew services start mongodb-community
  ```
- **Linux (systemd):**
  ```bash
  sudo systemctl start mongod
  ```
- **Windows:**
  Start the MongoDB service in Windows Services or run `mongod.exe`.

### Step 2: Seed the 32+ Sample Properties into MongoDB
Run the automated seed script:
```bash
npm run seed
```
This script will:
- Connect to `MONGODB_URI`
- Clear existing records
- Insert 32+ curated rental properties across Kanpur, Delhi, Noida, Lucknow, Bangalore, Mumbai, Pune, and Hyderabad
- Create two pre-hashed test accounts (`tenant@nestify.com` and `owner@nestify.com`)

### Step 3: Start the Express Server
```bash
npm run dev
# or
npm start
```
Open **`http://localhost:3000`** in your browser. The top status bar will display:
`✅ Database Status: Live MongoDB Connected`

---

## ⚡ Running Without MongoDB (Demo Fallback Mode)

Nestify was built with an **intelligent fallback architecture**:
If MongoDB is not installed or your local daemon is not running, **the website automatically switches to in-memory fallback mode**.

```bash
npm run dev
```

1. The server attempts connection with a 3-second timeout.
2. If MongoDB is offline, it logs:
   `[Nestify] 🚀 Running seamlessly in FALLBACK DEMO MODE with 32+ verified in-memory sample properties.`
3. **All website features work out-of-the-box**:
   - Browsing all 32+ rental properties
   - Searching by keyword, city, or locality
   - Filtering by BHK, property type, and rent range
   - Sorting by rent (lowest/highest) or area
   - Viewing full property details, photo gallery, specs, amenities, and owner cards
   - Adding and removing favourites (persisted in session and localStorage)
   - Scheduling visits / submitting inquiries
   - Logging in and signing up (using in-memory user registry and bcrypt)

---

## 🔑 Pre-Seeded Demo Accounts for Viva Testing

| Role | Email | Password |
| :--- | :--- | :--- |
| **Tenant** | `tenant@nestify.com` | `password123` |
| **Property Owner** | `owner@nestify.com` | `password123` |

*Note: On the `/login` page, you can click the **"⚡ Auto-fill Tenant Demo Account"** button to populate credentials in one click.*

---

## 🎯 College Viva Checklist & Demonstration Flow

Here is a step-by-step checklist to present during your college project viva:

1. **Architecture & Tech Stack (Explain MVC pattern):**
   - **Model:** Mongoose schemas in `/models/` (`Property.js`, `User.js`, `Inquiry.js`) with validation rules.
   - **View:** EJS templates in `/views/` with reusable partials (`header.ejs`, `footer.ejs`, `property-card.ejs`).
   - **Controller:** Express request handlers in `/controllers/` separating business logic from routing.

2. **Homepage Tour:**
   - Show the dynamic hero search bar. Select "Kanpur" or "Noida" and click "Search Rentals".
   - Highlight the popular cities grid with live listing count badges.
   - Show the "Featured Properties" cards with Indian Rupee rent formatting (`₹48,000/month`).

3. **Multi-Criteria Search & Filtering:**
   - Navigate to `/properties`.
   - Filter by City (e.g. "Kanpur"), Property Type ("Villa" or "Apartment"), and BHK ("3 BHK").
   - Adjust the interactive rent slider to set a maximum budget.
   - Test sorting (Lowest Rent First vs Highest Rent First).
   - Demonstrate the "Reset" button to clear all filters.

4. **Interactive Favourites (AJAX + Session):**
   - Click the heart icon (🤍 &rarr; ❤️) on any card.
   - Notice the live badge in the top navigation bar updating instantly (`Saved: 1`).
   - Open `/favorites` to see your shortlisted properties.

5. **Property Details & Visit Booking:**
   - Click on any property (e.g. *Ganga Darshan Grand 4 BHK Villa Kanpur*).
   - Show the image gallery, overview specs grid (Area, Baths, Furnishing), and transparent financial breakdown table.
   - Fill out the "Schedule a Visit" form and submit.
   - Observe the instant flash confirmation notice.

6. **Authentication & Password Security:**
   - Demonstrate the `/signup` form with password matching and role selector.
   - Sign in using `tenant@nestify.com` / `password123`.
   - Explain how `bcryptjs` hashes passwords with 10 salt rounds before saving.
   - Show the active user session pill in the header and logout functionality.

7. **Error Handling & 404 Page:**
   - Type an invalid URL (e.g. `http://localhost:3000/invalid-url`) to display the custom branded 404 page with recovery links.

---

## 📄 License
This project is open-source and created for educational and academic evaluation.
