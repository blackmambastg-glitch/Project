# Rajdhani MotoCare — Delhi Two-Wheeler Service Booking & History Tracker

A fast, mobile-first, WCAG-accessible React application built for a fictional Delhi two-wheeler dealership group (**Rajdhani MotoCare**), serving both vehicle owners and service advisors across 6 Delhi NCR hubs.

## Key Features
- **6 Lazy-Loaded Routes** (`React.lazy` + `Suspense`):
  1. **Home (`/`)**: Service packages, Delhi hub quick links, and primary booking/tracking CTAs.
  2. **Service History Listing (`/services`)**: Real-time search, multi-facet filters (Status, Delhi Branch, Service Package), sorting (Date, Cost, Model), pagination, loading skeletons, empty states, and an error banner with retry.
  3. **Service Detail (`/services/:id`)**: Job card breakdown, inspection checklist, advisor assignment, odometer, and estimated bill.
  4. **Multi-Step Booking Form (`/book`)**: 3-step wizard with Delhi registration format validation (`DL-01-AB-4821`), accessible inline errors (`aria-invalid`, `aria-describedby`, `role="alert"`), and instant confirmation.
  5. **Owner Profile & Garage (`/profile`)**: Registered two-wheelers, add/remove vehicle flows, and empty-garage state handling.
  6. **Service Advisor Admin Console (`/admin`)**: Live workshop KPIs and inline job status updates (`Scheduled`, `In Progress`, `Completed`, `Cancelled`).
- **Mock REST API (MSW)**: Intercepts `/api/services`, `/api/services/:id`, and `/api/profile` with `localStorage` persistence and seeded edge cases:
  - **Empty lists**: `Dwarka Sector 12` branch (0 records) and removable garage vehicles.
  - **Very long names**: Long owner & vehicle model names handled with `overflow-wrap: anywhere`.
  - **Missing / broken images**: `ImageWithFallback` renders an accessible inline SVG preview.
  - **Simulated API errors**: Toggleable error state in Listing view with one-click retry.
- **PWA & Bundle Optimization**: Web App Manifest (`public/manifest.webmanifest`), offline app-shell caching (`public/sw.js`), and route-level code splitting.

## Wireframes (6 Screens)
| Screen | Wireframe |
| --- | --- |
| Home | [01-home.svg](wireframes/01-home.svg) |
| Listing (Search, Filter, Sort, Pagination) | [02-listing.svg](wireframes/02-listing.svg) |
| Service Detail | [03-detail.svg](wireframes/03-detail.svg) |
| Multi-Step Booking Form | [04-form.svg](wireframes/04-form.svg) |
| Owner Profile & Garage | [05-profile.svg](wireframes/05-profile.svg) |
| Service Advisor Admin Console | [06-admin.svg](wireframes/06-admin.svg) |

## Component Structure & State Management Choices
- **Redux Toolkit (`src/store/`)**:
  - `servicesSlice`: Stores `items`, async `status`/`error`, `filters` (`search`, `status`, `branch`, `serviceType`, `sortBy`), and `page`/`pageSize`. Memoized `createSelector` pipelines compute filtered, sorted, and paginated views without redundant re-renders.
  - `profileSlice`: Manages owner profile and garage vehicle CRUD independently from workshop job cards.
- **Local Component State**: Ephemeral UI state (mobile drawer open/close, multi-step wizard step & field validation errors, image load fallback) stays local to components rather than polluting global Redux state.
- **Reusable UI Primitives (`src/components/`)**: `Navbar`, `StatusBadge`, `ImageWithFallback`, `Pagination`, `LoadingSkeleton`, `EmptyState`, `ErrorBanner`.

## Getting Started
```bash
npm install
npm run dev
```

## Running Tests
```bash
npm test
```
Tests are written with **Jest** and **React Testing Library** (`src/__tests__/AppFlows.test.jsx`), covering home rendering, search/filter/pagination/empty state, API error & retry recovery, 3-step booking validation & submission, and admin status updates.

## Production Build & Deployment
```bash
npm run build
```
Pre-configured for **Netlify** (`netlify.toml`) and **Vercel** (`vercel.json`) with SPA fallback rewrites.
