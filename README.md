# Smart Reconciliation Visualizer (Match Minder)

## 📌 Overview
**Smart Reconciliation Visualizer** is a frontend-based web application built with **React, TypeScript, and Vite** that helps users reconcile two financial datasets such as **Purchase Register** and **Sales Register**.

The application allows users to upload two datasets, compares them using configurable matching logic, and visually highlights:
- Matching records
- Mismatched records with reasons
- Records missing from either dataset

The goal is to make financial discrepancies easy to identify through a clean, interactive dashboard.

This project was developed as part of a technical assignment for **WFYI Technology**.

---

## 🎯 Problem Statement
Organizations frequently work with multiple financial datasets that should align but often contain inconsistencies.  
This application solves that problem by:

- Comparing two datasets
- Detecting exact matches, mismatches, and missing entries
- Clearly explaining discrepancies
- Providing filters and search for quick analysis

---

## 🚀 Features
- Upload two datasets (CSV)
- Client-side parsing and normalization
- Intelligent reconciliation logic
- Classification of records:
  - ✅ Matched
  - ❌ Mismatched (with reasons)
  - ⚠️ Missing in Dataset A
  - ⚠️ Missing in Dataset B
- Summary cards with key metrics
- Color-coded result tables
- Interactive charts for visualization
- Search and filter functionality
- Responsive and clean UI

---

## 🛠️ Tech Stack

### Frontend
- React.js (with Hooks)
- TypeScript
- Vite
- Tailwind CSS
- Chart library (Recharts / Chart.js)

### Data Handling
- CSV file upload
- Client-side parsing and processing

### Deployment
- Vercel

---

## 🧠 Reconciliation Logic

### Matching Criteria
Records are compared using:
- **Invoice Number** (Primary Identifier)
- **Invoice Date**
- **Amount**

### Classification Rules
- **Matched**  
  All comparison fields match exactly in both datasets.

- **Mismatched**  
  Invoice Number matches, but one or more fields differ  
  (e.g., amount mismatch, date mismatch).

- **Missing in Dataset A**  
  Record exists in Dataset B but not in Dataset A.

- **Missing in Dataset B**  
  Record exists in Dataset A but not in Dataset B.

Each mismatched record includes a clear **reason for mismatch**.

---

## 📂 Project Structure
src/
├── components/
│ ├── ui/
│ ├── FileUpload.tsx
│ ├── Header.tsx
│ ├── NavLink.tsx
│ ├── ReconciliationCharts.tsx
│ ├── ResultsTable.tsx
│ └── SummaryCards.tsx
│
├── hooks/
├── pages/
├── types/
├── utils/
│
├── App.tsx
├── App.css
├── main.tsx
└── index.css

yaml
Copy code

---

## ▶️ How to Run the Application

### Prerequisites
- Node.js (v18 or above)
- npm or bun

### Install Dependencies
Using npm:
npm install

### Run the Application
npm run dev