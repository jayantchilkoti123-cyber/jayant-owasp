# 🏠 Roommate Hub — Chores, Tasks & Budget Tracker

A clean, modern CRUD web application designed for students and flatmates to effortlessly manage daily chores, task assignments, communal expenses, and debt settlements with Supabase.

---

## ✨ Features

- **🧹 Chores & Task Management (Full CRUD)**:
  - Create new chores with assignee, priority (Low/Medium/High), repeat frequency, and due dates.
  - 1-click status cycling (`Pending` ➔ `In Progress` ➔ `Completed`).
  - Search and filter by status or assigned roommate.
  - Delete or reassign chores with live updates.

- **🧾 Shared Expense & Bill Splitting (Full CRUD)**:
  - Log communal bills (Groceries, Utilities, Wi-Fi, Supplies, Rent).
  - Select payer and customize who is included in the split.
  - Automatic calculation of per-person shares.
  - Delete or review expense history with timestamp tags.

- **⚖️ Debt Matrix & "Who Owes Whom"**:
  - Live ledger calculating net balances (who gets money back vs. who owes).
  - Simplified pairwise debt settlement cards (e.g., *Ananya owes Aarav ₹250*).
  - 1-click **"Mark Settled"** to record payments and balance the books.
  - Native **Indian Rupee (`₹` / INR)** formatting across all ledger views.

- **⚡ Supabase Integration & Offline Fallback**:
  - Direct connection to Supabase Postgres DB using the official `@supabase/supabase-js` client.
  - Includes a 1-click **"Copy SQL Schema"** button in the DB settings modal.
  - Transparent **Local Storage Fallback**: Works out-of-the-box with realistic starter data even without Supabase credentials.

- **🎨 Crafted UI/UX**:
  - Pure Vanilla CSS design system with *Plus Jakarta Sans* typography.
  - Subtle borders, neutral slate palette, and responsive modals.
  - No generic AI cliches—built for real-world usability.

---

## 🚀 Quick Start

### 1. Launch the App Locally
The server is already running on **port 3000**. If you ever need to restart:
```bash
python -m http.server 3000 --directory "C:\Users\jayan\.gemini\antigravity-ide\scratch\roommate-hub"
```
Then open: **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🗄️ Setting Up Supabase (Optional)

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** tab in Supabase.
3. Paste and run the contents of [`schema.sql`](file:///C:/Users/jayan/.gemini/antigravity-ide/scratch/roommate-hub/schema.sql) (or click **"Copy SQL Schema"** directly from the in-app **DB Config** button).
4. In Roommate Hub, click **⚙️ DB Config** in the top bar.
5. Enter your `Project URL` and `Anon Public Key` from **Project Settings > API**.
6. Click **Save & Connect**! The indicator in the top navbar will turn green 🟢.
