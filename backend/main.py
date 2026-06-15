from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uvicorn
from database import init_db, get_latest_portfolios, get_all_funds, get_bbl_products
from agents.orchestrator import Orchestrator
from agents.bbl_advisor import BBLAdvisorAgent

app = FastAPI(
    title="Global Multi-Agent Wealth Optimization API",
    description="Backend API orchestrating GIS News, Market Predictor, Portfolio Optimizer, and Fund Scraper Agents.",
    version="1.0.0"
)

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins in local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Orchestrator and BBL Advisor
orchestrator = Orchestrator()
bbl_advisor = BBLAdvisorAgent()

# Initialize Database on startup
@app.on_event("startup")
def startup_event():
    init_db()
    print("FastAPI startup: Database checked and initialized.")

# Request models
class OptimizationRequest(BaseModel):
    capital: float = Field(..., gt=0, description="Total capital to allocate")
    risk_profile: str = Field(..., description="Risk profile: Conservative, Balanced, or Aggressive")

class BBLRecommendRequest(BaseModel):
    capital: float = Field(..., gt=0, description="Investment capital in THB")
    risk_profile: str = Field(..., description="Risk profile: Conservative, Balanced, or Aggressive")
    selected_news: list = Field(default=[], description="List of news articles to analyze")

# Routes
@app.get("/")
def read_root():
    return {"message": "Global Multi-Agent Financial Web App API is running."}

@app.get("/api/map")
async def get_map_data():
    """Fetches the global geospatial layer of news and sentiment scores."""
    try:
        data = await orchestrator.run_global_map_layer()
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Orchestration failure: {str(e)}")

@app.get("/api/insight/{country}")
async def get_country_insights(country: str):
    """Fetches deep financial news, sentiment, and predictions for a specific country."""
    try:
        insights = await orchestrator.get_geospatial_market_insights(country.upper())
        if "error" in insights:
            raise HTTPException(status_code=400, detail=insights["error"])
        return insights
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to gather insights: {str(e)}")

@app.post("/api/optimize")
async def optimize_wealth(req: OptimizationRequest):
    """Executes portfolio optimization and returns matches from global mutual funds."""
    try:
        profile = req.risk_profile.strip().lower()
        if profile not in ["conservative", "balanced", "aggressive"]:
            raise HTTPException(status_code=400, detail="Invalid risk profile. Must be Conservative, Balanced, or Aggressive.")
            
        result = await orchestrator.optimize_portfolio(req.capital, req.risk_profile)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Optimization engine failure: {str(e)}")

@app.get("/api/portfolios")
def get_past_portfolios(limit: int = 10):
    """Retrieves recent optimized portfolios stored in the local SQLite db."""
    try:
        return get_latest_portfolios(limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/funds")
def get_funds(category: str = None, country: str = None):
    """Retrieves list of global mutual funds from database."""
    try:
        return get_all_funds(country, category)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/bbl/products")
def get_bbl_products_route(group_name: str = None, risk_profile: str = None):
    """Retrieves Bangkok Bank investment products by group or risk profile."""
    try:
        return get_bbl_products(group_name, risk_profile)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/bbl/news")
def get_bbl_news_route():
    """Generates financial news streams aligned with BBL's 4 investment news groups."""
    try:
        return bbl_advisor.get_simulated_thai_news()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/bbl/recommend")
def recommend_bbl_assets(req: BBLRecommendRequest):
    """Analyzes news sentiment and builds a custom Bangkok Bank product portfolio."""
    try:
        profile = req.risk_profile.strip().lower()
        if profile not in ["conservative", "balanced", "aggressive"]:
            raise HTTPException(status_code=400, detail="Invalid risk profile. Must be Conservative, Balanced, or Aggressive.")
        
        news_to_analyze = req.selected_news
        if not news_to_analyze:
            news_to_analyze = bbl_advisor.get_simulated_thai_news()
            
        result = bbl_advisor.recommend_bbl_portfolio(req.capital, req.risk_profile, news_to_analyze)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"BBL recommendation engine failure: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

