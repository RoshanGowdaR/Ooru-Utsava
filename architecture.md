# Ooru Utsava — Architecture Document

**Version**: 1.0 | **Updated**: 2026-09-20

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React + Vite)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │  Pages   │ │Components│ │ Context  │ │  Hooks   │           │
│  │  (Router)│ │  (UI)    │ │ (State)  │ │ (Logic)  │           │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘           │
│       └─────────────┴────────────┴────────────┘                  │
│                          │ Axios                                 │
│                          ▼                                       │
│  Port :5173 (dev)  /  Vercel (prod)                             │
└──────────────────────────┬───────────────────────────────────────┘
                           │ HTTP REST (JSON)
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                       SERVER (Express.js)                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │  Routes  │ │Controllers│ │Middleware│ │  Utils   │           │
│  │  /api/*  │ │ (Logic)  │ │(Auth/Err)│ │(Helpers) │           │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘           │
│       └─────────────┴────────────┴────────────┘                  │
│                          │ Mongoose ODM                          │
│                          ▼                                       │
│  Port :5000 (dev)  /  Render (prod)                             │
└──────────────────────────┬───────────────────────────────────────┘
                           │ MongoDB Wire Protocol
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                     MongoDB Atlas (Cloud)                        │
│  Collections: users, events, festivals, categories, wards, rsvps│
└──────────────────────────────────────────────────────────────────┘
                           │
            ┌──────────────┴──────────────┐
            ▼                             ▼
┌───────────────────┐         ┌───────────────────┐
│   Cloudinary CDN  │         │  Leaflet / OSM    │
│  (Image Storage)  │         │  (Map Tiles)      │
└───────────────────┘         └───────────────────┘
```

## Directory Structure

```
ooru-utsava/
├── client/                          # React Frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js             # Axios instance + interceptors
│   │   ├── assets/
│   │   │   ├── images/              # Static images from Stitch
│   │   │   └── logo.svg             # Brand logo SVG
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Layout.jsx
│   │   │   ├── events/
│   │   │   │   ├── EventCard.jsx
│   │   │   │   ├── EventGrid.jsx
│   │   │   │   ├── FeaturedFestival.jsx
│   │   │   │   └── FilterSidebar.jsx
│   │   │   ├── ui/
│   │   │   │   ├── CategoryChip.jsx
│   │   │   │   ├── LoadingSkeleton.jsx
│   │   │   │   ├── EmptyState.jsx
│   │   │   │   ├── Toast.jsx
│   │   │   │   ├── Pagination.jsx
│   │   │   │   └── Modal.jsx
│   │   │   └── maps/
│   │   │       └── EventMap.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   ├── useEvents.js
│   │   │   ├── useFestivals.js
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── EventsListing.jsx
│   │   │   ├── EventDetail.jsx
│   │   │   ├── FestivalDetail.jsx
│   │   │   ├── Calendar.jsx
│   │   │   ├── SavedEvents.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateEvent.jsx
│   │   │   ├── AdminPanel.jsx
│   │   │   └── NotFound.jsx
│   │   ├── utils/
│   │   │   ├── formatDate.js
│   │   │   ├── generateICS.js
│   │   │   └── shareEvent.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
├── server/                          # Express Backend
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── festivalController.js
│   │   ├── categoryController.js
│   │   ├── wardController.js
│   │   ├── rsvpController.js
│   │   ├── savedController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                  # JWT verification
│   │   ├── roleCheck.js             # Role-based authorization
│   │   └── errorHandler.js          # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Festival.js
│   │   ├── Category.js
│   │   ├── Ward.js
│   │   └── RSVP.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── festivals.js
│   │   ├── categories.js
│   │   ├── wards.js
│   │   ├── rsvps.js
│   │   ├── saved.js
│   │   └── admin.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── seed.js                      # Database seeder
│   ├── server.js                    # Entry point
│   ├── .env.example
│   └── package.json
│
├── stitch-designs/                  # UI reference (downloaded)
│   ├── images/
│   └── code/
├── PRD.md
├── architecture.md
├── design.md
├── task.md
├── memory.md
├── .gitignore
└── README.md
```

## Data Flow

### Authentication Flow
```
Register → POST /api/auth/register → bcrypt hash → save User → JWT token
Login    → POST /api/auth/login    → bcrypt compare → JWT token
Request  → Authorization: Bearer <token> → auth middleware → req.user
```

### Event Lifecycle
```
Organizer creates → status: "pending"
                  → Admin reviews → approve → status: "approved" → visible on listings
                                  → reject  → status: "rejected" → notification to organizer
```

### RSVP Flow
```
User clicks RSVP → POST /api/rsvps → creates RSVP doc → increments event.rsvpCount
User cancels     → DELETE /api/rsvps/:id → removes RSVP → decrements event.rsvpCount
```

## API Structure

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/auth/register` | ✗ | — | Register user |
| POST | `/api/auth/login` | ✗ | — | Login + JWT |
| GET | `/api/auth/me` | ✓ | any | Get profile |
| GET | `/api/events` | ✗ | — | List events (filters) |
| GET | `/api/events/featured` | ✗ | — | Featured events |
| GET | `/api/events/:slug` | ✗ | — | Event detail |
| POST | `/api/events` | ✓ | organizer+ | Create event |
| PUT | `/api/events/:id` | ✓ | organizer+ | Update event |
| DELETE | `/api/events/:id` | ✓ | organizer+ | Delete event |
| GET | `/api/festivals` | ✗ | — | List festivals |
| GET | `/api/festivals/:slug` | ✗ | — | Festival detail |
| GET | `/api/categories` | ✗ | — | List categories |
| GET | `/api/wards` | ✗ | — | List wards |
| POST | `/api/rsvps` | ✓ | user+ | RSVP to event |
| DELETE | `/api/rsvps/:id` | ✓ | user+ | Cancel RSVP |
| GET | `/api/saved` | ✓ | user+ | Get saved events |
| POST | `/api/saved/:eventId` | ✓ | user+ | Save event |
| DELETE | `/api/saved/:eventId` | ✓ | user+ | Unsave event |
| GET | `/api/admin/events/pending` | ✓ | admin | Pending queue |
| PUT | `/api/admin/events/:id/approve` | ✓ | admin | Approve event |
| PUT | `/api/admin/events/:id/reject` | ✓ | admin | Reject event |

## Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend framework | React + Vite | Fast dev server, HMR, tree-shaking |
| CSS framework | Tailwind CSS | Matches Stitch output format directly |
| State management | Context API | Sufficient for auth + simple global state |
| HTTP client | Axios | Interceptors for JWT, clean error handling |
| Backend framework | Express.js | Lightweight, extensive ecosystem |
| Database | MongoDB Atlas | Document model fits event data well, free tier |
| ODM | Mongoose | Schema validation, population, middleware |
| Auth | JWT + bcrypt | Stateless, scalable, industry standard |
| Image upload | Cloudinary + multer | CDN delivery, transformations, free tier |
| Maps | Leaflet + OpenStreetMap | Free, no API key required, customizable |
| Deployment | Vercel (client) + Render (server) | Free tiers, easy CI/CD |

---

**Status**: 🟢 Phase 1 — In Progress
