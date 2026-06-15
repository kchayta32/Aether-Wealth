import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root():
    print("Testing GET / ...")
    res = client.get("/")
    assert res.status_code == 200
    print("GET / response:", res.json())

def test_map():
    print("Testing GET /api/map ...")
    res = client.get("/api/map")
    assert res.status_code == 200
    data = res.json()
    print(f"GET /api/map returned {len(data)} countries.")
    assert len(data) > 0
    # check keys
    first = data[0]
    assert "country" in first
    assert "average_sentiment" in first

def test_insight():
    print("Testing GET /api/insight/US ...")
    res = client.get("/api/insight/US")
    assert res.status_code == 200
    data = res.json()
    print("GET /api/insight/US country:", data["country_name"])
    assert "market" in data
    assert "news" in data

def test_optimize():
    print("Testing POST /api/optimize ...")
    req_body = {
        "capital": 100000.0,
        "risk_profile": "Balanced"
    }
    res = client.post("/api/optimize", json=req_body)
    assert res.status_code == 200
    data = res.json()
    print("POST /api/optimize expected return:", data["expected_return"])
    assert "weights" in data
    assert len(data["recommendations"]) > 0

def test_portfolios():
    print("Testing GET /api/portfolios ...")
    res = client.get("/api/portfolios")
    assert res.status_code == 200
    data = res.json()
    print(f"GET /api/portfolios returned {len(data)} items.")

def test_funds():
    print("Testing GET /api/funds ...")
    res = client.get("/api/funds")
    assert res.status_code == 200
    data = res.json()
    print(f"GET /api/funds returned {len(data)} funds.")

def test_bbl_products():
    print("Testing GET /api/bbl/products ...")
    res = client.get("/api/bbl/products")
    assert res.status_code == 200
    data = res.json()
    print(f"GET /api/bbl/products returned {len(data)} BBL products.")
    assert len(data) == 20
    assert any(p["ticker"] == "B-FUTURE" for p in data)

def test_bbl_news():
    print("Testing GET /api/bbl/news ...")
    res = client.get("/api/bbl/news")
    assert res.status_code == 200
    data = res.json()
    print(f"GET /api/bbl/news returned {len(data)} simulated news.")
    assert len(data) > 0
    assert "group" in data[0]

def test_bbl_recommend():
    print("Testing POST /api/bbl/recommend ...")
    req_body = {
        "capital": 500000.0,
        "risk_profile": "Balanced",
        "selected_news": []
    }
    res = client.post("/api/bbl/recommend", json=req_body)
    assert res.status_code == 200
    data = res.json()
    print("POST /api/bbl/recommend expected return:", data["expected_return"])
    assert len(data["allocations"]) > 0
    assert "channels_guide" in data

if __name__ == "__main__":
    try:
        test_root()
        test_map()
        test_insight()
        test_optimize()
        test_portfolios()
        test_funds()
        test_bbl_products()
        test_bbl_news()
        test_bbl_recommend()
        print("ALL_TESTS_PASSED")
    except Exception as e:
        import traceback
        traceback.print_exc()
        sys.exit(1)
