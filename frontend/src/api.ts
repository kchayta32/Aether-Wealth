const API_BASE = "http://127.0.0.1:8000/api";

export interface NewsArticle {
  title: string;
  url: string;
  published: string;
  sentiment: number;
  sentiment_label: string;
  summary: string;
}

export interface MapCountryInsight {
  country: string;
  country_name: string;
  coordinates: [number, number];
  average_sentiment: number;
  sentiment_label: string;
  news: NewsArticle[];
}

export interface HistoricalPrice {
  date: string;
  close: number;
  volume: number;
}

export interface ForecastPoint {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
}

export interface DetailedInsight extends MapCountryInsight {
  market: {
    ticker: string;
    history: HistoricalPrice[];
    prediction: {
      country: string;
      index_name: string;
      ticker: string;
      last_price: number;
      predicted_return_7d: number;
      forecast: ForecastPoint[];
      sentiment_influence: number;
      summary: string;
    };
  };
}

export interface FundRecommendation {
  category: string;
  target_weight_percent: number;
  fund_name: string;
  ticker: string;
  provider: string;
  origin: string;
  perf_1y: number;
  perf_3y: number;
  expense_ratio: number;
  rating: number;
}

export interface PortfolioResult {
  id?: number;
  capital: number;
  risk_profile: string;
  weights: { [assetClass: string]: number };
  cash_allocations: { [assetClass: string]: number };
  expected_return: number;
  expected_volatility: number;
  sharpe_ratio: number;
  diversification_score: number;
  summary: string;
  recommendations: FundRecommendation[];
  sentiment_views?: { [assetClass: string]: number };
}

export async function fetchMapData(): Promise<MapCountryInsight[]> {
  const res = await fetch(`${API_BASE}/map`);
  if (!res.ok) throw new Error("Failed to fetch map data");
  return res.json();
}

export async function fetchCountryInsight(country: string): Promise<DetailedInsight> {
  const res = await fetch(`${API_BASE}/insight/${country}`);
  if (!res.ok) throw new Error(`Failed to fetch insight for ${country}`);
  return res.json();
}

export async function optimizePortfolio(capital: number, riskProfile: string): Promise<PortfolioResult> {
  const res = await fetch(`${API_BASE}/optimize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ capital, risk_profile: riskProfile }),
  });
  if (!res.ok) throw new Error("Failed to calculate portfolio optimization");
  return res.json();
}

export async function fetchPastPortfolios(): Promise<PortfolioResult[]> {
  const res = await fetch(`${API_BASE}/portfolios`);
  if (!res.ok) throw new Error("Failed to fetch portfolio history");
  return res.json();
}

export interface BBLProduct {
  id: number;
  group_name: string;
  subgroup_name: string;
  name_th: string;
  name_en: string;
  ticker: string | null;
  description_th: string;
  description_en: string;
  risk_level: number;
  expected_return: string;
  channel: string;
  provider: string;
}

export interface BBLNewsArticle {
  group: string;
  title_th: string;
  title_en: string;
  source: string;
  sentiment: number;
  summary_th: string;
  summary_en: string;
  published: string;
}

export interface BBLAllocation {
  group_name: string;
  target_weight: number;
  allocated_cash: number;
  products: BBLProduct[];
}

export interface BBLRecommendResult {
  capital: number;
  risk_profile: string;
  expected_return: number;
  allocations: BBLAllocation[];
  advice_cards: {
    title_th: string;
    title_en: string;
    content_th: string;
    content_en: string;
  }[];
  channels_guide: {
    [channelKey: string]: {
      title_th: string;
      title_en: string;
      items_th: string[];
      items_en: string[];
    };
  };
  news_sources: {
    domestic: string[];
    foreign: string[];
  };
  news_groups: {
    [key: string]: {
      name_th: string;
      name_en: string;
      topics: string[];
      description: string;
    };
  };
}

export async function fetchBBLProducts(groupName?: string, riskProfile?: string): Promise<BBLProduct[]> {
  let url = `${API_BASE}/bbl/products`;
  const params = new URLSearchParams();
  if (groupName) params.append("group_name", groupName);
  if (riskProfile) params.append("risk_profile", riskProfile);
  if (params.toString()) url += `?${params.toString()}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch Bangkok Bank products");
  return res.json();
}

export async function fetchBBLNews(): Promise<BBLNewsArticle[]> {
  const res = await fetch(`${API_BASE}/bbl/news`);
  if (!res.ok) throw new Error("Failed to fetch Bangkok Bank investment news");
  return res.json();
}

export async function recommendBBLPortfolio(capital: number, riskProfile: string, selectedNews: BBLNewsArticle[]): Promise<BBLRecommendResult> {
  const res = await fetch(`${API_BASE}/bbl/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ capital, risk_profile: riskProfile, selected_news: selectedNews }),
  });
  if (!res.ok) throw new Error("Failed to fetch Bangkok Bank portfolio recommendations");
  return res.json();
}
