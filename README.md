# Global Stock Market Prediction & Multi-Asset Portfolio Optimization with Interactive Geospatial News Map

Welcome to **Aether Wealth**, a state-of-the-art Multi-Agent Web Application that fetches global financial news, performs AI-driven sentiment analysis, predicts short-term market trends, and optimizes wealth distribution across Stocks, Crypto, Mutual Funds, and Bonds using Modern Portfolio Theory (MPT).

---

## 🚀 Key Features & Agent Architecture

The application is orchestrated by a **Primary Agent (Orchestrator)** coordinating **4 specialized Sub-Agents** running concurrently:

1. **Sub-Agent 1 (News & GIS)**:
   - Periodically fetches financial news via RSS for major global centers (US, UK, Germany, Japan, China, India, Brazil, Australia).
   - Performs Sentiment Analysis (Bullish, Bearish, Neutral) on news headlines to establish a regional market sentiment score between `-1.0` and `+1.0`.
   - Links scores directly to geospatial map markers.
   
2. **Sub-Agent 2 (Market Predictor)**:
   - Fetches historical index quotes (S&P 500, FTSE 100, DAX, Nikkei 225, Shanghai Composite, SENSEX, IBOVESPA, S&P/ASX 200) via Yahoo Finance.
   - Combines historical prices with news sentiment scores to forecast 7-day index trends including a standard error volatility channel.

3. **Sub-Agent 3 (Portfolio Optimizer)**:
   - Formulates a Mean-Variance Optimization (MPT) model.
   - Solves for optimal capital allocation weights across **Stocks**, **Crypto**, **Mutual Funds**, and **Bonds** using SciPy quadratic solvers.
   - Sets boundaries according to the user's selected risk profile (Conservative, Balanced, Aggressive) and adjusts expected returns dynamically based on Sub-Agent 2's forecasts.

4. **Sub-Agent 4 (Global Fund Scraper)**:
   - Scrapes and processes public bank registry databases.
   - Recommends best-performing, high-rating mutual funds matching the optimized weights of Sub-Agent 3.

---

## 🛠️ Technology Stack

- **Frontend**: React (TypeScript), Vite, Leaflet.js (Interactive Dark Geospatial Mapping), Recharts (Fidelity Analytics).
- **Backend**: FastAPI (Python), Uvicorn, SciPy (SLSQP Optimization Solver), Pandas, NumPy, yfinance, requests (with custom browser User-Agent headers for robust direct chart queries).
- **Database**: Local SQLite Cache (prevents high API call costs and maintains offline high-fidelity fallback states).

---

## ⚙️ Quick Start

### Prerequisites
Make sure you have **Python 3.10+** and **Node.js 18+** installed.

### 1. Set Up and Run Backend
1. Open a terminal and navigate to the root directory.
2. Initialize and run the FastAPI server:
   ```bash
   cd backend
   python main.py
   ```
   The backend API will run on `http://127.0.0.1:8000`. On startup, it automatically seeds the local SQLite database (`financial_app.db`).

### 2. Set Up and Run Frontend
1. Open another terminal in the root directory.
2. Install npm dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Launch the dev server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

---

## 🔧 Windows Troubleshooting

If you encounter errors when running the application on Windows:

### 1. Path contains Ampersand (`&`) Error
If the path contains special characters like `&` (e.g. `Global Stock Market Prediction & Multi-Asset Portfolio Optimization...`), Windows command prompt may throw:
`'Multi-Asset' is not recognized as an internal or external command`

* **Solution**: Bypass npm script wrappers and execute Vite directly using Node:
  ```bash
  node node_modules/vite/bin/vite.js
  ```

### 2. PowerShell Script Execution Policy Blocked
If you see an error like `npx.ps1 / npm.ps1 cannot be loaded because running scripts is disabled on this system`:

* **Solution**: You can bypass it for the current terminal session by running under command prompt:
  ```bash
  cmd /c npm run dev
  ```
  Or change your PowerShell execution policy (requires Administrator privileges):
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```

---

## 📐 Mathematical Formulation: Portfolio Optimizer

Sub-Agent 3 optimizes the weights $w \in \mathbb{R}^4$ to maximize the Sharpe Ratio under user-risk boundaries:

$$\max_{w} \quad \frac{w^T \mu_{adj} - R_f}{\sqrt{w^T \Sigma w}}$$

Subject to:
- $\sum_{i} w_i = 1$ (Capital constraint)
- $w_{lower, i} \le w_i \le w_{upper, i}$ (Risk profile bounds)

### Bounds by Risk Profile
- **Conservative**: Bonds (50%-80%), Mutual Funds (10%-35%), Stocks (5%-20%), Crypto (0%-2%)
- **Balanced**: Bonds (15%-45%), Mutual Funds (15%-40%), Stocks (20%-50%), Crypto (2%-10%)
- **Aggressive**: Bonds (0%-15%), Mutual Funds (10%-30%), Stocks (40%-80%), Crypto (5%-30%)
