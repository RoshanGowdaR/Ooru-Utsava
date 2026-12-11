# Ooru Utsava — Product Requirements Document (PRD)

**Version**: 1.0  
**Date**: 2026-09-20  
**Author**: AI-assisted development  
**VTU Problem Statement**: #56 — Local Event & Festival Information Aggregator

---

## 1. Problem Statement

Residents of Hassan (Karnataka) lack a centralized, hyper-local digital platform to discover, organize, and participate in ward-level community events — from historic temple jatres and Yakshagana performances to health camps, farmer santhes, and youth tournaments. Information is currently scattered across WhatsApp groups, physical pamphlets, and word-of-mouth.

## 2. Solution

**Ooru Utsava** ("ಊರು ಉತ್ಸವ" — Town Festival) is a full-stack web application that aggregates all local events and festivals for Hassan's 35 CMC wards, providing:
- Searchable, filterable event discovery
- Festival-specific day-wise schedules
- RSVP & bookmark functionality
- Calendar visualization
- Organizer self-service event submission
- Admin moderation pipeline

## 3. Target Users

| Persona | Description | Primary Actions |
|---------|-------------|-----------------|
| **Resident** | Local Hassan citizen | Browse events, RSVP, save, share |
| **Organizer** | Temple trust, RWA, club, NGO | Submit events, upload posters, track RSVPs |
| **Admin** | Platform moderator | Approve/reject events, manage categories/wards |

## 4. MVP Features (v1.0)

### 4.1 Public Features (No Auth Required)
- Home page with featured festival, trending events, category chips, ward pulse
- Events listing with search, multi-filter (date, category, ward, free/paid), sort, pagination
- Event detail with venue map, schedule, organizer info
- Festival detail with day-wise schedule, facilities, history
- Calendar view (month + list)

### 4.2 Authenticated User Features
- Register / Login (email + password)
- RSVP to events (going / interested)
- Save/bookmark events
- Share events (WhatsApp, copy link)
- Add to calendar (.ics download)
- View saved events page

### 4.3 Organizer Features
- Dashboard with event stats
- Create event form (title, description, category, ward, date/time, venue, map pin, poster upload, ticket type)
- Edit / Delete own events
- Events start as "pending" until admin approval

### 4.4 Admin Features
- Pending events queue with approve/reject
- Manage categories (CRUD)
- Manage wards (CRUD)
- User role management

## 5. User Stories

### Resident
- As a resident, I want to see what events are happening this weekend in my ward so I can plan my time.
- As a resident, I want to RSVP to an event so the organizer knows expected turnout.
- As a resident, I want to save events to a personal list so I don't forget them.
- As a resident, I want to share an event link on WhatsApp so my friends can join.

### Organizer
- As an organizer, I want to submit my temple trust's annual jatre event so ward residents discover it.
- As an organizer, I want to upload a poster image so the event looks attractive.
- As an organizer, I want to see how many people RSVPed so I can plan logistics.

### Admin
- As an admin, I want to review pending events before they go live so only legitimate events appear.
- As an admin, I want to manage the category list so events are properly classified.

## 6. Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| **Performance** | First Contentful Paint < 1.5s |
| **Responsiveness** | Fully functional at 375px, 768px, 1024px, 1440px |
| **Accessibility** | Semantic HTML, ARIA labels, keyboard navigation |
| **Security** | Bcrypt password hashing, JWT auth, input validation, no password hash exposure |
| **SEO** | Title tags, meta descriptions, semantic headings per page |
| **Browser Support** | Chrome, Firefox, Safari, Edge (latest 2 versions) |

## 7. Success Metrics

- 25+ seed events loaded with realistic Hassan data
- All CRUD operations functional end-to-end
- Role-based access control verified
- Mobile-responsive with no layout breaks
- Production build succeeds without errors

## 8. Out of Scope (v1.0)

- Push notifications / email alerts
- Payment gateway integration
- Multi-language (Kannada) UI toggle
- Native mobile app
- Real-time chat / comments
- Analytics dashboard

---

**Status**: 🟢 Active Development
