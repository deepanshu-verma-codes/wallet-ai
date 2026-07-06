# WalletAI 🚀

WalletAI is a premium, AI-powered personal finance and expense tracking application. It features smart receipt scanning utilizing Google Gemini, an immersive "million-dollar" gradient-based UI, offline-first transaction support, and a robust Node.js/Express backend.

## 📸 Overview

<p align="center">
  <img src="./docs/images/wallet_ai_dashboard_1783352011732.jpg" width="400" alt="WalletAI Dashboard" />
  <img src="./docs/images/wallet_ai_scanner_1783352024122.jpg" width="400" alt="WalletAI AI Receipt Scanner" />
</p>

## ✨ Features

- **🧠 AI Receipt Scanner:** Instantly extract merchants, totals, line items, and categories from your receipts using Google Gemini AI.
- **🎨 Premium Gradient UI:** Beautiful, edge-to-edge curved gradients (Neon Cyan-to-Purple) across all primary screens.
- **📱 Offline-First Architecture:** Add transactions anytime. The app stores them locally and syncs with the backend automatically when online.
- **📊 Smart Dashboard:** Dynamic visual charts breaking down your monthly expenses.
- **🔐 Secure Authentication:** JWT-based user authentication.
- **💱 Multi-Currency Support:** Dynamically switch and calculate expenses in USD, EUR, GBP, INR, and JPY.

## 🛠 Tech Stack

**Mobile Frontend:**
- React Native (Expo)
- TypeScript
- Zustand (State Management)
- React Navigation
- Expo Image Picker & Camera

**Backend API:**
- Node.js & Express
- MongoDB & Mongoose
- JSON Web Tokens (JWT)
- Google Generative AI (Gemini) API

## 🚀 Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
# Create a .env file with PORT, MONGODB_URI, JWT_SECRET, and GEMINI_API_KEY
npm run dev
```

### 2. Mobile App Setup
```bash
cd mobile
npm install
npx expo start
```
