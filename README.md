# 🚀 Startup Guru - AI-Powered Startup Idea Validator

[![Gemini](https://img.shields.io/badge/AI-Gemini%20Flash-blueviolet?style=for-the-badge&logo=google-gemini)](https://aistudio.google.com/)
[![Vite](https://img.shields.io/badge/Vite-5.0+-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![VanillaJS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CSS3](https://img.shields.io/badge/CSS-Glassmorphism-264DE4?style=for-the-badge&logo=css3)](https://www.w3.org/Style/CSS/)

**Startup Guru** is a premium, client-side web application designed to help founders, product managers, and builders instantly validate, refine, and plan their startup concepts using advanced Artificial Intelligence. 

Equipped with a futuristic glassmorphic dark-mode interface, the tool generates a comprehensive, multi-dimensional validation dashboard complete with viability scores, competitor matrices, strategic SWOT grids, and investor-style critique.

---

## ✨ Key Features

- 🎯 **Problem & Solution Assessment**: Rigorous analysis of core problem validity and solution effectiveness.
- 📊 **Viability Radar Scoring**: Interactive radial score progress and Radar chart breakdown (via Chart.js) across 5 core vectors: Market Fit, Build Feasibility, Unit Economics, Scalability, and Entry Barriers.
- 💀 **Investor-Style Roast**: A brutally honest, constructive VC-style critique of your concept to identify potential failure points early.
- 👥 **Target Audience Persona**: Detailed demographic profiles, behavioral traits, and buying triggers for your target user.
- ⚔️ **Competitor Landscape**: Strategic grid analyzing competitors' strengths, weaknesses, and your distinct advantages.
- 💰 **Monetization Blueprints**: Custom-tailored revenue models and pricing strategies based on your selected business model.
- 🗺️ **MVP Validation Roadmap**: An interactive timeline checklist outlining actionable steps for building, validating, and scaling the startup.
- 📢 **10-Slide Pitch Deck Generator**: Automated slide-by-slide copyable pitch text (Title, Problem, Solution, Market, Product, Competitors, Business Model, Go-To-Market, Milestones, Team Ask).
- 💾 **Local Validation History**: Automatically saves and loads previously validated ideas using browser `localStorage`.
- 🖨️ **PDF Export**: Clean, print-friendly layout styles allowing professional exports of your reports.

---

## 🛠️ Tech Stack & CDNs

- **HTML5 & CSS3**: Glassmorphism design system utilizing modern grid/flex configurations, glowing visual effects, and CSS animations.
- **JavaScript (ES6+)**: Handles browser routing, tab states, slides carousels, clipboard utility, and storage layers.
- **Official Google Gemini API**: Built-in integration for `gemini-2.5-flash` or `gemini-1.5-pro` directly from the browser.
- **Chart.js CDN**: Powers the viability vector radar chart.
- **Lucide Icons**: Styled vectors for consistent, sharp modern icon sets.

---

## 🚀 Quick Start

### Option 1: Live Local Server (Recommended)
Make sure you have [Node.js](https://nodejs.org/) installed, then:

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/TorjanDargon/Startup-Guru.git
   cd Startup-Guru
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Open the local server URL (e.g. `http://localhost:5173`) in your web browser.

### Option 2: Direct Execution (No Install)
Simply open the `index.html` file directly in any modern web browser to run the application immediately without installing dependencies.

---

## ⚙️ Configuring AI Engine Settings

Startup Guru provides two execution modes:

1. **Demo / Simulation Mode (Default)**:
   Out-of-the-box mode that generates highly customized, realistic mock validation metrics matching your selected industry, business model, and description. Perfect for testing layout actions instantly without configuring keys.
   
2. **Gemini Live AI Mode**:
   Click the **Demo Mode** status badge on the top-right header or click **API Configuration** in the sidebar. Enter your Gemini API Key (obtained from [Google AI Studio](https://aistudio.google.com/)) and save.
   *Note: Your API Key is stored safely in your local browser storage and is sent directly to Google's servers only.*

---
