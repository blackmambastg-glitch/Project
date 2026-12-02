# Internship Project Report
## Auto Dealer Responsive Web App — Rajdhani MotoCare (Delhi Two-Wheeler Service Booking & History Tracker)

**Submitted by:** Bharat Sharma  
**Institution:** Galgotias University (B.Tech)  
**Internship Track:** Frontend / Full-Stack Web Development  
**Submission Date:** `[Insert Submission Date]`  
**Mentor / Reviewer:** `[Insert Mentor Name]`  
**GitHub Repository:** `[Insert GitHub Repository URL]`  
**Live Deployment URL:** `[Insert Netlify / Vercel Live URL]`

---

## 1. Executive Summary
**Rajdhani MotoCare** is a fast, mobile-first, WCAG-accessible React web application designed for a fictional Delhi NCR two-wheeler dealership group operating across six hubs (*Connaught Place, Karol Bagh, Rohini Sector 7, Saket, Laxmi Nagar,* and *Dwarka Sector 12*). The application replaces slow, non-responsive legacy workflows with a modern portal serving both **two-wheeler owners** (booking services, managing their garage, tracking service history) and **service advisors** (monitoring workshop KPIs and updating live job-card statuses).

---

## 2. Problem Statement & Objectives
The dealership group's existing service portal suffered from poor mobile usability and slow page loads. The objective of this project was to build a modern front-end solution that achieves:
1. A responsive **React** interface backed by a **Mock Service Worker (MSW)** REST API seeded with realistic Delhi two-wheeler data and edge cases.
2. Wireframes and implementations for **six core screens**: Home, Listing, Detail, Multi-Step Booking Form, User Profile & Garage, and Advisor Admin Console.
3. Clean **client-side routing** (`react-router-dom`) and centralized **state management** (`@reduxjs/toolkit`).
4. Full **search, multi-facet filtering, sorting, and pagination**, with explicit loading skeletons, empty states, and error recovery.
5. A **multi-step booking form** with client-side validation and WCAG-compliant accessible error messaging.
6. **PWA offline support**, **lazy-loaded routes** for smaller initial bundles, and **automated component/flow tests** using **Jest** and **React Testing Library**.

---

## 3. System Architecture & Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI Framework | React 19 | Component-based UI with `React.lazy` & `Suspense` |
| Build Tool | Vite 8 | Fast HMR and route/vendor code splitting |
| Routing | React Router v7 | Client-side navigation across 6 routes |
| State Management | Redux Toolkit + React-Redux | Predictable global state, async thunks, memoized selectors |
| Mock Backend | Mock Service Worker (MSW) | Browser-level `/api/*` interception + `localStorage` persistence |
| Icons | Lucide React | Lightweight, accessible inline SVG icons |
| Testing | Jest 30 + React Testing Library | Unit and end-to-end user-flow testing in `jsdom` |
| Deployment & PWA | Netlify / Vercel + Service Worker | SPA rewrites and offline app-shell caching |

### Directory Structure
```text
delhi-moto-service/
├── public/
│   ├── icon.svg
│   ├── manifest.webmanifest
│   ├── mockServiceWorker.js
│   └── sw.js
├── src/
│   ├── api/serviceApi.js
│   ├── components/
│   │   ├── ImageWithFallback.jsx
│   │   ├── Navbar.jsx
│   │   ├── Pagination.jsx
│   │   ├── StateFeedback.jsx
│   │   └── StatusBadge.jsx
│   ├── mocks/
│   │   ├── browser.js
│   │   ├── handlers.js
│   │   └── seedData.js
│   ├── pages/
│   │   ├── AdminPage.jsx
│   │   ├── BookServicePage.jsx
│   │   ├── HomePage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── ServiceDetailPage.jsx
│   │   └── ServiceListingPage.jsx
│   ├── store/
│   │   ├── profileSlice.js
│   │   ├── servicesSlice.js
│   │   └── store.js
│   ├── styles/global.css
│   ├── __tests__/AppFlows.test.jsx
│   ├── App.jsx
│   └── main.jsx
├── wireframes/
│   ├── 01-home.svg
│   ├── 02-listing.svg
│   ├── 03-detail.svg
│   ├── 04-form.svg
│   ├── 05-profile.svg
│   └── 06-admin.svg
├── netlify.toml
├── vercel.json
└── README.md
```

---

## 4. Wireframes & Screen Design
Low-fidelity SVG wireframes were created prior to implementation for all six screens:
1. **Home (`wireframes/01-home.svg`)**: Top navigation bar, hero CTA banner, service package cards with transparent INR pricing, and quick links to the 6 Delhi service hubs.
2. **Service History Listing (`wireframes/02-listing.svg`)**: Multi-control filter bar (search, status, Delhi branch, service package, sort order), 3-column responsive card grid, and pagination bar.
3. **Service Detail (`wireframes/03-detail.svg`)**: Job card header with status badge, vehicle preview & metadata summary, and inspection checklist.
4. **Multi-Step Booking Form (`wireframes/04-form.svg`)**: 3-step progress stepper (*Vehicle & Branch → Package & Schedule → Owner & Confirm*).
5. **Owner Profile & Garage (`wireframes/05-profile.svg`)**: Owner membership card, add-vehicle form, and registered two-wheeler list.
6. **Advisor Admin Console (`wireframes/06-admin.svg`)**: 4 workshop KPI summary cards (*Total Jobs, Scheduled, In Progress, Completed*) and an inline-editable job queue table.

---

## 5. Component Structure & State Management Choices

### 5.1 Reusable Component Design
- **`Navbar`**: Sticky responsive navigation bar featuring a skip-to-content link, active route highlighting, and an accessible mobile drawer toggle (`aria-expanded`, `aria-controls`).
- **`ImageWithFallback`**: Handles `null` or broken image URLs via `onError` state, rendering an accessible inline SVG two-wheeler placeholder without layout shift.
- **`StatusBadge`**: Pairs high-contrast WCAG-compliant colors with descriptive icons (`Scheduled`, `In Progress`, `Completed`, `Cancelled`).
- **`StateFeedback` (`LoadingSkeleton`, `EmptyState`, `ErrorBanner`)**: Standardizes loading shimmer cards, empty-result recovery actions, and `role="alert"` error banners with retry callbacks.
- **`Pagination`**: Accessible page navigation with `aria-current="page"` and disabled boundary controls.

### 5.2 State Management Rationale (Redux Toolkit vs. Local State)
- **Global Redux State (`servicesSlice`, `profileSlice`)**:
  - Service records (`items`), async lifecycle flags (`status`, `error`), filter criteria (`search`, `status`, `branch`, `serviceType`, `sortBy`), and pagination (`page`, `pageSize`) live in `servicesSlice` because they are shared across **ServiceListingPage**, **BookServicePage**, and **AdminPage**.
  - Memoized `createSelector` pipelines (`selectFilteredServices`, `selectPaginatedServices`) compute filtered, sorted, and paginated slices efficiently without duplicating derived data.
  - `profileSlice` isolates owner profile and garage vehicle CRUD (`addVehicleToGarage`, `removeVehicleFromGarage`).
- **Local Component State**:
  - Ephemeral UI state—such as the mobile navigation drawer toggle in `Navbar`, multi-step wizard step index and field-level validation errors in `BookServicePage`, and image error fallback state in `ImageWithFallback`—is kept local to avoid unnecessary global store updates.

---

## 6. Mock REST API & Edge-Case Handling
The REST API is implemented using **Mock Service Worker (MSW)** in `src/mocks/handlers.js` and `src/api/serviceApi.js`, supporting `GET`, `POST`, `PATCH`, and `DELETE` against `/api/services`, `/api/services/:id`, and `/api/profile` with `localStorage` persistence.

Seeded edge cases in `src/mocks/seedData.js`:
- **Empty Lists**: `Dwarka Sector 12` is intentionally seeded with 0 bookings to verify empty-state UI and filter reset flows; `ProfilePage` also transitions cleanly to an empty-garage state when all vehicles are removed.
- **Very Long Names**: Record `SRV-1012` includes a long owner name (*"Shri Chandrashekhar Venkatraman Subramanian-Khandelwal"*) and model name (*"Royal Enfield Himalayan 450 Hanle Black Rally Edition ABS Touring Spec"*), handled safely with `overflow-wrap: anywhere`.
- **Missing / Broken Images**: Records use `null` and an invalid URL (`https://invalid.example.test/broken-image.jpg`) to verify `ImageWithFallback`.
- **Simulated API Errors**: Passing `?simulateError=true` (triggered via the *"Simulate API Error"* button on the listing page) returns HTTP `503` so the error banner and retry recovery flow can be demonstrated at any time.

---

## 7. Accessibility, Performance & PWA Highlights
- **WCAG AA Accessibility**:
  - Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), skip link (`.skip-link`), high-contrast text/badge tokens, and visible keyboard focus outlines (`:focus-visible`).
  - Form validation binds `aria-invalid`, `aria-describedby`, and `role="alert"` so screen readers announce errors immediately.
- **Performance & Code Splitting**:
  - All 6 page routes are lazy-loaded via `React.lazy` and `Suspense`, splitting the production build into small route chunks (`3.53 kB` – `10.14 kB` raw per page).
- **Progressive Web App (PWA)**:
  - Configured with `public/manifest.webmanifest` and `public/sw.js` to cache the app shell for offline resilience.

---

## 8. Testing & Build Verification

### 8.1 Automated Tests (Jest & React Testing Library)
Test suite: `src/__tests__/AppFlows.test.jsx` (`npm test`)

| Test Case | Flow Verified | Result |
| --- | --- | --- |
| Home page rendering | Hero, service packages, and Delhi hub links | Passed |
| Listing search, empty state & pagination | Page 2 navigation, `Dwarka Sector 12` empty state, filter reset | Passed |
| Error banner & retry recovery | Simulated `503` error alert and recovery on Retry | Passed |
| Multi-step booking form | Step 1 validation errors, 3-step progression, and `POST` confirmation (`SRV-9999`) | Passed |
| Advisor Admin status update | Inline `PATCH` status update from `Scheduled` to `Completed` | Passed |

**Summary:** `1 passed test suite, 5/5 tests passing`.

### 8.2 Production Build (`npm run build`)
Vite 8 production build completed cleanly in **1.24s** with zero errors, generating route-split chunks under `dist/assets/`.

---

## 9. Deployment Instructions
The repository includes `netlify.toml` and `vercel.json` with SPA fallback rewrites (`/* -> /index.html`):
1. Push the project folder to a GitHub repository.
2. Import the repository into **Netlify** or **Vercel** with build command `npm run build` and output directory `dist`.
3. Run a mobile Lighthouse audit on the deployed URL to verify Performance and Accessibility scores.

---

## 10. Conclusion
The **Rajdhani MotoCare** web application fulfills all functional, architectural, accessibility, and testing requirements for a modern Delhi two-wheeler dealership service portal. Combining Redux Toolkit for shared workshop state, MSW for realistic offline-capable API simulation, lazy-loaded routes, and automated Jest/RTL verification produces a maintainable, production-ready codebase.
