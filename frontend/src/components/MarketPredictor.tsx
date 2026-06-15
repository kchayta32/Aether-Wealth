import React from "react";
import type { DetailedInsight } from "../api";
import { ComposedChart, Line, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from "recharts";
import { TrendingUp, AlertCircle, Calendar } from "lucide-react";

interface MarketPredictorProps {
  insight: DetailedInsight | null;
  loading: boolean;
}

export const MarketPredictor: React.FC<MarketPredictorProps> = ({
  insight,
  loading
}) => {
  if (loading) {
    return (
      <div className="glass-panel" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <div className="panel-header">
          <div className="panel-title">
            <TrendingUp size={20} />
            <span>Sub-Agent 2: Short-Term Market Predictor</span>
          </div>
        </div>
        <div className="panel-content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", minHeight: "350px" }}>
          <div className="loading-spinner" style={{ marginBottom: "16px" }}></div>
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Fetching historical prices and computing sentiment shifts...</div>
        </div>
      </div>
    );
  }

  if (!insight) {
    return (
      <div className="glass-panel" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <div className="panel-header">
          <div className="panel-title">
            <TrendingUp size={20} />
            <span>Sub-Agent 2: Short-Term Market Predictor</span>
          </div>
        </div>
        <div className="panel-content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", minHeight: "350px" }}>
          <AlertCircle size={32} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
          <div style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Select a country on the map to analyze index predictions</div>
        </div>
      </div>
    );
  }

  const { market } = insight;
  const { history, prediction } = market;

  // Build unified dataset for Recharts
  // Combine last close to establish the forecast start point
  const lastHistoryPoint = history[history.length - 1];
  
  const chartData = [
    ...history.map(h => ({
      date: h.date.substring(5), // Keep only MM-DD
      Historical: h.close,
      Projected: null as number | null,
      range: [h.close, h.close] as [number, number]
    })),
    // Link point
    {
      date: lastHistoryPoint.date.substring(5),
      Historical: lastHistoryPoint.close,
      Projected: lastHistoryPoint.close,
      range: [lastHistoryPoint.close, lastHistoryPoint.close] as [number, number]
    },
    ...prediction.forecast.map(f => ({
      date: f.date.substring(5),
      Historical: null as number | null,
      Projected: f.predicted,
      range: [f.lower, f.upper] as [number, number]
    }))
  ];

  const returnVal = prediction.predicted_return_7d;
  const isPositive = returnVal >= 0;

  return (
    <div className="glass-panel" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="panel-header">
        <div className="panel-title">
          <TrendingUp size={20} />
          <span>Sub-Agent 2: Short-Term Market Predictor ({prediction.index_name})</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <span className="badge badge-neutral" style={{ fontFamily: "var(--font-mono)" }}>{prediction.ticker}</span>
          <span className={`badge ${isPositive ? "badge-bullish" : "badge-bearish"}`}>
            7D Forecast: {isPositive ? "+" : ""}{returnVal}%
          </span>
        </div>
      </div>
      <div className="panel-content" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        
        {/* Pricing header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Latest Market Quote</span>
            <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
              {prediction.last_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Sentiment Shift Weight</span>
            <div className={`value-large ${prediction.sentiment_influence >= 0 ? "value-green" : "value-red"}`} style={{ fontSize: "1.2rem", fontWeight: 700 }}>
              {prediction.sentiment_influence >= 0 ? "+" : ""}{prediction.sentiment_influence.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Chart Panel */}
        <div style={{ height: "240px", width: "100%", position: "relative" }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <YAxis 
                stroke="var(--text-muted)" 
                fontSize={10} 
                tickLine={false}
                domain={['auto', 'auto']}
              />
              <Tooltip
                contentStyle={{ background: "rgba(17, 24, 39, 0.95)", border: "1px solid var(--border-color)", borderRadius: "8px" }}
                labelStyle={{ fontWeight: 600, color: "var(--text-primary)" }}
              />
              <Legend verticalAlign="top" height={36} iconType="plainline" />
              
              {/* Confidence Interval Shading */}
              <Area 
                name="95% Confidence Interval"
                type="monotone" 
                dataKey="range" 
                stroke="none" 
                fill="rgba(14, 165, 233, 0.08)" 
                legendType="rect"
              />
              
              {/* Historical prices */}
              <Line 
                name="Historical Trend"
                type="monotone" 
                dataKey="Historical" 
                stroke="var(--color-neutral)" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              
              {/* Projected forecast prices */}
              <Line 
                name="Projected Trend"
                type="monotone" 
                dataKey="Projected" 
                stroke="var(--color-primary)" 
                strokeDasharray="4 4"
                strokeWidth={2}
                dot={true}
              />
              
              {/* Reference vertical line for projection separation */}
              <ReferenceLine x={lastHistoryPoint.date.substring(5)} stroke="rgba(255, 255, 255, 0.15)" strokeDasharray="3 3" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Narrative interpretation */}
        <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-color)", borderRadius: "8px", padding: "12px 14px", display: "flex", gap: "10px" }}>
          <Calendar size={18} style={{ color: "var(--color-neutral)", flexShrink: 0, marginTop: "2px" }} />
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
            <strong>Predictive Model Report:</strong> {prediction.summary}
          </div>
        </div>

      </div>
    </div>
  );
};
