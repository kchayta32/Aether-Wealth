import random
from datetime import datetime, timedelta
from database import get_bbl_products

class BBLAdvisorAgent:
    def __init__(self):
        # 4 key news groups recommended for BBL news-driven investing
        self.news_groups = {
            "Macroeconomics": {
                "name_th": "ข่าวเศรษฐกิจมหภาค",
                "name_en": "Macroeconomics",
                "topics": ["นโยบายดอกเบี้ย (Fed/ธปท.)", "เงินเฟ้อ (CPI/PCE)", "การเติบโตเศรษฐกิจ (GDP/PMI)", "นโยบายภาครัฐ"],
                "description": "ข่าวสารที่กระทบต่อภาพรวมของตลาดเงินและตลาดทุนทั้งหมด เช่น อัตราดอกเบี้ย นโยบายภาครัฐ และดัชนีชี้วัดเศรษฐกิจ"
            },
            "Sector & Industry News": {
                "name_th": "ข่าวสารรายอุตสาหกรรม",
                "name_en": "Sector & Industry News",
                "topics": ["เทรนด์นวัตกรรม AI", "พลังงานสะอาด", "ราคาสินค้าโภคภัณฑ์ (น้ำมัน/ทองคำ)", "กฎระเบียบข้อบังคับ"],
                "description": "ข่าวที่ช่วยในการเลือกกลุ่มธุรกิจ (Sector) ที่ได้ประโยชน์ในแต่ละช่วงเวลา เช่น การเติบโตของเทคโนโลยี และทิศทางพลังงาน"
            },
            "Corporate News": {
                "name_th": "ข่าวสารรายบริษัทและผลประกอบการ",
                "name_en": "Corporate News",
                "topics": ["รายงานงบการเงิน (Earnings)", "การดำเนินธุรกิจ (M&A/ผู้บริหาร)", "ปฏิทินสิทธิประโยชน์ (XD/XR/แตกพาร์)"],
                "description": "ข่าวเจาะลึกของหุ้นหรือสินทรัพย์รายตัวโดยตรง เช่น งบการเงินประจำไตรมาส ปฏิทินปันผล และโครงสร้างธุรกิจ"
            },
            "Geopolitics & Global Events": {
                "name_th": "ข่าวภูมิรัฐศาสตร์และสถานการณ์โลก",
                "name_en": "Geopolitics & Global Events",
                "topics": ["ความขัดแย้งระหว่างประเทศ", "สงครามและการคว่ำบาตร", "การเลือกตั้งในประเทศมหาอำนาจ"],
                "description": "เหตุการณ์ไม่คาดคิดที่สร้างความผันผวนอย่างรุนแรงในระยะสั้น เช่น ภาวะสงคราม อัตราภาษีนำเข้า หรือผลการเลือกตั้งใหญ่"
            }
        }

        # Recommended news sources for BBL
        self.news_sources = {
            "domestic": ["Bloomberg Technica (ไทย)", "กรุงเทพธุรกิจ", "ประชาชาติธุรกิจ", "หน้าข่าวการลงทุน BBLAM", "หน้าข่าวการลงทุน BLS"],
            "foreign": ["Bloomberg", "Reuters", "CNBC", "Financial Times"]
        }

    def get_simulated_thai_news(self) -> list:
        """
        Generates realistic high-fidelity financial news headlines aligned with the 4 BBL news categories.
        Includes sentiment scoring and specific impact mappings for BBL products.
        """
        scenarios = [
            # Macroeconomics
            {
                "group": "Macroeconomics",
                "title_th": "กนง. มีมติลดดอกเบี้ยนโยบายลง 0.25% เพื่อกระตุ้นเศรษฐกิจไทยปีนี้",
                "title_en": "MPC cuts policy rate by 0.25% to boost Thai economy this year",
                "source": "กรุงเทพธุรกิจ",
                "sentiment": 0.40,
                "summary_th": "คณะกรรมการนโยบายการเงิน (กนง.) ประกาศปรับลดอัตราดอกเบี้ยลงเพื่อหนุนการเติบโต ส่งผลบวกต่อตลาดตราสารหนี้ระยะยาวและหุ้นปันผลสูง",
                "summary_en": "The Monetary Policy Committee announced a rate cut to support growth, benefiting long-term bonds and high-dividend equities."
            },
            {
                "group": "Macroeconomics",
                "title_th": "เงินเฟ้อไทยเดือนพฤษภาคมขยับเพิ่มขึ้น 1.5% สูงกว่าที่นักวิเคราะห์คาดการณ์เล็กน้อย",
                "title_en": "Thai inflation in May ticks up 1.5%, slightly exceeding analyst estimates",
                "source": "ประชาชาติธุรกิจ",
                "sentiment": -0.15,
                "summary_th": "ดัชนีราคาผู้บริโภคปรับตัวเพิ่มขึ้นตามต้นทุนพลังงาน ส่งสัญญาณว่าอัตราดอกเบี้ยอาจจะยังคงทรงตัวอยู่ในระดับสูงต่อไปอีกระยะหนึ่ง",
                "summary_en": "Consumer price index rose on energy costs, signaling that interest rates might remain plateaued for a longer period."
            },
            {
                "group": "Macroeconomics",
                "title_th": "รัฐบาลไทยเตรียมคลอดมาตรการกระตุ้นเศรษฐกิจเฟสใหม่ ดึงเม็ดเงินลงทุนต่างประเทศเข้าอุตสาหกรรมเป้าหมาย",
                "title_en": "Thai government prepares new economic stimulus package to attract FDI into target sectors",
                "source": "Bloomberg Technica (ไทย)",
                "sentiment": 0.55,
                "summary_th": "กระทรวงการคลังเตรียมอนุมัติมาตรการทางภาษีเพิ่มเติมเพื่อหนุนอุตสาหกรรม BCG และดึงดูดทุนต่างชาติ คาดช่วยหนุนดัชนีหุ้นไทย",
                "summary_en": "Ministry of Finance is set to approve tax measures to boost BCG industries and attract foreign capital, supporting Thai equities."
            },
            # Sector & Industry
            {
                "group": "Sector & Industry News",
                "title_th": "ราคาน้ำมันดิบตลาดโลกพุ่งทะลุ 85 ดอลลาร์ต่อบาร์เรล หลังกลุ่มผู้ผลิตตึงกำลังการผลิตต่อเนื่อง",
                "title_en": "Global crude oil prices surge past $85 per barrel as OPEC tightens supply",
                "source": "Bloomberg",
                "sentiment": 0.25,
                "summary_th": "ราคาน้ำมันดิบเบรนท์ปรับตัวสูงขึ้นจากมาตรการควบคุมกำลังผลิต ส่งผลดีต่อหุ้นกลุ่มพลังงานไทย แต่กดดันต้นทุนภาคการขนส่ง",
                "summary_en": "Brent crude oil prices rose on supply cuts, boosting Thai energy shares but adding pressure to transportation costs."
            },
            {
                "group": "Sector & Industry News",
                "title_th": "กระแสการลงทุน AI ทั่วโลกผลักดันดีมานด์เซมิคอนดักเตอร์และคลาวด์ในเอเชียตะวันออกเฉียงใต้พุ่งสูงเป็นประวัติการณ์",
                "title_en": "Global AI investment boom drives historic cloud and semiconductor demand in Southeast Asia",
                "source": "CNBC",
                "sentiment": 0.65,
                "summary_th": "ยักษ์ใหญ่ไอทีเตรียมตั้งดาต้าเซ็นเตอร์ในประเทศไทย ดึงดูดเม็ดเงินลงทุนมหาศาลและหนุนหุ้นกลุ่มไอทีและเทคโนโลยีในกองทุนรวมฟิวเจอร์",
                "summary_en": "Tech giants prepare data centers in Thailand, attracting massive investments and backing tech mutual funds like B-FUTURE."
            },
            {
                "group": "Sector & Industry News",
                "title_th": "กระทรวงพลังงานปรับเกณฑ์คาร์บอนเครดิต หนุนเอกชนไทยเร่งลงทุนอุตสาหกรรมสีเขียว",
                "title_en": "Energy Ministry updates carbon credit rules, urging Thai private sector to invest green",
                "source": "หน้าข่าวการลงทุน BBLAM",
                "sentiment": 0.45,
                "summary_th": "กฎระเบียบใหม่สร้างโอกาสให้กับกลุ่มธุรกิจที่ดำเนินงานตามหลักความยั่งยืน หนุนการลงทุนในกองทุนประเภทรักษ์โลก Thai ESG",
                "summary_en": "New regulations unlock growth for sustainable businesses, supporting inflows into green funds like B-THAIESG."
            },
            # Corporate News
            {
                "group": "Corporate News",
                "title_th": "บจ. ยักษ์ใหญ่กลุ่มค้าปลีกประกาศงบการเงินไตรมาสแรก กำไรโตแกร่ง 18% จากนักท่องเที่ยวฟื้นตัว",
                "title_en": "Giant retail firm reports strong Q1 earnings, profit surges 18% on tourism recovery",
                "source": "กรุงเทพธุรกิจ",
                "sentiment": 0.50,
                "summary_th": "ผลประกอบการบริษัทจดทะเบียนออกมาดีเกินคาด หนุนดัชนีหุ้นไทยกลุ่มค้าปลีก ดึงดูดผู้ลงทุนที่ชื่นชอบหุ้นสามัญรายตัว",
                "summary_en": "Listed corporate earnings beat expectations, boosting Thai retail stocks and appealing to common equity investors."
            },
            {
                "group": "Corporate News",
                "title_th": "ตลาดหลักทรัพย์เตือนผู้ลงทุน ตรวจสอบปฏิทิน XD เดือนนี้ หุ้นใหญ่เตรียมจ่ายปันผลรวมมูลค่ากว่า 5 หมื่นล้าน",
                "title_en": "SET alerts investors to check XD calendar as large caps ready 50 billion Baht dividends",
                "source": "หน้าข่าวการลงทุน BLS",
                "sentiment": 0.20,
                "summary_th": "ช่วงเวลาทองของนักลงทุนสายปันผล หุ้นกู้และกองทุนรวมผสมที่มีนโยบายจ่ายปันผลสม่ำเสมอได้รับความสนใจเพิ่มขึ้นอย่างมีนัยสำคัญ",
                "summary_en": "Golden period for dividend investors as high-yielding stocks, mixed funds, and fixed-income assets see increased interest."
            },
            # Geopolitics & Global Events
            {
                "group": "Geopolitics & Global Events",
                "title_th": "ความตึงเครียดด้านภาษีการค้าระหว่างสหรัฐฯ และจีนรอบใหม่กดดันดัชนีตลาดหุ้นทั่วโลกผันผวนระยะสั้น",
                "title_en": "Renewed US-China trade tariff tensions cause short-term global market volatility",
                "source": "Financial Times",
                "sentiment": -0.45,
                "summary_th": "มาตรการกำแพงภาษีระลอกใหม่ส่งสัญญาณชะลอตัวของการค้าระหว่างประเทศ แนะนำนักลงทุนกระจายสินทรัพย์ไปฝากประจำพิเศษหรือพันธบัตรปลอดภัย",
                "summary_en": "New tariff measures signal international trade slowdown. Investors are advised to diversify into safe fixed deposits or bonds."
            },
            {
                "group": "Geopolitics & Global Events",
                "title_th": "ผลการเลือกตั้งประเทศผู้นำเศรษฐกิจยุโรป ส่งผลให้เกิดความไม่แน่นอนด้านนโยบายการค้าและการลงทุนร่วม",
                "title_en": "European leadership election outcomes trigger policy uncertainties for joint trade and FDI",
                "source": "Reuters",
                "sentiment": -0.30,
                "summary_th": "ชัยชนะของพรรคฝ่ายค้านเพิ่มความกังวลเรื่องงบประมาณจัดตั้งรัฐบาล แนะนำนักลงทุนปรับลดสัดส่วนหุ้นยุโรปแล้วพักเงินที่กองทุนเงินฝากระยะสั้น",
                "summary_en": "Opposition party victory sparks budget concerns. Investors are advised to trim European equities and park in short-term assets."
            }
        ]
        
        # Shuffle a bit and return 6 items
        selected = random.sample(scenarios, 6)
        
        # Add publication times
        for i, item in enumerate(selected):
            pub_date = (datetime.now() - timedelta(hours=i*3 + random.randint(0, 2))).strftime("%Y-%m-%d %H:%M:%S")
            item["published"] = pub_date
            
        return selected

    def analyze_news_impact_on_bbl_products(self, selected_news: list, risk_profile: str) -> dict:
        """
        Analyzes the chosen/recent news headlines and derives:
        - Sentiment adjustments for BBL's 5 product groups.
        - Custom advice based on the prevailing headlines.
        """
        profile = risk_profile.lower().strip()
        
        # Default sentiment values
        sentiments = {
            "Mutual Funds": 0.0,
            "Bonds & Debentures": 0.0,
            "Equities & Derivatives": 0.0,
            "Alternative Investments": 0.0,
            "Special Fixed Deposits": 0.0
        }
        
        # Aggregate sentiments from news articles
        for news in selected_news:
            group = news["group"]
            sentiment = news["sentiment"]
            
            # Map news groups to product impacts
            if group == "Macroeconomics":
                # Rate cuts (+ sentiment) usually boost Equities & Mutual Funds, and make fixed deposits less attractive relatively.
                # Rate hikes (- sentiment) make fixed deposits and short-term bonds more attractive, and hit equities.
                if sentiment > 0:
                    sentiments["Equities & Derivatives"] += sentiment * 0.4
                    sentiments["Mutual Funds"] += sentiment * 0.4
                    sentiments["Bonds & Debentures"] += sentiment * 0.2
                    sentiments["Special Fixed Deposits"] -= sentiment * 0.1
                else:
                    sentiments["Equities & Derivatives"] += sentiment * 0.5
                    sentiments["Mutual Funds"] += sentiment * 0.3
                    sentiments["Special Fixed Deposits"] += abs(sentiment) * 0.3
                    sentiments["Bonds & Debentures"] += sentiment * 0.1
                    
            elif group == "Sector & Industry News":
                # Technological growth fuels Equities, Mutual Funds (B-FUTURE), and Alternative investments.
                sentiments["Equities & Derivatives"] += sentiment * 0.5
                sentiments["Mutual Funds"] += sentiment * 0.4
                sentiments["Alternative Investments"] += sentiment * 0.3
                
            elif group == "Corporate News":
                # Strong earnings boost Equities & Mutual Funds (B-ACTIVE).
                sentiments["Equities & Derivatives"] += sentiment * 0.6
                sentiments["Mutual Funds"] += sentiment * 0.3
                
            elif group == "Geopolitics & Global Events":
                # Conflicts / Sanctions hurt Equities & Alternatives, but drive demand for safe havens (Special Fixed Deposits, Government Bonds)
                if sentiment < 0:
                    sentiments["Equities & Derivatives"] += sentiment * 0.6
                    sentiments["Alternative Investments"] += sentiment * 0.4
                    sentiments["Special Fixed Deposits"] += abs(sentiment) * 0.5
                    sentiments["Bonds & Debentures"] += abs(sentiment) * 0.3
                    sentiments["Mutual Funds"] += sentiment * 0.2

        # Normalize/Clamp sentiments between -1.0 and 1.0
        for k in sentiments:
            sentiments[k] = round(max(-1.0, min(1.0, sentiments[k])), 2)
            
        # Formulate advice cards based on aggregated sentiment
        advice_cards = []
        
        # 1. Macro Advice
        macro_news = [n for n in selected_news if n["group"] == "Macroeconomics"]
        if macro_news:
            avg_macro_sent = sum(n["sentiment"] for n in macro_news) / len(macro_news)
            if avg_macro_sent > 0.15:
                advice_cards.append({
                    "title_th": "นโยบายดอกเบี้ยขาลง / มาตรการรัฐกระตุ้นตลาด",
                    "title_en": "Easing Interest Rate Cycle / Stimulus Boost",
                    "content_th": "ข่าวสารมหภาคเชิงบวก เอื้อให้ บลจ.บัวหลวง เพิ่มน้ำหนักในกองทุนหุ้นไทย B-ACTIVE และกองทุนผสม B-INCOME เพื่อรับโอกาสปันผลและมูลค่าโตขึ้น ส่วนเงินฝากประจำพิเศษสามารถใช้เป็นแหล่งพักเงินที่ให้ดอกเบี้ยแน่นอนได้ดี",
                    "content_en": "Positive macro news suggests raising weights in BBLAM's B-ACTIVE (Thai equity) and B-INCOME (mixed income) to harvest dividends and growth. Special Fixed Deposits remain excellent secure vaults for short-term parking."
                })
            else:
                advice_cards.append({
                    "title_th": "นโยบายการเงินตึงตัว / เฝ้าระวังเงินเฟ้อ",
                    "title_en": "Monetary Tightening / Inflation Alert",
                    "content_th": "เงินเฟ้อขยับสร้างแรงกดดันต่อราคาสินทรัพย์เสี่ยง แนะนำเพิ่มความคุ้มครองพอร์ตด้วย เงินฝากประจำพิเศษ 7 หรือ 11 เดือน และ พันธบัตรรัฐบาล ซึ่งให้ดอกเบี้ยสูงปลอดภัยสูงสุด",
                    "content_en": "Inflation pressures risky assets. Safeguard your capital by increasing holdings in Special Fixed Deposits (7M/11M) and Government Bonds, securing top-tier yield with supreme safety."
                })

        # 2. Tech / Sector Advice
        sector_news = [n for n in selected_news if n["group"] == "Sector & Industry News"]
        if sector_news:
            avg_sec_sent = sum(n["sentiment"] for n in sector_news) / len(sector_news)
            if avg_sec_sent > 0.2:
                advice_cards.append({
                    "title_th": "อุตสาหกรรมเทคโนโลยี AI และ ความยั่งยืนเติบโตเด่น",
                    "title_en": "AI Innovation & ESG Sectors Outperforming",
                    "content_th": "ดีมานด์ด้าน AI และเกณฑ์คาร์บอนใหม่เป็นบวกต่อกองทุน B-FUTURE (เน้นเมกะเทรนด์โลก) และ B-THAIESG (ลดภาษีรักษ์โลก) สามารถลงทุนเพิ่มเพื่อจับกระแสระยะยาว",
                    "content_en": "AI demand and updated carbon rules support B-FUTURE (global megatrends) and B-THAIESG (sustainable tax-deductible). Accumulate units for long-term thematic growth."
                })
                
        # 3. Geopolitics Advice
        geo_news = [n for n in selected_news if n["group"] == "Geopolitics & Global Events"]
        if geo_news:
            avg_geo_sent = sum(n["sentiment"] for n in geo_news) / len(geo_news)
            if avg_geo_sent < -0.15:
                advice_cards.append({
                    "title_th": "ภูมิรัฐศาสตร์ปั่นป่วน / สงครามการค้าตึงเครียด",
                    "title_en": "Geopolitical Tensions / Trade Friction",
                    "content_th": "ตลาดทั่วโลกผันผวนจากกำแพงภาษีและการค้าชะลอตัว หลีกเลี่ยงความเสี่ยงสูงโดยกระจายมาที่ตราสารหนี้ พันธบัตรรัฐบาล หรือเงินฝากประจำพิเศษของธนาคารกรุงเทพ เพื่อป้องกันเงินต้น",
                    "content_en": "Global markets fluctuate due to tariffs and trade slowing down. Hedging high risks by transferring capital to debt securities, Government Bonds, or Bangkok Bank Special Fixed Deposits to secure your principal."
                })

        return {
            "product_sentiments": sentiments,
            "advice_cards": advice_cards
        }

    def recommend_bbl_portfolio(self, capital: float, risk_profile: str, selected_news: list) -> dict:
        """
        Core recommendation engine. Matches Bangkok Bank's 5 main product lines to user constraints
        and news environment. Calculates targeted allocation percentages.
        """
        profile = risk_profile.lower().strip()
        
        # 1. Fetch available products filtered by risk profile from SQLite
        all_products = get_bbl_products(risk_profile=risk_profile)
        
        # 2. Run news impact analysis to get adjusted sentiment for each group
        impact = self.analyze_news_impact_on_bbl_products(selected_news, risk_profile)
        product_sentiments = impact["product_sentiments"]
        
        # 3. Calculate target weights for the 5 groups based on risk profile and sentiment
        # Base weights by risk profile:
        # Conservative: Fixed Deposits (40%), Bonds & Debentures (40%), Mutual Funds (20%), Equities (0%), Alternatives (0%)
        # Balanced: Fixed Deposits (15%), Bonds & Debentures (35%), Mutual Funds (30%), Equities (15%), Alternatives (5%)
        # Aggressive: Fixed Deposits (5%), Bonds & Debentures (15%), Mutual Funds (40%), Equities (30%), Alternatives (10%)
        if profile == "conservative":
            weights = {
                "Special Fixed Deposits": 0.40,
                "Bonds & Debentures": 0.40,
                "Mutual Funds": 0.20,
                "Equities & Derivatives": 0.00,
                "Alternative Investments": 0.00
            }
        elif profile == "balanced":
            weights = {
                "Special Fixed Deposits": 0.15,
                "Bonds & Debentures": 0.35,
                "Mutual Funds": 0.30,
                "Equities & Derivatives": 0.15,
                "Alternative Investments": 0.05
            }
        else:  # aggressive
            weights = {
                "Special Fixed Deposits": 0.05,
                "Bonds & Debentures": 0.15,
                "Mutual Funds": 0.40,
                "Equities & Derivatives": 0.30,
                "Alternative Investments": 0.10
            }
            
        # Adjust weights dynamically based on news sentiment
        # Positive sentiment in a category increases its allocation, negative reduces it, shifting to/from Special Fixed Deposits or Bonds
        adjusted_weights = weights.copy()
        total_shift = 0.0
        
        for group, sentiment in product_sentiments.items():
            if group in adjusted_weights and adjusted_weights[group] > 0.0:
                # scale change: e.g. sentiment of 0.5 modifies weight by up to 20% of its base
                change = adjusted_weights[group] * sentiment * 0.30
                # Don't let weight drop to zero if it was active
                new_w = max(0.02, adjusted_weights[group] + change)
                shift = new_w - adjusted_weights[group]
                adjusted_weights[group] = new_w
                total_shift += shift
                
        # Re-balance weights so they sum to 1.0 by adjusting Fixed Deposits (or Bonds if FD is inactive)
        if "Special Fixed Deposits" in adjusted_weights and adjusted_weights["Special Fixed Deposits"] > 0:
            adjusted_weights["Special Fixed Deposits"] = max(0.02, adjusted_weights["Special Fixed Deposits"] - total_shift)
        else:
            # Shift to Bonds
            adjusted_weights["Bonds & Debentures"] = max(0.02, adjusted_weights["Bonds & Debentures"] - total_shift)
            
        # Re-normalize just to be perfectly mathematically precise (sum = 1.0)
        total_w = sum(adjusted_weights.values())
        for k in adjusted_weights:
            adjusted_weights[k] = round(adjusted_weights[k] / total_w, 4)
            
        # 4. Filter and select the best matching products from the database for each group
        # Map our seeded database items into the results
        allocations = []
        for group, weight in adjusted_weights.items():
            if weight <= 0.01:
                continue
                
            group_products = [p for p in all_products if p["group_name"] == group]
            
            # Sort products by risk level (lower risk is preferred for Conservative, higher return indicators for Aggressive)
            if profile == "conservative":
                sorted_products = sorted(group_products, key=lambda x: x["risk_level"])
            else:
                sorted_products = sorted(group_products, key=lambda x: x["risk_level"], reverse=True)
                
            # Limit recommendations to top 2-3 products per group
            selected_products = sorted_products[:3]
            
            allocated_cash = round(weight * capital, 2)
            
            product_list = []
            for p in selected_products:
                product_list.append({
                    "id": p["id"],
                    "name_th": p["name_th"],
                    "name_en": p["name_en"],
                    "ticker": p["ticker"],
                    "description_th": p["description_th"],
                    "description_en": p["description_en"],
                    "risk_level": p["risk_level"],
                    "expected_return": p["expected_return"],
                    "channel": p["channel"],
                    "provider": p["provider"]
                })
                
            allocations.append({
                "group_name": group,
                "target_weight": round(weight, 4),
                "allocated_cash": allocated_cash,
                "products": product_list
            })
            
        # Compile channels guides
        # Group recommendations by investable channel
        channels_guide = {
            "MobileBanking": {
                "title_th": "📲 ลงทุนผ่านแอป Bangkok Bank Mobile Banking",
                "title_en": "📲 Invest via Bangkok Bank Mobile Banking",
                "items_th": [
                    "เปิดบัญชีกองทุนรวม ซื้อ ขาย หรือสับเปลี่ยนกองทุน BBLAM และ BCAP ได้ง่าย ๆ ตลอด 24 ชม.",
                    "จองซื้อหุ้นกู้เอกชนปฐมภูมิที่ธนาคารกรุงเทพเป็นผู้จัดจำหน่ายหลักรายไตรมาส",
                    "เปิดบัญชีเงินฝากประจำพิเศษและโอนเงินฝากได้ด้วยตัวเองทันที",
                    "ซื้อขายและติดตามผลตอบแทนตราสารแสดงสิทธิ DR / DRx (BABA80, TENCENT80) บนกระดานหุ้นไทย"
                ],
                "items_en": [
                    "Open mutual fund accounts, buy, sell, or switch BBLAM & BCAP funds instantly 24/7.",
                    "Subscribe to primary corporate debentures distributed by Bangkok Bank.",
                    "Open special fixed deposit accounts and transfer funds directly on the app.",
                    "Trade and monitor DR / DRx (BABA80, TENCENT80) foreign listings easily on the Thai stock board."
                ]
            },
            "Branch": {
                "title_th": "🏢 ติดต่อสาขาธนาคารกรุงเทพ / ผู้จัดการความสัมพันธ์ลูกค้า (Relationship Manager)",
                "title_en": "🏢 Visit Bangkok Bank Branch or contact your Relationship Manager (RM)",
                "items_th": [
                    "รับคำปรึกษาเชิงลึกจากผู้เชี่ยวชาญด้านการลงทุนที่ได้รับใบอนุญาต",
                    "จองซื้อหรือทำรายการหลักทรัพย์พิเศษ เช่น หุ้นกู้ด้อยสิทธิ และ Structured Notes (หุ้นกู้อนุพันธ์แฝง)",
                    "เปิดใช้บริการและปรึกษากองทุนส่วนบุคคล (Private Fund) สำหรับลูกค้าเงินลงทุนสูง"
                ],
                "items_en": [
                    "Obtain advanced advisory from licensed Relationship Managers and wealth specialists.",
                    "Subscribe or trade specialized instruments like Subordinated Debt and Structured Notes.",
                    "Open and manage Private Fund services tailored for High Net Worth clients."
                ]
            }
        }

        # Calculate portfolio summary parameters
        # Heuristic calculation for expected return
        expected_return_score = 0.0
        for item in allocations:
            w = item["target_weight"]
            # Extract numerical return from expected_return strings
            returns = []
            for p in item["products"]:
                ret_str = p["expected_return"]
                # parse like "1.20% - 1.80% p.a." or "1.40% p.a."
                num_part = ret_str.replace("p.a.", "").replace("%", "").strip()
                if "-" in num_part:
                    parts = num_part.split("-")
                    try:
                        returns.append((float(parts[0]) + float(parts[1])) / 2.0)
                    except ValueError:
                        returns.append(5.0) # default if parsing fail
                elif "variable" in num_part.lower() or "customized" in num_part.lower():
                    returns.append(8.0 if profile == "aggressive" else 5.0)
                else:
                    try:
                        returns.append(float(num_part))
                    except ValueError:
                        returns.append(4.0)
            avg_ret = sum(returns) / len(returns) if returns else 3.0
            expected_return_score += w * avg_ret
            
        return {
            "capital": capital,
            "risk_profile": risk_profile,
            "expected_return": round(expected_return_score, 2),
            "allocations": allocations,
            "advice_cards": impact["advice_cards"],
            "channels_guide": channels_guide,
            "news_sources": self.news_sources,
            "news_groups": self.news_groups
        }

if __name__ == "__main__":
    advisor = BBLAdvisorAgent()
    news = advisor.get_simulated_thai_news()
    res = advisor.recommend_bbl_portfolio(100000, "Balanced", news)
    print("BBL Recommendation test success. Categories allocated:", len(res["allocations"]))
