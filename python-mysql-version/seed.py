from datetime import date, datetime, timedelta
from werkzeug.security import generate_password_hash
from db import execute_write, query_one
from qr_crypto import encrypt_outer_qr


def seed_database():
    # 1. Demo Accounts across 3 SEPARATE tables
    farmers = [
        (
            "farm_1",
            "Ramesh Patil",
            "9876543210",
            "Baramati",
            "Pune",
            "Maharashtra",
            generate_password_hash("Farmer@123"),
        )
    ]
    for row in farmers:
        execute_write(
            """
            INSERT IGNORE INTO farmers (id, name, mobile, village, district, state, password_hash)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            row,
        )

    manufacturers = [
        (
            "mfg_1",
            "demo@agrocorp.com",
            "AgroCorp Seeds & Crop Science",
            "Vikram Deshmukh",
            "27AABCU9603R1ZM",
            "MH-SEED-2024-0811",
            "9822011223",
            "Plot 42, MIDC Chakan, Pune",
            "Maharashtra",
            "Pune",
            "Approved",
            generate_password_hash("Maker@123"),
        ),
        (
            "mfg_2",
            "new@seedco.com",
            "GreenHarvest SeedCo Pvt Ltd",
            "Sandeep Gill",
            "03AAACG1234F1Z5",
            "PB-SEED-2025-1190",
            "9814099887",
            "Focal Point Phase IV, Ludhiana",
            "Punjab",
            "Ludhiana",
            "Pending",
            generate_password_hash("Maker@123"),
        ),
        (
            "mfg_3",
            "fake@dupseeds.com",
            "DupSeeds Traders",
            "Rakesh Verma",
            "23AAACD9988K1Z1",
            "MP-SEED-2022-0044",
            "9755001122",
            "Sanwer Road Industrial Area, Indore",
            "Madhya Pradesh",
            "Indore",
            "Blocked",
            generate_password_hash("Maker@123"),
        ),
    ]
    for row in manufacturers:
        execute_write(
            """
            INSERT IGNORE INTO manufacturers
            (id, email, business_name, owner_name, gst_number, license_number, phone, address, state, district, status, password_hash)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            row,
        )

    officials = [
        (
            "gov_1",
            "GOV-001",
            "Dr. Anjali Kulkarni",
            "Joint Director (Quality Control)",
            "Department of Agriculture & Farmers Welfare",
            generate_password_hash("Gov@12345"),
        )
    ]
    for row in officials:
        execute_write(
            """
            INSERT IGNORE INTO government_officials
            (id, official_id, name, designation, department, password_hash)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            row,
        )

    # 2. Seed 7 Products (matching prod_1..prod_7, with prod_4 expired and prod_7 recalled)
    today = date.today()
    products = [
        (
            "prod_1", "mfg_1", "Kaveri BollGuard-II Cotton Hybrid", "seed",
            "AgroCorp Seeds & Crop Science", "BT-2026-A1",
            today - timedelta(days=60), today + timedelta(days=300),
            "2 packets (450g each) per acre at 90x60 cm", "Black,Red", "Kharif",
            "Cotton Pink Bollworm", 0, None, None, None,
        ),
        (
            "prod_2", "mfg_1", "AgroShield Emamectin 5% SG", "pesticide",
            "AgroCorp Seeds & Crop Science", "PES-2026-B4",
            today - timedelta(days=45), today + timedelta(days=450),
            "80g per acre in 200L water spray", "Black,Red,Alluvial", "Kharif,Rabi",
            "Fall Armyworm,Cotton Pink Bollworm", 0, None, None, None,
        ),
        (
            "prod_3", "mfg_1", "Punjab Gold HD-3086 Wheat", "seed",
            "AgroCorp Seeds & Crop Science", "WH-2026-C2",
            today - timedelta(days=30), today + timedelta(days=270),
            "40 kg per acre certified seed rate", "Alluvial,Black", "Rabi",
            "Wheat Yellow Rust", 0, None, None, None,
        ),
        (
            "prod_4", "mfg_1", "Malwa JS-9560 Soybean Seed (Expired Lot)", "seed",
            "AgroCorp Seeds & Crop Science", "SOY-2024-EXP",
            today - timedelta(days=520), today - timedelta(days=30),
            "30 kg per acre with Rhizobium culture", "Black", "Kharif",
            "Soybean Charcoal Rot", 0, None, None, None,
        ),
        (
            "prod_5", "mfg_1", "AgroCorp Bio-Potash Granules", "fertilizer",
            "AgroCorp Seeds & Crop Science", "FER-2026-K9",
            today - timedelta(days=20), today + timedelta(days=600),
            "50 kg per acre basal application", "Red,Alluvial,Black", "Kharif,Rabi",
            "Nutrient Deficiency", 0, None, None, None,
        ),
        (
            "prod_6", "mfg_3", "DupSeeds Unverified Maize Mix", "seed",
            "DupSeeds Traders", "DUP-2025-X1",
            today - timedelta(days=120), today + timedelta(days=150),
            "8 kg per acre", "Red,Black", "Kharif",
            "Fall Armyworm", 0, None, None, None,
        ),
        (
            "prod_7", "mfg_1", "Sahyadri PaddyGuard Fungicide (Recalled)", "pesticide",
            "AgroCorp Seeds & Crop Science", "FUN-2026-REC",
            today - timedelta(days=90), today + timedelta(days=240),
            "120g per acre foliar spray", "Alluvial", "Kharif",
            "Rice Blast", 1, "Lab QC detected sub-standard active ingredient concentration (14% below label claim).",
            "government", datetime.now() - timedelta(days=3),
        ),
    ]
    for p in products:
        execute_write(
            """
            INSERT IGNORE INTO products
            (id, manufacturer_id, name, type, company, batch_number, mfg_date, expiry_date,
             dosage, suitable_soils, suitable_seasons, target_diseases,
             is_recalled, recall_reason, recalled_by, recalled_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            p,
        )

    # 3. Seed 70 Dual-QR Packets (10 per product) if not already seeded
    existing_pkt = query_one("SELECT COUNT(*) AS cnt FROM packets")
    if existing_pkt and existing_pkt["cnt"] == 0:
        for p_idx, p in enumerate(products, start=1):
            pid, batch = p[0], p[5]
            outer_payload = encrypt_outer_qr(pid, batch)
            for serial in range(1, 11):
                pkt_id = f"{pid}-PKT-{serial:03d}"
                # Deterministic readable 12-char scratch codes for easy testing
                code_num = 1000 + p_idx * 100 + serial
                scratch = f"AGRI{p_idx:02d}{serial:02d}{code_num}"[:12]
                # Mark serial 10 of prod_1 as already used for easy fake/duplicate testing
                is_used = (pid == "prod_1" and serial == 10)
                execute_write(
                    """
                    INSERT IGNORE INTO packets
                    (id, product_id, batch_number, serial_number, outer_qr_payload, scratch_code, status, redeemed_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        pkt_id,
                        pid,
                        batch,
                        serial,
                        outer_payload,
                        scratch,
                        "used" if is_used else "unused",
                        datetime.now() - timedelta(days=2) if is_used else None,
                    ),
                )

    # 4. Seed 15 Fake Reports across Enforcement Pipeline stages
    reports = [
        ("rep_01", "prod_1", "Kaveri BollGuard-II Cotton Hybrid", "BT-2026-A1", "Kisan Agro Kendra", "Maharashtra", "Pune", "ALREADY_USED", "Scratch foil appeared peeled before purchase.", "Reported", None, None),
        ("rep_02", "prod_2", "AgroShield Emamectin 5% SG", "PES-2026-B4", "Jai Jawan Krishi Seva", "Maharashtra", "Nashik", "INVALID_CODE", "12-char scratch code rejected twice.", "Field Inspection", "SMP-MH-102", "District inspector dispatched to shop."),
        ("rep_03", "prod_6", "DupSeeds Unverified Maize Mix", "DUP-2025-X1", "Malwa Beej Bhandar", "Madhya Pradesh", "Indore", "SUSPICIOUS_SELLER", "Selling unsealed bags in loose weight.", "Lab Analysis", "SMP-MP-204", "Germination test running at Indore Lab."),
        ("rep_04", "prod_7", "Sahyadri PaddyGuard Fungicide (Recalled)", "FUN-2026-REC", "Annadata Agro Store", "Punjab", "Ludhiana", "INVALID_QR", "Sub-standard batch still on shelf.", "Resolved", "SMP-PB-309", "Batch recalled and stock seized."),
        ("rep_05", "prod_1", "Kaveri BollGuard-II Cotton Hybrid", "BT-2026-A1", "Vidarbha Krishi Kendra", "Maharashtra", "Nagpur", "ALREADY_USED", "Duplicate scratch code found on 3 packets.", "Field Inspection", "SMP-MH-115", "Show-cause notice issued."),
        ("rep_06", "prod_3", "Punjab Gold HD-3086 Wheat", "WH-2026-C2", "Doaba Seed Emporium", "Punjab", "Amritsar", "INVALID_CODE", "Printed font smudged, code invalid.", "Reported", None, None),
        ("rep_07", "prod_4", "Malwa JS-9560 Soybean Seed (Expired Lot)", "SOY-2024-EXP", "Narmada Krishi Depot", "Madhya Pradesh", "Ujjain", "SUSPICIOUS_SELLER", "Dealer pasted new sticker over expiry date.", "Lab Analysis", "SMP-MP-219", "Sticker tampering photographed."),
        ("rep_08", "prod_2", "AgroShield Emamectin 5% SG", "PES-2026-B4", "Patel Agro Inputs", "Gujarat", "Rajkot", "INVALID_QR", "Outer QR unreadable and unencrypted.", "Reported", None, None),
        ("rep_09", "prod_1", "Kaveri BollGuard-II Cotton Hybrid", "BT-2026-A1", "Deccan Farm Mart", "Maharashtra", "Aurangabad", "ALREADY_USED", "Code already redeemed 5 days earlier.", "Resolved", "SMP-MH-128", "Counterfeit stock confiscated."),
        ("rep_10", "prod_5", "AgroCorp Bio-Potash Granules", "FER-2026-K9", "Kaveri Fertilizers", "Karnataka", "Belagavi", "INVALID_CODE", "Bag seal broken.", "Reported", None, None),
        ("rep_11", "prod_6", "DupSeeds Unverified Maize Mix", "DUP-2025-X1", "Ganga Krishi Kendra", "Uttar Pradesh", "Lucknow", "SUSPICIOUS_SELLER", "No GST bill provided by shop.", "Field Inspection", "SMP-UP-401", "License check pending."),
        ("rep_12", "prod_3", "Punjab Gold HD-3086 Wheat", "WH-2026-C2", "Satluj Seeds", "Punjab", "Patiala", "ALREADY_USED", "Same scratch code on two bags.", "Lab Analysis", "SMP-PB-322", "Samples sent to PAU lab."),
        ("rep_13", "prod_2", "AgroShield Emamectin 5% SG", "PES-2026-B4", "Saurashtra Beej Ghar", "Gujarat", "Ahmedabad", "INVALID_CODE", "Fake holographic strip.", "Reported", None, None),
        ("rep_14", "prod_4", "Malwa JS-9560 Soybean Seed (Expired Lot)", "SOY-2024-EXP", "Chambal Agro", "Madhya Pradesh", "Bhopal", "SUSPICIOUS_SELLER", "Expired seed sold without invoice.", "Resolved", "SMP-MP-250", "Dealer fined and stock sealed."),
        ("rep_15", "prod_1", "Kaveri BollGuard-II Cotton Hybrid", "BT-2026-A1", "Sahyadri Krishi Mall", "Maharashtra", "Kolhapur", "INVALID_QR", "Suspicious low price, outer QR invalid.", "Reported", None, None),
    ]
    for r in reports:
        execute_write(
            """
            INSERT IGNORE INTO fake_reports
            (id, product_id, product_name, batch_number, seller_shop_name, state, district,
             reason, note, case_status, sample_id, inspector_note)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            r,
        )

    # 5. Seed initial scan history for demo farmer
    execute_write(
        """
        INSERT IGNORE INTO scan_history
        (id, farmer_id, product_id, product_name, company, batch_number, scratch_code_entered, outcome, is_expired, is_seller_blocked, is_recalled)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            "hist_seed_1",
            "farm_1",
            "prod_1",
            "Kaveri BollGuard-II Cotton Hybrid",
            "AgroCorp Seeds & Crop Science",
            "BT-2026-A1",
            "AGRI01011101",
            "GENUINE",
            0,
            0,
            0,
        ),
    )


if __name__ == "__main__":
    seed_database()
    print("Agri Secure MySQL database seeded successfully.")
