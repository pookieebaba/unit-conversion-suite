# ⚖️ Unit Conversion Suite

> **Intern ID:** CITS2786
> **Full Name:** Shubham Sood
> **No. of Weeks:** [__________]
> **Project Name:** Unit Conversion Suite
> **Suggested Repo Name:** `unit-conversion-suite-cits2786`

---

## 📌 Project Overview

**Unit Conversion Suite** is a full-stack web application that allows users to convert values across 9 measurement categories in real time. Built with Node.js, Express, MongoDB, and vanilla HTML/CSS/JS, this project demonstrates production-level backend architecture with clean REST APIs, JWT authentication, and a polished responsive frontend.

---

## 🎯 Project Scope

This project covers:
- Full user authentication flow (register, login, JWT tokens)
- Real-time unit conversion across 9 categories with 100+ units
- Authenticated conversion history (auto-saved)
- Saved favorites system
- User profile management
- Admin dashboard with user management
- Dark/Light mode preference (persisted per user)
- Responsive design for all screen sizes

---

## ✨ Features

### Core
| Feature | Description |
|---------|-------------|
| 🔄 Real-time Conversion | Results update instantly as you type |
| 📏 9 Categories | Length, Weight, Temperature, Area, Volume, Speed, Time, Currency, Data Storage |
| 💱 100+ Units | Comprehensive unit coverage per category |
| 🌡️ Temperature | Non-linear formulas (Celsius, Fahrenheit, Kelvin, Rankine) |

### User
| Feature | Description |
|---------|-------------|
| 🔐 Auth | Secure register/login with bcrypt + JWT |
| 📋 History | Every conversion saved automatically |
| ⭐ Favorites | Save and reuse common conversions |
| 👤 Profile | Update name, change password |
| 🌙 Theme | Dark/Light mode, synced to account |

### Admin
| Feature | Description |
|---------|-------------|
| 📊 Dashboard | Platform-wide stats |
| 👥 User Management | View, activate/deactivate users |
| 📈 Top Categories | Most-used conversion types |

### Technical
| Feature | Description |
|---------|-------------|
| ✅ Input Validation | express-validator on all endpoints |
| ⚡ Rate Limiting | 100 requests per 15 minutes |
| 🔒 Role-based Access | User vs Admin middleware |
| 📄 REST API | Clean, documented endpoints |

---

## 🗂️ Folder Structure

```
unit-conversion-suite/
│
├── backend/                          # Node.js + Express backend
│   ├── config/
│   │   └── db.js                     # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js        # Register, login, getMe
│   │   ├── conversion.controller.js  # Convert, getCategories, getUnits
│   │   ├── history.controller.js     # CRUD for history
│   │   ├── favorite.controller.js    # CRUD for favorites
│   │   ├── user.controller.js        # Profile management
│   │   └── admin.controller.js       # Admin dashboard
│   ├── middleware/
│   │   ├── auth.middleware.js        # JWT protect + adminOnly
│   │   └── validate.middleware.js    # express-validator handler
│   ├── models/
│   │   ├── User.js                   # User schema
│   │   ├── History.js                # Conversion history schema
│   │   └── Favorite.js               # Favorites schema
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── conversion.routes.js
│   │   ├── history.routes.js
│   │   ├── favorite.routes.js
│   │   ├── user.routes.js
│   │   └── admin.routes.js
│   ├── utils/
│   │   ├── conversionEngine.js       # All conversion math (pure functions)
│   │   └── jwt.js                    # Token generation
│   ├── server.js                     # App entry point
│   ├── .env.example                  # Environment variable template
│   └── package.json
│
├── frontend/                         # Vanilla HTML/CSS/JS frontend
│   └── public/
│       ├── css/
│       │   └── styles.css            # Complete design system
│       ├── js/
│       │   ├── api.js                # API client (all fetch calls)
│       │   └── app.js                # UI logic, routing, event handlers
│       └── index.html                # Single-page app shell
│
├── docs/
│   ├── API_DOCUMENTATION.md          # Full REST API reference
│   └── DATABASE_SCHEMA.md            # MongoDB schema details
│
├── screenshots/
│   └── SCREENSHOTS_GUIDE.md          # What to capture + where to place
│
├── .gitignore
├── package.json                       # Root scripts
└── README.md                          # This file
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v16 or higher
- MongoDB (local or MongoDB Atlas)
- Git

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/unit-conversion-suite-cits2786.git
cd unit-conversion-suite-cits2786
```

---

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

---

### Step 3: Configure Environment Variables
```bash
# Still inside /backend
cp .env.example .env
```

Open `.env` and fill in your values:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/unit_conversion_suite
JWT_SECRET=replace_with_a_long_random_string_here
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:3000
```

> **For MongoDB Atlas:** Replace `MONGO_URI` with your Atlas connection string.

---

### Step 4: Start MongoDB

**Local MongoDB:**
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

**Or use MongoDB Atlas** (no local install needed) — just paste the connection string in `.env`.

---

### Step 5: Start the Backend
```bash
# Inside /backend
npm run dev          # Development (auto-restarts with nodemon)
# or
npm start            # Production
```

Backend will run at: `http://localhost:5000`

Verify: `GET http://localhost:5000/api/health` → should return `{ "success": true }`

---

### Step 6: Open the Frontend

Option A — **Simple (no server needed):**
Open `frontend/public/index.html` directly in your browser.

Option B — **With live-server:**
```bash
cd frontend
npx live-server public --port=3000
```

Frontend at: `http://localhost:3000`

---

### Step 7: Create an Admin User

After registering a user via the app, promote them to admin directly in MongoDB:

```js
// In MongoDB shell or Compass
use unit_conversion_suite
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "admin" } }
)
```

---

## 💻 Usage

1. **Open the app** → `http://localhost:3000`
2. **Select a category** from the grid (Length, Temperature, etc.)
3. **Enter a value** in the input field — result updates in real time
4. **Swap units** using the ⇄ button
5. **Sign up / Log in** to save history and favorites
6. **Save favorites** using the ⭐ button
7. **View history** via the History tab in the navbar
8. **Admin panel** visible in nav for admin-role accounts

---

## 🔌 API Quick Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/convert/categories` | No | List categories |
| GET | `/api/convert/units/:cat` | No | Units for category |
| POST | `/api/convert` | Optional | Perform conversion |
| GET | `/api/history` | ✅ | Get history |
| DELETE | `/api/history` | ✅ | Clear history |
| GET | `/api/favorites` | ✅ | Get favorites |
| POST | `/api/favorites` | ✅ | Save favorite |
| GET | `/api/admin/stats` | 🔒 Admin | Platform stats |
| GET | `/api/admin/users` | 🔒 Admin | All users |

Full docs: [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)

---

## 🖼️ Screenshots

> Add screenshots to the `screenshots/` folder and update the paths below.

| | |
|---|---|
| ![Home Light](screenshots/screenshot-home-light.png) | ![Home Dark](screenshots/screenshot-home-dark.png) |
| *Home — Light Mode* | *Home — Dark Mode* |
| ![History](screenshots/screenshot-history.png) | ![Profile](screenshots/screenshot-profile.png) |
| *Conversion History* | *User Profile* |
| ![Admin](screenshots/screenshot-admin.png) | ![Auth](screenshots/screenshot-auth-modal.png) |
| *Admin Dashboard* | *Auth Modal* |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3 (custom variables), Vanilla JS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Security | cors, express-rate-limit |
| Dev Tools | nodemon, morgan |

---

## 🔮 Future Improvements

- [ ] Live currency exchange rates via a free API (Open Exchange Rates)
- [ ] Export history as CSV
- [ ] PWA (installable offline)
- [ ] React frontend migration
- [ ] Unit tests with Jest + Supertest
- [ ] Docker + docker-compose setup

---

## 📄 License

MIT License — free to use and modify.

---

*Built with 💡 by Shubham Sood — CITS2786*
