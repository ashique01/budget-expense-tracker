Understood. You want **fully detailed, production-grade documentation**, and you want the **System Instructions** and **Brand Guidelines** written **separately**, not merged.

Below is a **clean, expanded, engineering-level version** you can directly drop into your `.md` project file.

---

# SYSTEM INSTRUCTIONS

## Weekly Budget Tracking App – Australia (Personal Use Only)

---

## 1. System Purpose

The system is designed to deliver a **minimal, private, offline-capable weekly budgeting tool** tailored specifically for an **individual user residing in Australia**, operating exclusively in **Australian Dollars (AUD)**.

The application must function as a **self-contained financial awareness tool**, not a banking, investment, or advisory platform.

Primary system outcomes:

* Enable accurate **weekly income vs expense tracking**
* Provide **instant visibility of remaining weekly balance**
* Maintain **full local data ownership**
* Operate **without mandatory internet connectivity**
* Deliver **fast, distraction-free interaction**

---

## 2. Guiding Architectural Principles

### 2.1 Offline-First by Default

All core financial operations must function **without network access**.

Required offline capabilities:

* Expense creation, editing, deletion
* Weekly balance calculation
* Historical week viewing
* Data persistence
* Chart rendering

Internet connectivity may only enhance **optional features**, never core functionality.

---

### 2.2 Single-User, Zero-Account Model

The system is **strictly personal**.

Therefore:

* No login system
* No cloud identity
* No multi-user support
* No shared budgeting
* No remote authentication

Security boundary = **user’s physical device**.

Optional enhancement:

* Local **PIN or biometric lock** protecting app entry.

---

### 2.3 Weekly Financial Framework (Australian Context)

All financial logic must align with **Australian weekly budgeting behavior**.

Rules:

* Week starts **Monday 00:00**
* Week ends **Sunday 23:59**
* Income is assigned **per week**, not per month
* Calculations must never mix weeks

Core formula:

```
Remaining Balance = Weekly Income − Sum of Weekly Expenses
```

This value must update **in real time** after any change.

---

### 2.4 Radical Simplicity Requirement

Every feature must pass the **simplicity test**:

> Can a first-time user add an expense within 5 seconds without instruction?

If not, redesign is mandatory.

---

## 3. Functional Requirements

### 3.1 Expense Management

The system must support:

* Add expense
* Edit expense
* Delete expense
* Assign predefined category
* Attach optional note
* Store precise decimal AUD value
* Timestamp per selected date

No hidden calculations allowed.

---

### 3.2 Category System

Default categories:

* Food
* Transport
* Rent
* Bills
* Study
* Health
* Miscellaneous

Future versions may allow **custom categories**, but MVP uses **fixed taxonomy** to reduce complexity.

---

### 3.3 Weekly Budget Control

System must:

* Allow manual **weekly income entry**
* Preserve **historical weeks immutably**
* Prevent arithmetic corruption
* Always display:

  * Total spent
  * Remaining balance
  * Category distribution

---

### 3.4 Data Export & Backup

User must be able to:

* Export **complete financial history as CSV**
* Perform **manual offline backup**
* Restore data locally (future phase)

No automatic cloud backup in MVP.

---

## 4. Non-Functional Requirements

### 4.1 Performance

Targets:

* Initial load time **< 2 seconds** on mid-range Android
* Expense save latency **< 100 ms**
* Smooth scrolling at **60 FPS**

No blocking network dependency permitted.

---

### 4.2 Reliability & Data Integrity

System must guarantee:

* No data loss on refresh or crash
* Atomic local storage writes
* Graceful recovery from corrupted records
* Backward compatibility with older saved data

---

### 4.3 Privacy & Compliance Mindset

Although personal-use only, system must follow **privacy-first engineering**:

* Zero analytics trackers
* Zero advertising SDKs
* Zero background data transmission
* All financial data remains **on device**

---

## 5. Approved Technology Stack

### Frontend

* React
* Tailwind CSS

### Data Layer

* IndexedDB (preferred) or LocalStorage (fallback)

### Visualization

* Recharts

### Deployment

* Progressive Web App (PWA)
* Optional Android APK via Trusted Web Activity

---

## 6. Explicit MVP Exclusions

The following are **intentionally forbidden** in version one:

* Backend servers
* Subscriptions or payments
* Bank API integrations
* Financial advice automation
* Multi-device sync

Purpose: **protect simplicity and privacy**.

---

## 7. Post-MVP Evolution Path

Future capabilities may include:

* Multi-week analytics dashboard
* Savings prediction engine
* Australian bank CSV import
* AI expense categorization
* Optional encrypted cloud sync

All must **retain offline usability**.

---

## 8. System Acceptance Criteria

The system is considered successful when:

* Weekly tracking works without crash
* Calculations remain mathematically accurate
* App functions fully offline
* Data export succeeds
* Android APK installs and runs locally

---


