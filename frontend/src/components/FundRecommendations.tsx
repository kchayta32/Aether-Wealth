import React from "react";
import type { FundRecommendation } from "../api";
import { Award, Globe2, Star, Sparkles } from "lucide-react";

interface FundRecommendationsProps {
  recommendations: FundRecommendation[];
  loading: boolean;
}

const CATEGORY_COLORS = {
  Stocks: "rgba(16, 185, 129, 0.2)",
  Crypto: "rgba(139, 92, 246, 0.2)",
  "Mutual Funds": "rgba(14, 165, 233, 0.2)",
  Bonds: "rgba(245, 158, 11, 0.2)"
};

const BORDER_COLORS = {
  Stocks: "var(--color-bullish)",
  Crypto: "var(--color-primary)",
  "Mutual Funds": "var(--color-neutral)",
  Bonds: "var(--color-gold)"
};

export const FundRecommendations: React.FC<FundRecommendationsProps> = ({
  recommendations,
  loading
}) => {
  if (loading) {
    return (
      <div className="glass-panel">
        <div className="panel-header">
          <div className="panel-title">
            <Award size={20} />
            <span>Sub-Agent 4: Recommended Mutual Funds & Allocations</span>
          </div>
        </div>
        <div className="panel-content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "200px" }}>
          <div className="loading-spinner" style={{ marginBottom: "16px" }}></div>
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Scraping global banks and matching asset-weight thresholds...</div>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null; // Don't show anything if there are no recommendations yet
  }

  return (
    <div className="glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <Award size={20} />
          <span>Sub-Agent 4: Recommended Investment Vehicles</span>
        </div>
        <span className="badge badge-bullish" style={{ display: "flex", gap: "4px" }}>
          <Sparkles size={12} />
          <span>Scraped Bank Matching</span>
        </span>
      </div>
      <div className="panel-content">
        <div className="info-alert">
          Below are high-performing mutual funds, index trackers, and assets matching the allocation boundaries derived by **Sub-Agent 3 (Optimizer)**. Fund metrics are synchronized with global bank registries.
        </div>
        
        <div className="funds-grid">
          {recommendations.map((fund, idx) => {
            const borderCol = BORDER_COLORS[fund.category as keyof typeof BORDER_COLORS] || "rgba(255,255,255,0.08)";
            const bgGlow = CATEGORY_COLORS[fund.category as keyof typeof CATEGORY_COLORS] || "transparent";
            
            return (
              <div 
                key={`${fund.ticker}-${idx}`} 
                className="fund-card" 
                style={{ 
                  borderLeft: `4px solid ${borderCol}`,
                  boxShadow: `0 4px 15px -3px ${bgGlow}`
                }}
              >
                <div className="fund-header">
                  <div>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: 600, display: "block" }}>
                      {fund.category} ({fund.target_weight_percent}%)
                    </span>
                    <h4 className="fund-name" style={{ marginTop: "4px" }}>{fund.fund_name}</h4>
                  </div>
                  <span className="fund-ticker">{fund.ticker}</span>
                </div>
                
                <div className="fund-body">
                  <div className="fund-stat">
                    <span className="fund-stat-label">Provider</span>
                    <span className="fund-stat-val">{fund.provider}</span>
                  </div>
                  <div className="fund-stat">
                    <span className="fund-stat-label">Region</span>
                    <span className="fund-stat-val" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <Globe2 size={12} />
                      {fund.origin}
                    </span>
                  </div>
                  <div className="fund-stat" style={{ marginTop: "4px" }}>
                    <span className="fund-stat-label">1Y Return</span>
                    <span className="fund-stat-val value-green">{fund.perf_1y > 0 ? "+" : ""}{fund.perf_1y}%</span>
                  </div>
                  <div className="fund-stat" style={{ marginTop: "4px" }}>
                    <span className="fund-stat-label">Expense Ratio</span>
                    <span className="fund-stat-val">{fund.expense_ratio}%</span>
                  </div>
                </div>
                
                <div className="fund-footer">
                  <span>3Y Return: <strong className={fund.perf_3y >= 0 ? "value-green" : "value-red"}>{fund.perf_3y >= 0 ? "+" : ""}{fund.perf_3y}%</strong></span>
                  <div className="rating-stars" title={`Morningstar Rating: ${fund.rating} Stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        size={12} 
                        fill={i < fund.rating ? "var(--color-gold)" : "none"} 
                        stroke="var(--color-gold)" 
                        style={{ marginRight: "1px" }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
