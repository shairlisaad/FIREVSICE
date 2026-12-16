# Creative Studio Intake

An internal broadcast and media production intake portal for scoping creative units, verifying asset readiness, calculating realistic turnaround timelines, and tracking production requests.

---

## 1. Purpose

Broadcast and promo production requests often get delayed when key inputs—such as Key Visuals (KV), location shoots, raw footage, or external promo editors—are missing or underestimated.

**Creative Studio Intake** solves this by:
- Standardizing creative briefs across 6 studio units (*Creative Copywriting*, *Graphic Design*, *Motion Design*, *OAP & Radio Ad*, *Audio Requirements*, and *Set Design*).
- Automatically calculating realistic working-day lead times based on selected units, shooting requirements, asset readiness, and external vendor usage.
- Locking earliest achievable delivery dates on a calendar so producers and creative leads align on expectations before kickoff.
- Persisting user profiles, saved drafts, and submitted briefs in **Firebase (Google Authentication & Cloud Firestore)** for real-time cross-session tracking.

---

## 2. How to Use

1. **Sign In**
   - Open the portal and click **Sign In with Google** to authenticate with your Google account.

2. **Step 1 — Select Creative Units**
   - Click one or more creative unit cards needed for your campaign.
   - The bottom bar automatically updates the base lead time from the longest selected unit.
   - Click **Save Draft** at any time to store your progress in Firestore, or click **Continue to Requirements**.

3. **Step 2 — Requirements & Readiness**
   - Enter your **Project Title** and **Programme / Drama Synopsis** (or toggle **Synopsis Not Ready Yet**).
   - Set **Shooting Involved**, **Raw Footage Availability**, and **Materials & Key Visual (KV) Availability**.
   - Fill out deliverables, music budget, moodboard/floorplan uploads, or notes for each active unit.
   - Watch the **Live Requirement Summary** sidebar update your estimated lead time in real time, then click **Calculate Realistic Timeline**.

4. **Step 3 — Smart Timeline**
   - Review the itemized **Lead Time Breakdown** showing how each factor contributes to the total working days.
   - Use the interactive calendar to select your target delivery date (dates earlier than the earliest realistic delivery date are locked automatically), then click **Review Complete Brief**.

5. **Step 4 — Final Brief Review**
   - Verify all requester details, selected units, readiness statuses, unit specs, and locked delivery date. Use any **Edit** button to jump back and adjust a section.
   - Click **Submit Creative Request** to log the brief.

6. **Confirmation & My Requests Dashboard**
   - After submission, you receive a confirmation banner with a unique request ID (e.g., `#CS-2026-084`) and locked delivery date.
   - Use **My Requests** in the top navigation bar to search briefs, filter by **All**, **Submitted**, or **In Production**, click any row to view full details or update status, or load sample briefs when starting with an empty workspace.

---

## 3. Link (URL)

- **Development Preview URL:** [https://ais-dev-bffjpjecfci5pv3pvpjtwm-992068930601.asia-northeast1.run.app](https://ais-dev-bffjpjecfci5pv3pvpjtwm-992068930601.asia-northeast1.run.app)
- **Shared App URL (active after publishing via Share in AI Studio):** [https://ais-pre-bffjpjecfci5pv3pvpjtwm-992068930601.asia-northeast1.run.app](https://ais-pre-bffjpjecfci5pv3pvpjtwm-992068930601.asia-northeast1.run.app)

---

## Tech Stack

- **React 19** & **TypeScript**
- **Vite** & **Tailwind CSS v4**
- **Firebase Authentication** (Google Sign-In) & **Cloud Firestore**
- **Material Symbols** & **Plus Jakarta Sans / DM Sans**

---

## Local Setup

Make sure **Node.js** (v18+) is installed, then run:

```bash
git clone <your-github-repo-url>
cd <your-repo-folder>
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Useful Scripts

- `npm run build` — Build production bundle into `dist/`
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
