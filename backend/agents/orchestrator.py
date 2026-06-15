import asyncio
import json
from datetime import datetime
from agents.news_gis_agent import NewsGISAgent
from agents.market_predictor import MarketPredictor
from agents.portfolio_optimizer import PortfolioOptimizer
from agents.fund_scraper import FundScraper
from database import save_portfolio, get_latest_portfolios

class Orchestrator:
    def __init__(self):
        self.news_agent = NewsGISAgent()
        self.predictor = MarketPredictor()
        self.optimizer = PortfolioOptimizer()
        self.scraper = FundScraper()

    async def get_geospatial_market_insights(self, country: str) -> dict:
        """
        Runs Sub-Agent 1 and Sub-Agent 2 in parallel for a single country.
        Returns news list, average sentiment, and predicted index chart.
        """
        # Fetch news and sentiment
        news_insight = await self.news_agent.get_news_and_sentiment(country)
        
        # Pull historical prices
        history = self.predictor.fetch_historical_prices(country)
        
        # Predict trend using sentiment
        prediction = self.predictor.predict_trend(
            history=history,
            sentiment_score=news_insight.get("average_sentiment", 0.0),
            country=country
        )
        
        # Combine
        return {
            "country": country,
            "country_name": news_insight.get("country_name"),
            "coordinates": news_insight.get("coordinates"),
            "average_sentiment": news_insight.get("average_sentiment"),
            "sentiment_label": news_insight.get("sentiment_label"),
            "news": news_insight.get("news"),
            "market": {
                "ticker": news_insight.get("index_ticker"),
                "history": history[-15:], # return last 15 days of history for charts
                "prediction": prediction
            }
        }

    async def run_global_map_layer(self) -> list:
        """
        Runs Sub-Agent 1 in parallel for all supported countries.
        Used to draw the global heatmap on the Leaflet map.
        """
        countries = list(self.news_agent.country_coords.keys())
        
        # Fetch all in parallel using asyncio.gather
        tasks = [self.news_agent.get_news_and_sentiment(c) for c in countries]
        results = await asyncio.gather(*tasks)
        
        return results

    async def optimize_portfolio(self, capital: float, risk_profile: str) -> dict:
        """
        Aggregates news sentiment globally to adjust expectations, optimizes asset distribution,
        and recommends funds. Saves results to database.
        """
        # 1. Fetch sentiments in parallel across major global hubs
        countries = ["US", "UK", "Germany", "Japan", "China", "India"]
        tasks = [self.news_agent.get_news_and_sentiment(c) for c in countries]
        sentiments = await asyncio.gather(*tasks)
        
        # Calculate asset-class sentiments
        # Stocks sentiment is global average
        avg_stock_sentiment = sum(s["average_sentiment"] for s in sentiments) / len(sentiments)
        
        # Crypto sentiment is driven by US/Japan tech news + some volatility scaling
        us_sent = next(s["average_sentiment"] for s in sentiments if s["country"] == "US")
        jp_sent = next(s["average_sentiment"] for s in sentiments if s["country"] == "Japan")
        avg_crypto_sentiment = (us_sent * 0.7) + (jp_sent * 0.3)
        
        # Bonds sentiment: acts as hedge. 
        # Negative stock market news creates positive bond sentiment (flight to safety).
        avg_bond_sentiment = -avg_stock_sentiment
        
        # Mutual funds sentiment mirrors stocks but slightly dampened
        avg_fund_sentiment = avg_stock_sentiment * 0.8
        
        sentiment_adjustments = {
            "Stocks": avg_stock_sentiment,
            "Crypto": avg_crypto_sentiment,
            "Mutual Funds": avg_fund_sentiment,
            "Bonds": avg_bond_sentiment
        }
        
        # 2. Run Portfolio Optimizer (Sub-Agent 3)
        optimization = self.optimizer.optimize(
            capital=capital,
            risk_profile=risk_profile,
            sentiment_adjustments=sentiment_adjustments
        )
        
        # 3. Recommend Mutual Funds (Sub-Agent 4)
        fund_recommendations = self.scraper.get_fund_recommendations(
            weights=optimization["weights"],
            country="US" # Defaulting to global/US listings for asset distribution
        )
        
        # 4. Save to Database
        db_id = save_portfolio(
            risk_profile=risk_profile,
            capital=capital,
            weights=optimization["weights"],
            recommendations=fund_recommendations
        )
        
        optimization["id"] = db_id
        optimization["recommendations"] = fund_recommendations
        optimization["sentiment_views"] = {k: round(v, 2) for k, v in sentiment_adjustments.items()}
        
        return optimization

if __name__ == "__main__":
    import asyncio
    async def test():
        orc = Orchestrator()
        print("Running parallel insights for Germany...")
        res = await orc.get_geospatial_market_insights("Germany")
        print(f"Sentiment: {res['average_sentiment']}")
        print(f"Prediction: {res['market']['prediction']['predicted_return_7d']}%")
        
        print("\nRunning parallel global news fetch...")
        map_layer = await orc.run_global_map_layer()
        for m in map_layer:
            print(f"  {m['country']}: {m['average_sentiment']}")
            
        print("\nOptimizing portfolio with dynamic global sentiments...")
        portfolio = await orc.optimize_portfolio(50000.00, "Balanced")
        print(f"Optimized weights: {portfolio['weights']}")
        print(f"Funds count: {len(portfolio['recommendations'])}")
        
    asyncio.run(test())
