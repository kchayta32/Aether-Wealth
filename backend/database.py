import sqlite3
import json
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "financial_app.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False, timeout=30.0)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        
        # Portfolios table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS portfolios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                risk_profile TEXT NOT NULL,
                capital REAL NOT NULL,
                weights TEXT NOT NULL, -- JSON string mapping asset classes to percentage
                recommendations TEXT, -- JSON list of recommended funds
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # News and Sentiment Cache table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS news_cache (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                country TEXT NOT NULL,
                title TEXT NOT NULL,
                url TEXT,
                published TEXT,
                sentiment REAL NOT NULL, -- float from -1.0 to 1.0
                sentiment_label TEXT NOT NULL, -- Bullish, Bearish, Neutral
                summary TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Market Index Data Cache table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS market_data_cache (
                ticker TEXT PRIMARY KEY,
                historical_data TEXT NOT NULL, -- JSON string representing dates and prices
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Global Mutual Funds table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS global_funds (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                ticker TEXT,
                bank TEXT,
                country TEXT NOT NULL,
                category TEXT NOT NULL, -- Stocks, Crypto, Mutual Funds, Bonds
                performance_1y REAL, -- Percentage return (e.g. 12.5)
                performance_3y REAL,
                expense_ratio REAL,
                rating INTEGER, -- 1 to 5 stars
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Seed Global Funds if empty or missing Mutual Funds
        cursor.execute("SELECT COUNT(*) FROM global_funds WHERE category = 'Mutual Funds'")
        if cursor.fetchone()[0] == 0:
            cursor.execute("DELETE FROM global_funds")
            seed_funds(cursor)
            
        # Bangkok Bank Products table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS bbl_products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                group_name TEXT NOT NULL,
                subgroup_name TEXT,
                name_th TEXT NOT NULL,
                name_en TEXT NOT NULL,
                ticker TEXT,
                description_th TEXT,
                description_en TEXT,
                risk_level INTEGER,
                expected_return TEXT,
                channel TEXT NOT NULL,
                provider TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Seed BBL products if empty
        cursor.execute("SELECT COUNT(*) FROM bbl_products")
        if cursor.fetchone()[0] == 0:
            seed_bbl_products(cursor)
            
        conn.commit()
    finally:
        conn.close()

def seed_funds(cursor):
    # Standard high-fidelity fund listings for demo across major regions: US, Europe, Asia
    funds = [
        # US Funds
        ("Vanguard 500 Index Fund", "VFIAX", "Vanguard", "US", "Stocks", 18.2, 32.4, 0.04, 5),
        ("Fidelity Contrafund", "FCNTX", "Fidelity", "US", "Stocks", 22.1, 35.8, 0.39, 4),
        ("Vanguard Total Bond Market Index", "VBTLX", "Vanguard", "US", "Bonds", 3.2, -1.8, 0.05, 4),
        ("PIMCO Income Fund Class A", "PONAX", "PIMCO", "US", "Bonds", 5.8, 6.2, 0.85, 5),
        ("Grayscale Bitcoin Trust", "GBTC", "Grayscale", "US", "Crypto", 65.4, 112.5, 1.5, 3),
        ("Vanguard Growth Index Fund", "VIGAX", "Vanguard", "US", "Mutual Funds", 14.8, 28.6, 0.05, 5),
        ("Fidelity Select Software & IT", "FSCSX", "Fidelity", "US", "Mutual Funds", 26.4, 45.2, 0.65, 4),
        
        # European Funds
        ("iShares MSCI Europe UCITS ETF", "IMEU", "BlackRock", "Europe", "Stocks", 11.4, 18.6, 0.20, 4),
        ("Schroder ISF Global Equity", "SISGEUA", "Schroders", "Europe", "Stocks", 14.5, 24.1, 0.75, 4),
        ("Allianz Euro Bond Fund", "ALZEBF", "Allianz", "Europe", "Bonds", 2.1, -4.5, 0.45, 3),
        ("Amundi Index Euro Agg Corporate Bond", "AMECB", "Amundi", "Europe", "Bonds", 4.1, -2.1, 0.12, 4),
        ("Allianz Global Artificial Intelligence", "ALGAI", "Allianz", "Europe", "Mutual Funds", 22.5, 38.4, 0.85, 4),
        
        # Asian / Emerging Market Funds
        ("Fidelity ASEAN Fund", "FASEAN", "Fidelity", "Asia", "Stocks", 8.5, 12.1, 0.90, 4),
        ("Nippon Portfolio Growth Fund", "NIPPG", "Sumitomo", "Japan", "Stocks", 16.8, 28.5, 0.65, 5),
        ("ICICI Prudential Bluechip Fund", "ICICIPRU", "ICICI", "India", "Stocks", 24.5, 48.2, 0.80, 5),
        ("E Fund CSRI Blue Chip ETF", "EFUNDBC", "E Fund", "China", "Stocks", -2.4, -12.3, 0.50, 3),
        ("HSBC Asian Bond Fund", "HSBCAB", "HSBC", "Asia", "Bonds", 4.8, 1.5, 0.75, 4),
        ("Nippon Small Cap Equity Fund", "NIPSC", "Sumitomo", "Japan", "Mutual Funds", 12.4, 22.1, 0.75, 4),
        ("ICICI Prudential Equity & Debt", "ICICIPED", "ICICI", "India", "Mutual Funds", 20.2, 39.5, 0.85, 5),
        
        # Crypto Index Fund
        ("Bitwise 10 Crypto Index Fund", "BITW", "Bitwise", "Global", "Crypto", 54.2, 98.4, 2.5, 4)
    ]
    
    cursor.executemany("""
        INSERT INTO global_funds (name, ticker, bank, country, category, performance_1y, performance_3y, expense_ratio, rating)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, funds)

# Database access utilities
def save_portfolio(risk_profile: str, capital: float, weights: dict, recommendations: list):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO portfolios (risk_profile, capital, weights, recommendations)
            VALUES (?, ?, ?, ?)
        """, (risk_profile, capital, json.dumps(weights), json.dumps(recommendations)))
        portfolio_id = cursor.lastrowid
        conn.commit()
        return portfolio_id
    finally:
        conn.close()

def get_latest_portfolios(limit: int = 5):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM portfolios ORDER BY id DESC LIMIT ?", (limit,))
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()

def get_cached_news(country: str):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        # Cache valid for 4 hours
        cursor.execute("""
            SELECT * FROM news_cache 
            WHERE country = ? AND datetime(created_at) >= datetime('now', '-4 hours')
            ORDER BY id DESC
        """, (country,))
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()

def save_news_cache(country: str, news_list: list):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        # Delete old cache for this country
        cursor.execute("DELETE FROM news_cache WHERE country = ?", (country,))
        for news in news_list:
            cursor.execute("""
                INSERT INTO news_cache (country, title, url, published, sentiment, sentiment_label, summary)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                country,
                news["title"],
                news.get("url", ""),
                news.get("published", ""),
                news["sentiment"],
                news["sentiment_label"],
                news.get("summary", "")
            ))
        conn.commit()
    finally:
        conn.close()

def get_cached_market_data(ticker: str):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        # Cache valid for 1 day
        cursor.execute("""
            SELECT * FROM market_data_cache 
            WHERE ticker = ? AND datetime(last_updated) >= datetime('now', '-24 hours')
        """, (ticker,))
        row = cursor.fetchone()
        if row:
            return json.loads(row["historical_data"])
        return None
    finally:
        conn.close()

def save_market_data_cache(ticker: str, data: list):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("INSERT OR REPLACE INTO market_data_cache (ticker, historical_data, last_updated) VALUES (?, ?, CURRENT_TIMESTAMP)", (ticker, json.dumps(data)))
        conn.commit()
    finally:
        conn.close()

def get_all_funds(country: str = None, category: str = None):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        query = "SELECT * FROM global_funds WHERE 1=1"
        params = []
        if country:
            query += " AND (country = ? OR country = 'Global')"
            params.append(country)
        if category:
            query += " AND category = ?"
            params.append(category)
        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()

def seed_bbl_products(cursor):
    # Bangkok Bank Products - 5 groups
    bbl_products = [
        # 1. กองทุนรวม (Mutual Funds)
        (
            "Mutual Funds", "Mutual Funds",
            "กองทุนเปิดบัวหลวงตราสารหนี้ภาครัฐ (B-TREASURY)", "Bualuang Treasury Fund (B-TREASURY)",
            "B-TREASURY",
            "เน้นลงทุนในตั๋วเงินคลัง พันธบัตรรัฐบาล หรือพันธบัตรที่ธนาคารแห่งประเทศไทยค้ำประกัน ความเสี่ยงต่ำมาก เหมาะสำหรับพักเงินระยะสั้น",
            "Focuses on treasury bills, government bonds, or Bank of Thailand guaranteed bonds. Very low risk, ideal for short-term fund parking.",
            2, "1.20% - 1.80% p.a.", "Both", "BBLAM"
        ),
        (
            "Mutual Funds", "Mutual Funds",
            "กองทุนเปิดบัวหลวงอินคัม (B-INCOME)", "Bualuang Income Fund (B-INCOME)",
            "B-INCOME",
            "กองทุนผสมที่เน้นลงทุนในตราสารหนี้ หุ้น และสินทรัพย์ทางเลือกทั้งในและต่างประเทศ มีการจ่ายหน่วยลงทุนคืนแบบอัตโนมัติสม่ำเสมอ",
            "A mixed fund focusing on debt, equity, and alternative assets domestically and globally, featuring regular auto-redemptions.",
            3, "2.50% - 4.50% p.a.", "Both", "BBLAM"
        ),
        (
            "Mutual Funds", "Mutual Funds",
            "กองทุนเปิดบัวหลวงแอคทีฟ (B-ACTIVE)", "Bualuang Active Equity Fund (B-ACTIVE)",
            "B-ACTIVE",
            "กองทุนหุ้นไทยที่บริหารแบบเชิงรุก มุ่งสร้างผลตอบแทนชนะดัชนีชี้วัดโดยการเลือกหุ้นรายตัวที่มีศักยภาพการเติบโตสูง",
            "An actively managed Thai equity fund aiming to outperform benchmarks by selecting individual growth stocks.",
            6, "6.00% - 10.00% p.a.", "Both", "BBLAM"
        ),
        (
            "Mutual Funds", "Mutual Funds",
            "กองทุนเปิดบัวหลวงฟิวเจอร์ (B-FUTURE)", "Bualuang Future of Global Megatrends Fund (B-FUTURE)",
            "B-FUTURE",
            "ลงทุนในหน่วยลงทุนของกองทุนต่างประเทศที่เน้นกลุ่มธุรกิจแห่งอนาคต เช่น AI, พลังงานสะอาด, และฟินเทค",
            "Invests in global funds focusing on future megatrends including AI, clean energy, and fintech.",
            6, "8.00% - 15.00% p.a.", "Both", "BBLAM"
        ),
        (
            "Mutual Funds", "Mutual Funds",
            "กองทุนเปิดบีแคป โกลบอล มัลติ-แอสเซท (BCAP Global Multi-Asset)", "BCAP Global Multi-Asset Fund",
            "BCAP-GMA",
            "กองทุนผสมจัดพอร์ตสินทรัพย์ทั่วโลกแบบสำเร็จรูป กระจายความเสี่ยงทั้งหุ้น ตราสารหนี้ และสินทรัพย์นอกตลาดตามระดับความเสี่ยง",
            "A global multi-asset portfolio fund, diversifying in stocks, debt, and private markets based on target risk levels.",
            5, "4.00% - 7.00% p.a.", "Both", "BCAP"
        ),
        (
            "Mutual Funds", "SSF",
            "กองทุนเปิดบัวหลวงเพื่อการออม (B-SSF)", "Bualuang Super Savings Fund (B-SSF)",
            "B-SSF",
            "กองทุนรวมเพื่อการออมระยะยาวพร้อมสิทธิ์ลดหย่อนภาษี สามารถเลือกนโยบายลงทุนได้หลากหลายตั้งแต่ความเสี่ยงต่ำถึงสูง",
            "Super Savings Fund (SSF) for long-term savings with tax benefits, offering policies ranging from low to high risk.",
            6, "5.00% - 12.00% p.a.", "Both", "BBLAM"
        ),
        (
            "Mutual Funds", "RMF",
            "กองทุนเปิดบัวหลวงเพื่อการเลี้ยงชีพ (B-RMF)", "Bualuang Retirement Mutual Fund (B-RMF)",
            "B-RMF",
            "กองทุนเพื่อเตรียมความพร้อมสู่วัยเกษียณพร้อมรับสิทธิ์ลดหย่อนภาษี ต้องลงทุนต่อเนื่องจนถึงอายุ 55 ปีบริบูรณ์",
            "Retirement Mutual Fund (RMF) for retirement planning with tax benefits, requiring continuous holding until age 55.",
            6, "5.00% - 12.00% p.a.", "Both", "BBLAM"
        ),
        (
            "Mutual Funds", "Thai ESG",
            "กองทุนเปิดบัวหลวงไทยอีเอสจี (B-THAIESG)", "Bualuang Thai ESG Fund (B-THAIESG)",
            "B-THAIESG",
            "กองทุนรวมที่เน้นลงทุนในบริษัทที่มีการดำเนินธุรกิจอย่างยั่งยืนตามหลัก ESG (Environmental, Social, Governance) ในประเทศไทยเพื่อสิทธิภาษีใหม่",
            "Thai ESG fund investing in sustainable Thai corporations based on ESG principles, eligible for the latest tax deductions.",
            6, "4.00% - 8.00% p.a.", "Both", "BBLAM"
        ),
        # 2. ตราสารหนี้และหุ้นกู้ (Bonds & Debentures)
        (
            "Bonds & Debentures", "Government Bonds",
            "พันธบัตรรัฐบาลออมทรัพย์ กระทรวงการคลัง", "Ministry of Finance Savings Bonds",
            "GOV-BOND",
            "ตราสารหนี้ออกโดยกระทรวงการคลัง ความเสี่ยงต่ำที่สุด ได้รับดอกเบี้ยสม่ำเสมอปีละ 2 ครั้งตามรอบการจำหน่าย",
            "Government savings bonds issued by the Ministry of Finance. Lowest risk with regular coupon payments twice a year.",
            1, "2.20% - 2.80% p.a.", "Both", "BBL"
        ),
        (
            "Bonds & Debentures", "Corporate Debentures",
            "หุ้นกู้ บมจ.ปตท. (PTT Debentures - Investment Grade)", "PTT Public Company Limited Debentures (AAA)",
            "PTT-BOND",
            "หุ้นกู้เอกชนอันดับความน่าเชื่อถือระดับสูงสุด (Investment Grade) ให้ผลตอบแทนในรูปดอกเบี้ยที่มั่นคงและสม่ำเสมอ",
            "High-grade corporate debenture (Investment Grade) offering stable and predictable interest payments.",
            3, "3.20% - 3.80% p.a.", "Both", "BBL"
        ),
        (
            "Bonds & Debentures", "Corporate Debentures",
            "หุ้นกู้ บมจ.แสนสิริ (Siri Debentures - Investment Grade)", "Sansiri Public Company Limited Debentures (BBB+)",
            "SIRI-BOND",
            "หุ้นกู้ภาคเอกชนระดับลงทุน ออกโดยผู้พัฒนาอสังหาริมทรัพย์ชั้นนำ ดอกเบี้ยสูงขึ้นตามระดับความเสี่ยงที่เหมาะสม",
            "Investment-grade corporate debentures issued by a leading developer, offering higher yields aligned with risk.",
            4, "4.20% - 4.80% p.a.", "Both", "BBL"
        ),
        (
            "Bonds & Debentures", "Subordinated Debt",
            "หุ้นกู้ด้อยสิทธิธนาคารกรุงเทพ (Bangkok Bank Subordinated Debt)", "Bangkok Bank Subordinated Debentures",
            "BBL-SUBDEBT",
            "ตราสารหนี้ด้อยสิทธิที่มีลักษณะคล้ายทุน นับเป็นเงินกองทุนชั้นที่ 2 ของธนาคาร ให้ดอกเบี้ยสูงเพื่อชดเชยอันดับความเสี่ยง",
            "Subordinated debt functioning as tier-2 capital of the bank, offering high interest to offset subordinating risks.",
            5, "4.50% - 5.20% p.a.", "Branch", "BBL"
        ),
        # 3. หุ้นและอนุพันธ์ (Equities & Derivatives)
        (
            "Equities & Derivatives", "Common Stock",
            "บัญชีซื้อขายหุ้นสามัญ (SET & mai) ผ่าน บล.บัวหลวง", "Bualuang Securities Equity Trading Account (SET & mai)",
            "BLS-TRADING",
            "เปิดบัญชีลงทุนหุ้นสามัญรายตัวในตลาดหลักทรัพย์แห่งประเทศไทย (SET และ mai) พร้อมบทวิเคราะห์คุณภาพจาก บล.บัวหลวง",
            "Direct trading account for individual common stocks in SET & mai markets, backed by premier Bualuang Securities research.",
            6, "Variable", "Both", "BLS"
        ),
        (
            "Equities & Derivatives", "DR/DRx",
            "ตราสารแสดงสิทธิในหลักทรัพย์ต่างประเทศ DR BABA80 (Alibaba)", "Alibaba Depositary Receipt (DR BABA80)",
            "BABA80",
            "ตราสารแสดงสิทธิในหลักทรัพย์ต่างประเทศ อ้างอิงหุ้น Alibaba ในฮ่องกง ซื้อขายง่ายบนกระดานหุ้นไทยในสกุลเงินบาท",
            "Depositary Receipt (DR) tracking Alibaba Hong Kong shares, easily traded in Thai Baht on the Stock Exchange of Thailand.",
            6, "Variable", "Mobile Banking", "BLS"
        ),
        (
            "Equities & Derivatives", "DR/DRx",
            "ตราสารแสดงสิทธิในหลักทรัพย์ต่างประเทศขนาดเล็ก DRx TENCENT80 (Tencent)", "Tencent Fractional Depositary Receipt (DRx TENCENT80)",
            "TENCENT80X",
            "ตราสารแสดงสิทธิในหลักทรัพย์ต่างประเทศขนาดเล็ก อ้างอิงหุ้น Tencent ซื้อขายเป็นเศษส่วนหุ้นได้ในกระดานไทยนอกเวลาทำการปกติ",
            "Fractional DRx tracking Tencent shares, allowing fractional trading on the SET during extended trading hours.",
            6, "Variable", "Mobile Banking", "BLS"
        ),
        # 4. การลงทุนทางเลือกและสินทรัพย์นอกตลาด (Alternative Investments)
        (
            "Alternative Investments", "Structured Notes",
            "หุ้นกู้อนุพันธ์แฝงธนาคารกรุงเทพ (Structured Notes)", "Bangkok Bank Structured Notes",
            "BBL-SNOTES",
            "หุ้นกู้ที่จ่ายผลตอบแทนเชื่อมโยงกับดัชนี หุ้นอ้างอิง หรืออัตราแลกเปลี่ยน มีสัญญารับประกันเงินต้นบางส่วนหรือเต็มจำนวน",
            "Derivative-linked bonds paying yields tied to benchmark equities, currencies, or indices, with principal protection options.",
            7, "5.00% - 12.00% p.a.", "Branch", "BBL"
        ),
        (
            "Alternative Investments", "Private Fund",
            "บริการจัดพอร์ตกองทุนส่วนบุคคล (Bualuang Private Fund)", "Bualuang Private Fund Service",
            "BBL-PFUND",
            "บริการจัดพอร์ตลงทุนแบบเฉพาะบุคคล ออกแบบโดยผู้จัดการกองทุนมืออาชีพตามเงื่อนไขและเป้าหมายผู้ลงทุนรายใหญ่",
            "Tailored private wealth management designed and managed by expert fund managers, tailored for High Net Worth clients.",
            7, "Customized", "Branch", "BBLAM"
        ),
        # 5. เงินฝากประจำพิเศษ (Special Fixed Deposits)
        (
            "Special Fixed Deposits", "Special Fixed Deposits",
            "เงินฝากประจำพิเศษ 4 เดือน", "Special Fixed Deposit Account - 4 Months",
            "DEP-4M",
            "บัญชีเงินฝากประจำระยะสั้น 4 เดือน ให้ผลตอบแทนแน่นอนและรวดเร็ว ความเสี่ยงต่ำที่สุดเท่ากับการฝากเงินปกติ",
            "Short-term 4-month fixed deposit account providing guaranteed returns, with the absolute lowest risk.",
            1, "1.40% p.a.", "Both", "BBL"
        ),
        (
            "Special Fixed Deposits", "Special Fixed Deposits",
            "เงินฝากประจำพิเศษ 7 เดือน", "Special Fixed Deposit Account - 7 Months",
            "DEP-7M",
            "บัญชีเงินฝากประจำระยะปานกลาง 7 เดือน ดอกเบี้ยสูงกว่าบัญชีออมทรัพย์ทั่วไป ปลอดภัยสูงสุด",
            "Medium-term 7-month fixed deposit account offering competitive yields above standard savings, with top safety.",
            1, "1.65% p.a.", "Both", "BBL"
        ),
        (
            "Special Fixed Deposits", "Special Fixed Deposits",
            "เงินฝากประจำพิเศษ 11 เดือน", "Special Fixed Deposit Account - 11 Months",
            "DEP-11M",
            "บัญชีเงินฝากประจำระยะยาวขึ้นเป็น 11 เดือน ล็อคอัตราดอกเบี้ยสูงเพื่อรับผลตอบแทนสม่ำเสมอในระยะเกือบปี",
            "Longer 11-month fixed deposit account to lock in premium interest rates for safe interest accruals over nearly a year.",
            1, "1.90% p.a.", "Both", "BBL"
        )
    ]
    cursor.executemany("""
        INSERT INTO bbl_products (group_name, subgroup_name, name_th, name_en, ticker, description_th, description_en, risk_level, expected_return, channel, provider)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, bbl_products)

def get_bbl_products(group_name: str = None, risk_profile: str = None):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        query = "SELECT * FROM bbl_products WHERE 1=1"
        params = []
        
        if group_name:
            query += " AND group_name = ?"
            params.append(group_name)
            
        if risk_profile:
            profile = risk_profile.lower().strip()
            if profile == "conservative":
                query += " AND risk_level <= 3"
            elif profile == "balanced":
                query += " AND risk_level <= 5"
                
        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
