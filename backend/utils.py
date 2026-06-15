import requests
import pandas as pd

def download_ticker_data(ticker: str, period: str = "1y") -> pd.DataFrame:
    """
    Downloads historical daily price data directly from Yahoo Finance's chart API.
    This acts as a robust, clean primary fetcher to avoid yfinance's rate-limiting
    and crumb issues.
    """
    url = f"https://query2.finance.yahoo.com/v8/finance/chart/{ticker}"
    params = {
        "range": period,
        "interval": "1d",
        "events": "div,splits"
    }
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
    }
    res = requests.get(url, params=params, headers=headers, timeout=10)
    if res.status_code != 200:
        raise ValueError(f"Direct download returned status code {res.status_code}")
        
    data = res.json()
    chart = data.get("chart", {})
    result = chart.get("result", [])
    if not result:
        raise ValueError(f"No chart result found for {ticker}")
        
    res_data = result[0]
    timestamp = res_data.get("timestamp", [])
    if not timestamp:
        return pd.DataFrame()
        
    indicators = res_data.get("indicators", {})
    quote = indicators.get("quote", [{}])[0]
    
    dates = [pd.to_datetime(ts, unit='s').date() for ts in timestamp]
    close_prices = quote.get("close", [])
    volume = quote.get("volume", [])
    
    clean_close = []
    clean_vol = []
    for c, v in zip(close_prices, volume):
        clean_close.append(float(c) if c is not None else None)
        clean_vol.append(int(v) if v is not None else 0)
        
    df = pd.DataFrame({
        "Close": clean_close,
        "Volume": clean_vol
    }, index=pd.to_datetime(dates))
    
    df = df.dropna(subset=["Close"])
    return df
