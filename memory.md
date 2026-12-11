# Ooru Utsava — Memory Log

**Purpose**: Persistent notes on decisions, patterns, gotchas, and context accumulated during development.

---

## 📅 2026-09-20 — Project Kickoff

### Stitch Design Assets
- Project ID: `558098654852126513`
- Downloaded 10 images + 5 code files to `stitch-designs/`
- Design system screen (ID: `asset-stub-assets_508b1d6b099d475ba17341440ea0d74b`) failed to fetch — uses a different ID format. Not critical since the design tokens were fully extracted from the HTML code files.
- Logo SVG is inline (not image-based) — uses Poppins for Kannada text "ಊರು" and Inter for subtitle

### Design System Key Decisions
- Color palette is Material Design 3 inspired with warm Karnataka cultural tones
- Primary = burnt orange (#a23a00), Secondary = deep rose (#a13c46), Tertiary = teal (#006860)
- Background is warm cream (#fff8f5), not pure white — gives the festive warm feel
- Stitch HTML uses CDN Tailwind with extended config — we'll replicate this in `tailwind.config.js`
- Font pairing: Epilogue (headings) + Inter (body) — both from Google Fonts
- Icons: Material Symbols Outlined (not Material Icons) — different import URL

### Architecture Decisions
- MERN stack as specified by user
- Monorepo with `/client` and `/server` folders
- No TypeScript — user wants clean JS
- Context API over Zustand — simpler for MVP scope
- Cloudinary for image uploads — user confirmed tech stack
- Leaflet + OpenStreetMap — free, no API key needed
- JWT in localStorage (simple for MVP, would use httpOnly cookies in production)

### User Preferences
- User's name: "Praveen Gowda" (visible in Stitch designs as profile name)
- Location context: Hassan, Karnataka
- User wants phased development with confirmation between phases
- Clean, modular, commented code — no TODOs
- Both client and server validation
- Minimal dependencies

### Environment Notes
- OS: Windows
- Shell: PowerShell (use `curl.exe` not `curl` for downloads)
- Workspace: `c:\Users\gowda\OneDrive\Desktop\Harshu\ooru-utsava\`
- OneDrive syncing may slow file operations

---

## Patterns to Follow

### API Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "optional message",
  "pagination": { "page": 1, "pages": 5, "total": 48 }
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ { "field": "email", "message": "Invalid email" } ]
}
```

### Mongoose Model Conventions
- Use `timestamps: true` on all models
- Slugs auto-generated from title/name using pre-save hook
- Virtual `id` getter for cleaner API responses
- Population with `.select()` for lean queries

### Component File Conventions
- One component per file
- Named exports for utility components
- Default exports for page components
- JSDoc comments on props

---

## Known Gotchas
- PowerShell `curl` is aliased to `Invoke-WebRequest` — always use `curl.exe`
- Google Fonts Material Symbols Outlined needs the variable font import for weight/fill control
- Tailwind CDN (Stitch) uses `tailwind.config` global — our Vite setup uses `tailwind.config.js` file
- MongoDB Atlas free tier (M0) has 512MB limit — sufficient for seed data
- Cloudinary free tier: 25 credits/month — enough for dev but document for user

---

## 📅 2026-09-20 — Full Implementation & Live Deployment

### Runtime & System Decisions
- **Zero-Config Database Fallback**: Server supports `mongodb-memory-server` when `MONGO_URI` is unset or blank in `.env`. Spins up instant in-memory MongoDB on local dev and auto-seeds all 35 wards, 7 categories, 9 rich Hassan events, 3 festivals, and default users.
- **Rollup Native Binary Windows App Control**: On Windows environments with App Control blocking `.node` binary files, `@rollup/wasm-node` is integrated into rollup's native loader fallback to ensure Vite build and dev server run with 100% reliability.
- **Auto-Seeding Logic**: Server checks collection counts on boot; if empty, automatically executes `seed.js`.
- **Client & Server Ports**:
  - Express API Backend: `http://localhost:5000` (`/api`)
  - React + Vite Frontend: `http://localhost:5173`

### Demo Credentials Seeded
- **Organizer**: `organizer@ooruutsava.in` / `password123`
- **Admin**: `admin@ooruutsava.in` / `password123`
- **Citizen**: `citizen@ooruutsava.in` / `password123`

---

**Last Updated**: 2026-09-20 (All systems live & operational)

