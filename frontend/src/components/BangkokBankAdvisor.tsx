import React, { useState, useEffect } from "react";
import { 
  fetchBBLNews, 
  recommendBBLPortfolio
} from "../api";
import type { 
  BBLNewsArticle, 
  BBLRecommendResult
} from "../api";
import { 
  TrendingUp, 
  ShieldAlert, 
  Smartphone, 
  Building, 
  RefreshCw, 
  BookOpen, 
  CheckCircle,
  Layers,
  Award
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface BangkokBankAdvisorProps {
  defaultCapital?: number;
  defaultRisk?: string;
}

const BBL_COLORS = {
  "Mutual Funds": "#0056B3",           // BBL Blue
  "Bonds & Debentures": "#F39C12",      // Amber Gold
  "Equities & Derivatives": "#16A085",  // Teal
  "Alternative Investments": "#8E44AD", // Purple
  "Special Fixed Deposits": "#27AE60"   // Emerald Green
};

export const BangkokBankAdvisor: React.FC<BangkokBankAdvisorProps> = ({
  defaultCapital = 500000,
  defaultRisk = "Balanced"
}) => {
  const [lang, setLang] = useState<"th" | "en">("th");
  const [capital, setCapital] = useState<number>(defaultCapital);
  const [riskProfile, setRiskProfile] = useState<string>(defaultRisk);
  
  const [newsList, setNewsList] = useState<BBLNewsArticle[]>([]);
  const [selectedNewsIds, setSelectedNewsIds] = useState<number[]>([]);
  const [recommendation, setRecommendation] = useState<BBLRecommendResult | null>(null);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [newsLoading, setNewsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [activeChannelTab, setActiveChannelTab] = useState<"all" | "mobile" | "branch">("all");
  const [activeNewsGroupTab, setActiveNewsGroupTab] = useState<string>("All");

  // Load news streams on mount
  useEffect(() => {
    async function loadNews() {
      try {
        setNewsLoading(true);
        const data = await fetchBBLNews();
        setNewsList(data);
        // Default select all news articles to simulate active market conditions
        setSelectedNewsIds(data.map((_, i) => i));
        setNewsLoading(false);
      } catch (err: unknown) {
        console.error("BBL news fetch error:", err);
        setError("ไม่สามารถดึงข้อมูลข่าวสารการลงทุนได้ในขณะนี้");
        setNewsLoading(false);
      }
    }
    loadNews();
  }, []);

  // Recalculate recommendation whenever capital, risk, or selected news updates
  useEffect(() => {
    async function getRecommendation() {
      if (capital <= 0) return;
      try {
        setLoading(true);
        const activeNews = newsList.filter((_, idx) => selectedNewsIds.includes(idx));
        const result = await recommendBBLPortfolio(capital, riskProfile, activeNews);
        setRecommendation(result);
        setLoading(false);
      } catch (err: unknown) {
        console.error("BBL recommend error:", err);
        setError("ระบบคำนวณสัดส่วนพอร์ตการลงทุนขัดข้อง");
        setLoading(false);
      }
    }
    getRecommendation();
  }, [capital, riskProfile, newsList, selectedNewsIds]);

  const handleRefreshNews = async () => {
    try {
      setNewsLoading(true);
      setError(null);
      const data = await fetchBBLNews();
      setNewsList(data);
      setSelectedNewsIds(data.map((_, i) => i));
      setNewsLoading(false);
    } catch {
      setError("ไม่สามารถรีเฟรชข่าวสารได้");
      setNewsLoading(false);
    }
  };

  const handleToggleNews = (idx: number) => {
    if (selectedNewsIds.includes(idx)) {
      setSelectedNewsIds(selectedNewsIds.filter(id => id !== idx));
    } else {
      setSelectedNewsIds([...selectedNewsIds, idx]);
    }
  };

  const handleSelectAllNews = () => {
    setSelectedNewsIds(newsList.map((_, i) => i));
  };

  const handleClearAllNews = () => {
    setSelectedNewsIds([]);
  };

  const getRiskLabel = (level: number) => {
    if (level <= 2) return lang === "th" ? "เสี่ยงต่ำ" : "Low Risk";
    if (level <= 5) return lang === "th" ? "เสี่ยงปานกลาง" : "Moderate Risk";
    return lang === "th" ? "เสี่ยงสูง" : "High Risk";
  };

  const getRiskClass = (level: number) => {
    if (level <= 2) return "badge-bullish";
    if (level <= 5) return "badge-neutral";
    return "badge-bearish";
  };

  // Convert weights object for chart
  const chartData = recommendation
    ? recommendation.allocations.map(alloc => ({
        name: alloc.group_name,
        value: parseFloat((alloc.target_weight * 100).toFixed(2))
      }))
    : [];

  return (
    <div className="glass-panel" style={{ padding: "24px", marginTop: "24px" }} id="bbl-advisor-section">
      {/* Advisor Header with Brand colors */}
      <div className="panel-header" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "16px", marginBottom: "20px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ 
            width: "42px", 
            height: "42px", 
            borderRadius: "8px", 
            background: "linear-gradient(135deg, #0056B3 0%, #002D62 100%)", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            boxShadow: "0 0 15px rgba(0, 86, 179, 0.4)",
            fontWeight: 800,
            fontSize: "1.3rem",
            color: "#fff"
          }}>
            B
          </div>
          <div>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 700, background: "linear-gradient(90deg, #ffffff, #00aaee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              {lang === "th" ? "ระบบช่วยตัดสินใจลงทุน ธนาคารกรุงเทพ" : "Bangkok Bank Investment Decision Support"}
            </h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "2px" }}>
              {lang === "th" ? "วิเคราะห์ 5 ผลิตภัณฑ์หลัก ผสานทิศทางข่าวสาร 4 มิติ (News-driven Investing)" : "Analyzing 5 core products based on 4 news-driven investment paradigms"}
            </p>
          </div>
        </div>
        
        {/* Language & Action Controls */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div className="glass-panel" style={{ display: "inline-flex", padding: "4px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "rgba(0,0,0,0.2)" }}>
            <button 
              onClick={() => setLang("th")} 
              style={{ 
                padding: "4px 10px", 
                fontSize: "0.75rem", 
                borderRadius: "6px", 
                background: lang === "th" ? "var(--color-primary)" : "transparent",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontWeight: 600
              }}
            >
              TH
            </button>
            <button 
              onClick={() => setLang("en")} 
              style={{ 
                padding: "4px 10px", 
                fontSize: "0.75rem", 
                borderRadius: "6px", 
                background: lang === "en" ? "var(--color-primary)" : "transparent",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontWeight: 600
              }}
            >
              EN
            </button>
          </div>
          
          <button 
            className="btn-primary" 
            onClick={handleRefreshNews} 
            disabled={newsLoading} 
            style={{ 
              padding: "6px 12px", 
              fontSize: "0.75rem", 
              background: "rgba(0, 86, 179, 0.15)", 
              border: "1px solid rgba(0, 86, 179, 0.3)", 
              color: "#00eeff",
              boxShadow: "none"
            }}
          >
            <RefreshCw size={12} style={{ marginRight: "4px" }} className={newsLoading ? "loading-spinner" : ""} />
            {lang === "th" ? "อัปเดตข่าวสาร" : "Refresh News"}
          </button>
        </div>
      </div>

      {error && (
        <div className="info-alert" style={{ background: "rgba(244, 63, 94, 0.08)", borderLeft: "4px solid var(--color-bearish)", color: "#fff", marginBottom: "20px" }}>
          <ShieldAlert size={16} style={{ marginRight: "8px", color: "var(--color-bearish)" }} />
          {error}
        </div>
      )}

      {/* Main Container Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px" }} className="bbl-grid-main">
        
        {/* Left Side: Parameters, News Selection and Recommendations */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* User Parameters */}
          <div className="glass-card" style={{ padding: "16px", background: "rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Layers size={16} style={{ color: "#00aaff" }} />
              <span>{lang === "th" ? "ระบุเป้าหมายการลงทุนของท่าน" : "Configure Your Investment Profile"}</span>
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "20px" }} className="bbl-parameters">
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" style={{ fontSize: "0.75rem" }}>
                  {lang === "th" ? "เงินลงทุนหลัก (บาท)" : "Investment Capital (THB)"}
                </label>
                <input
                  type="number"
                  className="text-input"
                  value={capital}
                  onChange={(e) => setCapital(parseFloat(e.target.value) || 0)}
                  min="1000"
                  step="5000"
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.1)" }}
                />
                <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                  {capital > 0 ? `฿${capital.toLocaleString()}` : ""}
                </span>
              </div>
              
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" style={{ fontSize: "0.75rem" }}>
                  {lang === "th" ? "ระดับความเสี่ยงที่ยอมรับได้" : "Risk Tolerance Level"}
                </label>
                <select
                  className="select-input"
                  value={riskProfile}
                  onChange={(e) => setRiskProfile(e.target.value)}
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <option value="Conservative">{lang === "th" ? "ความเสี่ยงต่ำ (Conservative)" : "Conservative (Low Risk)"}</option>
                  <option value="Balanced">{lang === "th" ? "ความเสี่ยงปานกลาง (Balanced)" : "Balanced (Moderate Risk)"}</option>
                  <option value="Aggressive">{lang === "th" ? "ความเสี่ยงสูง (Aggressive)" : "Aggressive (High Risk / Return)"}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive News-driven Selection */}
          <div className="glass-card" style={{ padding: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
                <TrendingUp size={16} style={{ color: "#2ecc71" }} />
                <span>{lang === "th" ? "กรองข่าวสารวิเคราะห์ผลกระทบรายผลิตภัณฑ์" : "News-driven Sentiment Analysis (Check to apply)"}</span>
              </h3>
              <div style={{ display: "flex", gap: "6px" }}>
                <button onClick={handleSelectAllNews} style={{ padding: "2px 6px", fontSize: "0.65rem", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-color)", borderRadius: "4px", color: "var(--text-secondary)", cursor: "pointer" }}>
                  {lang === "th" ? "เลือกทั้งหมด" : "Select All"}
                </button>
                <button onClick={handleClearAllNews} style={{ padding: "2px 6px", fontSize: "0.65rem", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-color)", borderRadius: "4px", color: "var(--text-secondary)", cursor: "pointer" }}>
                  {lang === "th" ? "ล้างทั้งหมด" : "Clear All"}
                </button>
              </div>
            </div>

            <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "12px" }}>
              {lang === "th" ? "เลือกข่าวสารด้านล่างที่เกิดขึ้นจริงในตลาด เพื่อให้ระบบปรับสัดส่วนผลิตภัณฑ์การลงทุนของธนาคารกรุงเทพโดยอัตโนมัติ" : "Select market news below to trigger automatic rebalancing of Bangkok Bank products based on sentiment trends."}
            </p>

            {/* News category selection filter */}
            <div style={{ display: "flex", gap: "6px", marginBottom: "12px", overflowX: "auto", paddingBottom: "4px" }}>
              {["All", "Macroeconomics", "Sector & Industry News", "Corporate News", "Geopolitics & Global Events"].map((group) => {
                const isSelected = activeNewsGroupTab === group;
                return (
                  <button
                    key={group}
                    onClick={() => setActiveNewsGroupTab(group)}
                    style={{
                      padding: "4px 8px",
                      fontSize: "0.65rem",
                      borderRadius: "6px",
                      background: isSelected ? "var(--color-primary)" : "rgba(255,255,255,0.03)",
                      color: isSelected ? "#fff" : "var(--text-secondary)",
                      border: "1px solid " + (isSelected ? "var(--color-primary)" : "rgba(255,255,255,0.08)"),
                      cursor: "pointer",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {group === "All" ? (lang === "th" ? "ทั้งหมด" : "All") : (lang === "th" ? (group === "Macroeconomics" ? "มหภาค" : group === "Sector & Industry News" ? "อุตสาหกรรม" : group === "Corporate News" ? "งบ/บริษัท" : "ภูมิรัฐศาสตร์") : group)}
                  </button>
                );
              })}
            </div>

            <div className="bbl-news-container" style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "280px", overflowY: "auto", paddingRight: "4px" }}>
              {newsLoading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "20px" }}>
                  <div className="loading-spinner" style={{ width: "24px", height: "24px" }}></div>
                </div>
              )}
              {!newsLoading && newsList.length === 0 && (
                <div style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)", padding: "16px" }}>
                  {lang === "th" ? "ไม่มีข่าวสารสำหรับการจำลอง" : "No news articles found."}
                </div>
              )}
              {!newsLoading && newsList.filter(n => activeNewsGroupTab === "All" || n.group === activeNewsGroupTab).map((news, idx) => {
                const originalIndex = newsList.findIndex(n => n.title_en === news.title_en);
                const isChecked = selectedNewsIds.includes(originalIndex);
                const isBull = news.sentiment > 0.15;
                const isBear = news.sentiment < -0.15;
                return (
                  <div 
                    key={idx} 
                    onClick={() => handleToggleNews(originalIndex)}
                    style={{ 
                      display: "flex", 
                      alignItems: "flex-start", 
                      gap: "10px", 
                      padding: "10px", 
                      background: isChecked ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.01)",
                      borderRadius: "6px",
                      border: `1px solid ${isChecked ? "rgba(0, 86, 179, 0.4)" : "rgba(255,255,255,0.05)"}`,
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                    className="bbl-news-card-hover"
                  >
                    <input 
                      type="checkbox" 
                      checked={isChecked}
                      onChange={() => {}} // handled by div click
                      style={{ marginTop: "4px", pointerEvents: "none" }}
                    />
                    <div style={{ flexGrow: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                        <span style={{ fontSize: "0.6rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                          {news.source} • {lang === "th" ? (news.group === "Macroeconomics" ? "เศรษฐกิจมหภาค" : news.group === "Sector & Industry News" ? "รายอุตสาหกรรม" : news.group === "Corporate News" ? "บริษัท/ผลประกอบการ" : "ภูมิรัฐศาสตร์โลก") : news.group}
                        </span>
                        <span className={`badge ${isBull ? "badge-bullish" : isBear ? "badge-bearish" : "badge-neutral"}`} style={{ fontSize: "0.6rem", padding: "2px 6px" }}>
                          {news.sentiment > 0 ? "+" : ""}{news.sentiment.toFixed(2)}
                        </span>
                      </div>
                      <h4 style={{ fontSize: "0.8rem", fontWeight: 600, marginTop: "4px", color: isChecked ? "#fff" : "var(--text-secondary)" }}>
                        {lang === "th" ? news.title_th : news.title_en}
                      </h4>
                      <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "3px" }}>
                        {lang === "th" ? news.summary_th : news.summary_en}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic Advisor Insights / Tips */}
          {recommendation && recommendation.advice_cards && recommendation.advice_cards.length > 0 && (
            <div className="glass-card" style={{ padding: "16px", background: "rgba(0, 86, 179, 0.04)", border: "1px solid rgba(0, 86, 179, 0.15)" }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px", color: "#00aaff" }}>
                <Award size={16} />
                <span>{lang === "th" ? "คำแนะนำเชิงกลยุทธ์จาก AI Advisor" : "AI Advisor Strategic Analysis"}</span>
              </h3>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {recommendation.advice_cards.map((card, idx) => (
                  <div key={idx} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                    <CheckCircle size={14} style={{ color: "#2ecc71", flexShrink: 0, marginTop: "2px" }} />
                    <div>
                      <strong style={{ fontSize: "0.8rem", color: "#fff", display: "block" }}>
                        {lang === "th" ? card.title_th : card.title_en}
                      </strong>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px", lineHeight: "1.4" }}>
                        {lang === "th" ? card.content_th : card.content_en}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Donut Allocation & Bangkok Bank Products List */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Donut Chart and Expected Returns */}
          <div className="glass-card" style={{ padding: "16px", background: "rgba(0,0,0,0.1)" }}>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Layers size={16} style={{ color: "#2ecc71" }} />
              <span>{lang === "th" ? "สัดส่วนพอร์ตสินทรัพย์แนะนำ" : "Target Asset Allocation Portfolio"}</span>
            </h3>

            {loading && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "200px" }}>
                <div className="loading-spinner"></div>
              </div>
            )}

            {!loading && recommendation && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Expected Return Banner */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(0,0,0,0.2)", padding: "10px 16px", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
                  <div>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                      {lang === "th" ? "อัตราผลตอบแทนคาดการณ์เฉลี่ยพอร์ต" : "Expected Portfolio Return"}
                    </span>
                    <h4 style={{ fontSize: "1.3rem", fontWeight: 700, color: "#2ecc71", margin: 0 }}>
                      ~{recommendation.expected_return}% <span style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--text-secondary)" }}>p.a.</span>
                    </h4>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                      {lang === "th" ? "ระดับความเสี่ยงพอร์ต" : "Portfolio Risk"}
                    </span>
                    <span className={`badge ${riskProfile === "Conservative" ? "badge-bullish" : riskProfile === "Balanced" ? "badge-neutral" : "badge-bearish"}`} style={{ display: "block", marginTop: "2px", fontSize: "0.75rem", padding: "3px 8px" }}>
                      {lang === "th" ? (riskProfile === "Conservative" ? "เสี่ยงต่ำ" : riskProfile === "Balanced" ? "เสี่ยงปานกลาง" : "เสี่ยงสูง") : riskProfile}
                    </span>
                  </div>
                </div>

                {/* Donut Chart */}
                <div style={{ height: "180px", position: "relative" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {chartData.map((entry) => (
                          <Cell key={`cell-${entry.name}`} fill={BBL_COLORS[entry.name as keyof typeof BBL_COLORS]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number | string) => [`${value}%`, lang === "th" ? "น้ำหนัก" : "Weight"]}
                        contentStyle={{ background: "rgba(17, 24, 39, 0.95)", border: "1px solid var(--border-color)", borderRadius: "8px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
                    <span style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>฿{Math.round(capital/1000)}k</span>
                    <span style={{ fontSize: "0.6rem", display: "block", color: "var(--text-muted)" }}>{lang === "th" ? "รวมเงินลงทุน" : "Capital"}</span>
                  </div>
                </div>

                {/* Custom Legend */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {recommendation.allocations.map((alloc) => {
                    const color = BBL_COLORS[alloc.group_name as keyof typeof BBL_COLORS];
                    const weightPct = (alloc.target_weight * 100).toFixed(1);
                    return (
                      <div key={alloc.group_name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: color }}></span>
                          <span style={{ color: "var(--text-secondary)" }}>
                            {lang === "th" ? (
                              alloc.group_name === "Mutual Funds" ? "1. กองทุนรวม" :
                              alloc.group_name === "Bonds & Debentures" ? "2. ตราสารหนี้และหุ้นกู้" :
                              alloc.group_name === "Equities & Derivatives" ? "3. หุ้นและอนุพันธ์" :
                              alloc.group_name === "Alternative Investments" ? "4. สินทรัพย์ทางเลือก" :
                              "5. เงินฝากประจำพิเศษ"
                            ) : alloc.group_name}
                          </span>
                        </div>
                        <div>
                          <strong style={{ color: "#fff" }}>{weightPct}%</strong>
                          <span style={{ color: "var(--text-muted)", marginLeft: "8px" }}>
                            (฿{Math.round(alloc.allocated_cash).toLocaleString()})
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* News-driven Investing Education */}
          <div className="glass-card" style={{ padding: "16px", background: "rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
              <BookOpen size={16} style={{ color: "#f39c12" }} />
              <span>{lang === "th" ? "4 กลุ่มข่าวสารประกอบการตัดสินใจ" : "4 Core Pillars of News-driven Investing"}</span>
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              <div>
                <strong style={{ color: "#fff" }}>1. {lang === "th" ? "เศรษฐกิจมหภาค (Macroeconomics):" : "Macroeconomics:"}</strong>
                <p style={{ margin: "2px 0 0 0", color: "var(--text-muted)" }}>{lang === "th" ? "อัตราดอกเบี้ยนโยบาย นโยบายภาครัฐ ดัชนีเงินเฟ้อ GDP และดัชนีแรงงาน" : "Interest rate shifts (Fed/BOT), Inflation metrics (CPI/PCE), GDP growth, and government stimulus."}</p>
              </div>
              <div>
                <strong style={{ color: "#fff" }}>2. {lang === "th" ? "กลุ่มธุรกิจ/รายอุตสาหกรรม (Sector & Industry):" : "Sector & Industry:"}</strong>
                <p style={{ margin: "2px 0 0 0", color: "var(--text-muted)" }}>{lang === "th" ? "เมกะเทรนด์ AI, อุตสาหกรรมสะอาด ESG, และความผันผวนสินค้าโภคภัณฑ์" : "Megatrends like AI, Clean Energy transitions, and oil/gold/agri commodities."}</p>
              </div>
              <div>
                <strong style={{ color: "#fff" }}>3. {lang === "th" ? "ข้อมูลรายบริษัทและงบการเงิน (Corporate):" : "Corporate & Earnings:"}</strong>
                <p style={{ margin: "2px 0 0 0", color: "var(--text-muted)" }}>{lang === "th" ? "รายงานงบประจำไตรมาส ดีลการควบรวม (M&A) และปฏิทินปันผล (XD)" : "Quarterly financial releases, M&A capex, and dividend tracking (XD dates)."}</p>
              </div>
              <div>
                <strong style={{ color: "#fff" }}>4. {lang === "th" ? "ภูมิรัฐศาสตร์และเหตุการณ์โลก (Geopolitics):" : "Geopolitics & Global Events:"}</strong>
                <p style={{ margin: "2px 0 0 0", color: "var(--text-muted)" }}>{lang === "th" ? "ข้อพิพาทการค้า สงครามการคว่ำบาตร และทิศทางผลการเลือกตั้งประเทศใหญ่" : "Trade sanctions, geopolitical conflicts, and elections in major global economies."}</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Recommended Products breakdown lists */}
      {recommendation && (
        <div style={{ marginTop: "24px" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Award size={20} style={{ color: "#00eeff" }} />
            <span>{lang === "th" ? "ผลิตภัณฑ์แนะนำเฉพาะบุคคลของธนาคารกรุงเทพ" : "Personalized Bangkok Bank Product Recommendations"}</span>
          </h3>

          <div className="funds-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
            {recommendation.allocations.map((alloc) => {
              const borderCol = BBL_COLORS[alloc.group_name as keyof typeof BBL_COLORS] || "rgba(255,255,255,0.08)";
              
              return alloc.products.map((p, idx) => (
                <div 
                  key={`${p.id}-${idx}`} 
                  className="fund-card bbl-product-card" 
                  style={{ 
                    borderLeft: `4px solid ${borderCol}`,
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "8px",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: "220px",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
                  }}
                >
                  <div>
                    {/* Header */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                      <span style={{ fontSize: "0.65rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: 600 }}>
                        {lang === "th" ? (
                          alloc.group_name === "Mutual Funds" ? "กองทุนรวม" :
                          alloc.group_name === "Bonds & Debentures" ? "ตราสารหนี้/หุ้นกู้" :
                          alloc.group_name === "Equities & Derivatives" ? "หุ้น/อนุพันธ์" :
                          alloc.group_name === "Alternative Investments" ? "การลงทุนทางเลือก" :
                          "เงินฝากประจำพิเศษ"
                        ) : alloc.group_name} ({Math.round(alloc.target_weight * 100)}%)
                      </span>
                      {p.ticker && (
                        <span className="fund-ticker" style={{ background: "rgba(0, 86, 179, 0.15)", color: "#00aaff", border: "1px solid rgba(0, 86, 179, 0.3)" }}>
                          {p.ticker}
                        </span>
                      )}
                    </div>

                    <h4 style={{ fontSize: "0.9rem", fontWeight: 700, margin: "8px 0 4px 0", color: "#fff" }}>
                      {lang === "th" ? p.name_th : p.name_en}
                    </h4>

                    <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: "1.4", margin: "4px 0 12px 0" }}>
                      {lang === "th" ? p.description_th : p.description_en}
                    </p>
                  </div>

                  {/* Footer details */}
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "10px", marginTop: "10px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "0.7rem", marginBottom: "8px" }}>
                      <div>
                        <span style={{ color: "var(--text-muted)", display: "block" }}>{lang === "th" ? "อัตราผลตอบแทนคาดการณ์" : "Expected Yield"}</span>
                        <strong style={{ color: "#2ecc71", fontSize: "0.75rem" }}>{p.expected_return}</strong>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ color: "var(--text-muted)", display: "block" }}>{lang === "th" ? "ระดับความเสี่ยง" : "Risk Level"}</span>
                        <span className={`badge ${getRiskClass(p.risk_level)}`} style={{ fontSize: "0.65rem", padding: "1px 5px" }}>
                          {lang === "th" ? `ระดับ ${p.risk_level}` : `Lvl ${p.risk_level}`} ({getRiskLabel(p.risk_level)})
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.7rem", borderTop: "1px dashed rgba(255,255,255,0.03)", paddingTop: "8px" }}>
                      <span style={{ color: "var(--text-muted)" }}>
                        {lang === "th" ? "ผู้ดูแล/ผู้ออกตราสาร" : "Provider"}: <strong style={{ color: "#fff" }}>{p.provider}</strong>
                      </span>
                      
                      {/* Channel Badge */}
                      <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "#00eeff" }}>
                        {p.channel === "Branch" ? (
                          <>
                            <Building size={12} />
                            <span>{lang === "th" ? "ติดต่อสาขา" : "Branch/RM"}</span>
                          </>
                        ) : p.channel === "Mobile Banking" ? (
                          <>
                            <Smartphone size={12} />
                            <span>{lang === "th" ? "Mobile App" : "Mobile App"}</span>
                          </>
                        ) : (
                          <>
                            <Smartphone size={12} />
                            <span>{lang === "th" ? "แอป & สาขา" : "App & Branch"}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            })}
          </div>
        </div>
      )}

      {/* Actionable Channels Guide Panel */}
      {recommendation && recommendation.channels_guide && (
        <div style={{ marginTop: "32px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
              <Smartphone size={18} style={{ color: "#00aaff" }} />
              <span>{lang === "th" ? "คำแนะนำการดำเนินการทำรายการ (BBL Channels Guide)" : "Transaction Action Guide"}</span>
            </h3>
            
            <div style={{ display: "flex", gap: "6px" }}>
              {(["all", "mobile", "branch"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveChannelTab(tab)}
                  style={{
                    padding: "4px 10px",
                    fontSize: "0.7rem",
                    borderRadius: "6px",
                    background: activeChannelTab === tab ? "rgba(0, 86, 179, 0.2)" : "transparent",
                    color: activeChannelTab === tab ? "#00eeff" : "var(--text-secondary)",
                    border: `1px solid ${activeChannelTab === tab ? "rgba(0, 86, 179, 0.4)" : "transparent"}`,
                    cursor: "pointer",
                    textTransform: "uppercase"
                  }}
                >
                  {tab === "all" ? (lang === "th" ? "ทั้งหมด" : "All") : tab === "mobile" ? "Mobile Banking" : "Branch/RM"}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: activeChannelTab === "all" ? "1fr 1fr" : "1fr", gap: "20px" }} className="bbl-channels-grid">
            
            {/* Mobile Banking Channel */}
            {(activeChannelTab === "all" || activeChannelTab === "mobile") && (
              <div className="glass-card" style={{ padding: "16px", border: "1px solid rgba(0, 86, 179, 0.2)" }}>
                <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#00eeff", display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                  <Smartphone size={16} />
                  <span>{lang === "th" ? recommendation.channels_guide.MobileBanking.title_th : recommendation.channels_guide.MobileBanking.title_en}</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {(lang === "th" ? recommendation.channels_guide.MobileBanking.items_th : recommendation.channels_guide.MobileBanking.items_en).map((item, idx) => (
                    <li key={idx} style={{ lineHeight: "1.4" }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Branch / RM Channel */}
            {(activeChannelTab === "all" || activeChannelTab === "branch") && (
              <div className="glass-card" style={{ padding: "16px", border: "1px solid rgba(243, 156, 18, 0.2)" }}>
                <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f39c12", display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                  <Building size={16} />
                  <span>{lang === "th" ? recommendation.channels_guide.Branch.title_th : recommendation.channels_guide.Branch.title_en}</span>
                </h4>
                <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {(lang === "th" ? recommendation.channels_guide.Branch.items_th : recommendation.channels_guide.Branch.items_en).map((item, idx) => (
                    <li key={idx} style={{ lineHeight: "1.4" }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>
      )}
      
      {/* Recommended News Sources footer */}
      {recommendation && recommendation.news_sources && (
        <div style={{ marginTop: "24px", padding: "12px", background: "rgba(255,255,255,0.02)", borderRadius: "8px", border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", fontSize: "0.7rem", color: "var(--text-muted)" }}>
          <div>
            <strong>📰 {lang === "th" ? "แหล่งข่าวในประเทศที่แนะนำ" : "Recommended Domestic Sources"}:</strong>{" "}
            {recommendation.news_sources.domestic.join(", ")}
          </div>
          <div>
            <strong>🌍 {lang === "th" ? "แหล่งข่าวต่างประเทศที่แนะนำ" : "Recommended Foreign Sources"}:</strong>{" "}
            {recommendation.news_sources.foreign.join(", ")}
          </div>
        </div>
      )}

    </div>
  );
};
