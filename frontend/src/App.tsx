import { useState, useEffect } from "react";
import { fetchMapData, fetchCountryInsight, optimizePortfolio } from "./api";
import type { MapCountryInsight, DetailedInsight, PortfolioResult } from "./api";
import { MapDashboard } from "./components/MapDashboard";
import { PortfolioOptimizer } from "./components/PortfolioOptimizer";
import { MarketPredictor } from "./components/MarketPredictor";
import { FundRecommendations } from "./components/FundRecommendations";
import { BangkokBankAdvisor } from "./components/BangkokBankAdvisor";
import { Activity, Landmark, Newspaper, RefreshCw, ShieldAlert } from "lucide-react";

function App() {
  const [mapData, setMapData] = useState<MapCountryInsight[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>("US");
  const [insight, setInsight] = useState<DetailedInsight | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioResult | null>(null);
  
  const [mapLoading, setMapLoading] = useState<boolean>(true);
  const [insightLoading, setInsightLoading] = useState<boolean>(false);
  const [optimizerLoading, setOptimizerLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"global" | "bbl">("global");

  const handleSelectCountry = async (country: string) => {
    try {
      setSelectedCountry(country);
      setInsightLoading(true);
      setError(null);
      const data = await fetchCountryInsight(country);
      setInsight(data);
      setInsightLoading(false);
    } catch (err: unknown) {
      console.error(`Error loading insight for ${country}:`, err);
      setError(`Failed to retrieve deep data for ${country}. Utilizing cached fallback reports.`);
      setInsightLoading(false);
    }
  };

  // Initialize: Load map nodes and pre-fetch US insight
  useEffect(() => {
    async function init() {
      try {
        setMapLoading(true);
        const data = await fetchMapData();
        setMapData(data);
        setMapLoading(false);
        
        // Fetch default US insight
        handleSelectCountry("US");
      } catch (err: unknown) {
        console.error("Initialization error:", err);
        setError("Unable to connect to the backend server. Please verify FastAPI is running at http://127.0.0.1:8000");
        setMapLoading(false);
      }
    }
    init();
  }, []);

  const handleOptimize = async (capital: number, riskProfile: string) => {
    try {
      setOptimizerLoading(true);
      setError(null);
      const result = await optimizePortfolio(capital, riskProfile);
      setPortfolio(result);
      setOptimizerLoading(false);
    } catch (err: unknown) {
      console.error("Optimization error:", err);
      setError("Asset optimization engine encountered a pricing matrix computational error.");
      setOptimizerLoading(false);
    }
  };

  const handleRefreshMap = async () => {
    try {
      setMapLoading(true);
      setError(null);
      const data = await fetchMapData();
      setMapData(data);
      setMapLoading(false);
      if (selectedCountry) {
        handleSelectCountry(selectedCountry);
      }
    } catch {
      setError("Failed to refresh map layer.");
      setMapLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Premium Dashboard Header */}
      <header className="header glass-panel">
        <div className="logo-container">
          <div className="logo-icon">Ω</div>
          <div>
            <h1 className="title-glow">AETHER WEALTH</h1>
            <span className="subtitle">Global Multi-Agent Stock Prediction & Portfolio Optimizer</span>
          </div>
        </div>
        
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "12px", fontSize: "0.8rem", color: "var(--text-secondary)", paddingRight: "16px", borderRight: "1px solid var(--border-color)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Activity size={14} className="value-green" /> 
              GIS Agent: Active
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Landmark size={14} style={{ color: "var(--color-primary)" }} /> 
              Optimizer: Ready
            </span>
          </div>
          
          <button className="btn-primary" onClick={handleRefreshMap} disabled={mapLoading} style={{ padding: "8px 14px", fontSize: "0.8rem", background: "rgba(255,255,255,0.05)", color: "var(--text-primary)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "none" }}>
            <RefreshCw size={14} style={{ marginRight: "4px" }} className={mapLoading ? "loading-spinner" : ""} />
            Refresh Signals
          </button>
        </div>
      </header>

      {/* Global Error Banner */}
      {error && (
        <div className="glass-panel" style={{ borderLeft: "4px solid var(--color-bearish)", padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px", background: "rgba(244,63,94,0.06)" }}>
          <ShieldAlert size={20} style={{ color: "var(--color-bearish)" }} />
          <div style={{ fontSize: "0.9rem", color: "var(--text-primary)" }}>{error}</div>
        </div>
      )}

      {/* Tab Swapping Header Panel */}
      <div className="tabs-container glass-panel" style={{ display: "flex", gap: "12px", padding: "12px 16px", marginBottom: "24px", background: "rgba(0,0,0,0.15)", borderRadius: "10px", border: "1px solid var(--border-color)", flexWrap: "wrap" }}>
        <button 
          onClick={() => setActiveTab("global")} 
          className={`tab-btn ${activeTab === "global" ? "active" : ""}`}
          style={{
            padding: "8px 16px",
            fontSize: "0.85rem",
            fontWeight: 600,
            borderRadius: "6px",
            background: activeTab === "global" ? "linear-gradient(135deg, var(--color-primary) 0%, rgba(139, 92, 246, 0.4) 100%)" : "transparent",
            color: activeTab === "global" ? "#fff" : "var(--text-secondary)",
            border: activeTab === "global" ? "1px solid var(--color-primary)" : "1px solid transparent",
            cursor: "pointer",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: activeTab === "global" ? "0 0 10px rgba(139, 92, 246, 0.25)" : "none"
          }}
        >
          <Activity size={14} />
          Global Multi-Asset Dashboard
        </button>
        <button 
          onClick={() => setActiveTab("bbl")} 
          className={`tab-btn ${activeTab === "bbl" ? "active" : ""}`}
          style={{
            padding: "8px 16px",
            fontSize: "0.85rem",
            fontWeight: 600,
            borderRadius: "6px",
            background: activeTab === "bbl" ? "linear-gradient(135deg, #0056B3 0%, #002D62 100%)" : "transparent",
            color: activeTab === "bbl" ? "#fff" : "var(--text-secondary)",
            border: activeTab === "bbl" ? "1px solid #0056B3" : "1px solid transparent",
            cursor: "pointer",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: activeTab === "bbl" ? "0 0 10px rgba(0, 86, 179, 0.3)" : "none"
          }}
        >
          <Landmark size={14} />
          ระบบช่วยตัดสินใจลงทุน ธนาคารกรุงเทพ (Bangkok Bank Wealth Advisor)
        </button>
      </div>

      {activeTab === "global" ? (
        /* Main Grid Section */
        <main className="dashboard-grid">
          
          {/* Left Hand Column: Map & Optimizer */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* GIS Interactive map */}
          <div style={{ height: "550px" }}>
            <MapDashboard 
              mapData={mapData} 
              selectedCountry={selectedCountry} 
              onSelectCountry={handleSelectCountry}
              loading={mapLoading}
            />
          </div>
          
          {/* Asset Optimizer Controls & Weights Pie Chart */}
          <PortfolioOptimizer 
            onOptimize={handleOptimize} 
            result={portfolio} 
            loading={optimizerLoading}
          />
          
        </div>

        {/* Right Hand Column: Country Insights & Predictor */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Short-Term Market Predictor chart */}
          <MarketPredictor 
            insight={insight} 
            loading={insightLoading}
          />

          {/* Sentiment News Listing */}
          <div className="glass-panel" style={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
            <div className="panel-header">
              <div className="panel-title">
                <Newspaper size={20} />
                <span>Financial News Sentiment (Sub-Agent 1)</span>
              </div>
              {insight && (
                <span className="badge badge-neutral" style={{ textTransform: "none" }}>
                  {insight.country_name} Index
                </span>
              )}
            </div>
            <div className="panel-content" style={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
              {insightLoading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", minHeight: "250px" }}>
                  <div className="loading-spinner" style={{ marginBottom: "16px" }}></div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Aggregating news RSS feeds and scoring headlines...</div>
                </div>
              )}
              
              {!insightLoading && !insight && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", minHeight: "250px" }}>
                  <Newspaper size={30} style={{ color: "var(--text-muted)", marginBottom: "10px" }} />
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Select a region on the map to display sentiment streams</div>
                </div>
              )}

              {!insightLoading && insight && (
                <div className="news-list" style={{ flexGrow: 1 }}>
                  {insight.news.map((item, idx) => {
                    const isBull = item.sentiment > 0.15;
                    const isBear = item.sentiment < -0.15;
                    return (
                      <div key={idx} className="news-item">
                        <div className="news-meta">
                          <span className={`badge ${isBull ? "badge-bullish" : isBear ? "badge-bearish" : "badge-neutral"}`}>
                            {item.sentiment > 0 ? "+" : ""}{item.sentiment.toFixed(2)} {item.sentiment_label}
                          </span>
                          <span className="news-date">{item.published}</span>
                        </div>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="news-title">
                          {item.title}
                        </a>
                        <p className="news-desc">{item.summary}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          
        </div>

          {/* Bottom Full-Width Panel: Mutual Fund matching recommendations */}
          {portfolio && (
            <div className="full-width-section">
              <FundRecommendations 
                recommendations={portfolio.recommendations} 
                loading={optimizerLoading}
              />
            </div>
          )}

        </main>
      ) : (
        <div className="full-width-section">
          <BangkokBankAdvisor />
        </div>
      )}

      {/* Footer */}
      <footer style={{ marginTop: "24px", padding: "16px 0", borderTop: "1px solid var(--border-color)", textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)" }}>
        Aether Wealth Dashboard • Designed for Global Market Analytics and Asset Balancing • System running locally with zero latency caching.
      </footer>
    </div>
  );
}

export default App;
