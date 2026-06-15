import React, { useState } from "react";
import type { PortfolioResult } from "../api";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { ShieldCheck, TrendingUp, BarChart3 } from "lucide-react";

interface PortfolioOptimizerProps {
  onOptimize: (capital: number, riskProfile: string) => void;
  result: PortfolioResult | null;
  loading: boolean;
}

const COLORS = {
  Stocks: "#10b981",       // emerald
  Crypto: "#8b5cf6",       // purple
  "Mutual Funds": "#0ea5e9", // sky blue
  Bonds: "#f59e0b"         // amber gold
};

export const PortfolioOptimizer: React.FC<PortfolioOptimizerProps> = ({
  onOptimize,
  result,
  loading
}) => {
  const [capital, setCapital] = useState<number>(100000);
  const [riskProfile, setRiskProfile] = useState<string>("Balanced");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (capital > 0) {
      onOptimize(capital, riskProfile);
    }
  };

  // Convert weights object to array for Recharts Pie
  const chartData = result
    ? Object.entries(result.weights)
        .filter(([, weight]) => weight > 0)
        .map(([name, weight]) => ({
          name,
          value: parseFloat((weight * 100).toFixed(2))
        }))
    : [];

  return (
    <div className="glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <ShieldCheck size={20} />
          <span>Sub-Agent 3: Portfolio Asset Optimizer</span>
        </div>
      </div>
      <div className="panel-content">
        <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "16px", alignItems: "end", marginBottom: "24px" }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Investment Capital (USD)</label>
            <input
              type="number"
              className="text-input"
              value={capital}
              onChange={(e) => setCapital(parseFloat(e.target.value) || 0)}
              min="100"
              required
            />
          </div>
          
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Risk Appetite Profile</label>
            <select
              className="select-input"
              value={riskProfile}
              onChange={(e) => setRiskProfile(e.target.value)}
            >
              <option value="Conservative">Conservative (Low Volatility / Bonds heavy)</option>
              <option value="Balanced">Balanced (Medium Volatility / Mixed Assets)</option>
              <option value="Aggressive">Aggressive (High Volatility / Crypto & Stocks heavy)</option>
            </select>
          </div>
          
          <button type="submit" className="btn-primary" disabled={loading} style={{ height: "46px" }}>
            {loading ? "Optimizing..." : "Calculate Allocation"}
          </button>
        </form>

        {loading && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
            <div className="loading-spinner" style={{ marginBottom: "16px" }}></div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Solving Mean-Variance Quadratic Programming...</div>
          </div>
        )}

        {!loading && !result && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px", border: "1px dashed rgba(255,255,255,0.05)", borderRadius: "8px" }}>
            <BarChart3 size={36} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
            <div style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Enter your capital parameters to view customized optimization</div>
          </div>
        )}

        {!loading && result && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            
            {/* Sentiment views adjustment info */}
            {result.sentiment_views && (
              <div style={{ padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: "8px", border: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                <strong style={{ color: "var(--text-primary)", display: "block", marginBottom: "8px" }}>
                  Active Sentiment Views (Aggregated from Sub-Agent 1)
                </strong>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
                  {Object.entries(result.sentiment_views).map(([asset, sent]) => (
                    <span key={asset} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      {asset}: 
                      <strong className={sent > 0.05 ? "value-green" : sent < -0.05 ? "value-red" : ""}>
                        {sent > 0 ? "+" : ""}{sent}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Main Stats Row */}
            <div className="grid-3" style={{ background: "rgba(0, 0, 0, 0.15)", padding: "16px", borderRadius: "12px" }}>
              <div className="value-display" style={{ borderRight: "1px solid var(--border-color)" }}>
                <span className="value-label">Expected Annual Return</span>
                <span className="value-large value-green">{(result.expected_return * 100).toFixed(1)}%</span>
              </div>
              <div className="value-display" style={{ borderRight: "1px solid var(--border-color)", paddingLeft: "12px" }}>
                <span className="value-label">Portfolio Volatility</span>
                <span className="value-large" style={{ color: result.expected_volatility > 0.15 ? "var(--color-gold)" : "var(--text-primary)" }}>{(result.expected_volatility * 100).toFixed(1)}%</span>
              </div>
              <div className="value-display" style={{ paddingLeft: "12px" }}>
                <span className="value-label">Sharpe Ratio</span>
                <span className="value-large" style={{ color: "var(--color-neutral)" }}>{result.sharpe_ratio.toFixed(2)}</span>
              </div>
            </div>

            {/* Chart and Table Section */}
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px", alignItems: "center" }}>
              <div style={{ height: "240px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {chartData.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number | string) => [`${value}%`, 'Weight']}
                      contentStyle={{ background: "rgba(17, 24, 39, 0.95)", border: "1px solid var(--border-color)", borderRadius: "8px" }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Asset Allocation Breakdown */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(result.weights).map(([asset, weight]) => {
                  if (weight <= 0.001) return null;
                  const color = COLORS[asset as keyof typeof COLORS];
                  const amount = result.cash_allocations[asset] || 0;
                  return (
                    <div key={asset} className="glass-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderLeft: `4px solid ${color}` }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{asset}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{(weight * 100).toFixed(1)}% weight</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Allocated Cash</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Narrative text */}
            <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", background: "rgba(139, 92, 246, 0.05)", border: "1px solid rgba(139, 92, 246, 0.15)", borderRadius: "8px", padding: "14px" }}>
              <TrendingUp size={18} style={{ color: "var(--color-primary)", flexShrink: 0, marginTop: "2px" }} />
              <div style={{ fontSize: "0.85rem", lineHeight: "1.45", color: "var(--text-secondary)" }}>
                <strong>Orchestrator Synthesis:</strong> {result.summary}
              </div>
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
};
