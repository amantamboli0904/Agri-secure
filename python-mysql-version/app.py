import csv
import datetime as dt
import functools
import hmac
import io
import os
import secrets
import string
import time
import uuid

from dotenv import load_dotenv
from flask import (
    Flask,
    Response,
    abort,
    flash,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash

from catalog import CROP_RECOMMENDATIONS, DISEASES_DATA, INDIA_STATES_DISTRICTS
from db import execute_write, query_all, query_one
from i18n import TRANSLATIONS
from qr_crypto import decrypt_outer_qr, encrypt_outer_qr, make_qr_data_uri

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
)

INACTIVITY_TIMEOUT_SECONDS = 30 * 60
MAX_FAILED_ATTEMPTS = 5
LOCKOUT_SECONDS = 60

ROLE_HOME = {
    "farmer": "farmer_verify",
    "manufacturer": "manufacturer_products",
    "government": "government_dashboard",
}

ROLE_LABELS = {
    "farmer": "Farmer",
    "manufacturer": "Manufacturer",
    "government": "Government Official",
}


def t(key: str) -> str:
    lang = session.get("lang", "en")
    return TRANSLATIONS.get(lang, TRANSLATIONS["en"]).get(key, TRANSLATIONS["en"].get(key, key))


def get_csrf_token() -> str:
    token = session.get("_csrf_token")
    if not token:
        token = secrets.token_urlsafe(32)
        session["_csrf_token"] = token
    return token


@app.context_processor
def inject_globals():
    return {
        "t": t,
        "lang": session.get("lang", "en"),
        "csrf_token": get_csrf_token(),
        "current_user": {
            "id": session.get("user_id"),
            "role": session.get("role"),
            "name": session.get("name"),
            "login_time": session.get("login_time"),
        }
        if session.get("user_id")
        else None,
        "states_districts": INDIA_STATES_DISTRICTS,
    }


@app.before_request
def enforce_csrf_and_inactivity():
    # Skip static files
    if request.endpoint == "static":
        return None

    # Enforce 30-minute inactivity timeout for logged-in sessions
    if session.get("user_id"):
        now = time.time()
        last_active = session.get("last_active", now)
        if now - last_active > INACTIVITY_TIMEOUT_SECONDS:
            session.clear()
            flash("Session timed out after 30 minutes of inactivity. Please sign in again.", "warning")
            return redirect(url_for("login_landing"))
        session["last_active"] = now

    # CSRF check on every POST request
    if request.method == "POST":
        expected = session.get("_csrf_token", "")
        provided = request.form.get("_csrf_token", "")
        if not expected or not provided or not hmac.compare_digest(expected, provided):
            abort(400, description="Invalid or missing CSRF token.")
    return None


@app.after_request
def disable_back_button_caching(response: Response) -> Response:
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0, private"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response


def role_required(expected_role: str):
    def decorator(view_fn):
        @functools.wraps(view_fn)
        def wrapped(*args, **kwargs):
            if not session.get("user_id"):
                flash("Please log in to continue.", "warning")
                return redirect(url_for("login_landing"))
            actual_role = session.get("role")
            if actual_role != expected_role:
                flash(t("access_denied"), "error")
                return redirect(url_for(ROLE_HOME.get(actual_role, "login_landing")))
            return view_fn(*args, **kwargs)

        return wrapped

    return decorator


# ---------------------------------------------------------------------------
# Lockout & Cross-Role Authentication Helpers
# ---------------------------------------------------------------------------
def get_lockout_remaining(role: str) -> int:
    row = query_one("SELECT attempts, locked_until FROM login_lockouts WHERE role = %s", (role,))
    if not row or not row["locked_until"]:
        return 0
    now = dt.datetime.now()
    if row["locked_until"] > now:
        return int((row["locked_until"] - now).total_seconds()) + 1
    return 0


def record_failed_attempt(role: str) -> int:
    row = query_one("SELECT attempts FROM login_lockouts WHERE role = %s", (role,))
    attempts = (row["attempts"] if row else 0) + 1
    locked_until = None
    if attempts >= MAX_FAILED_ATTEMPTS:
        locked_until = dt.datetime.now() + dt.timedelta(seconds=LOCKOUT_SECONDS)
    execute_write(
        """
        INSERT INTO login_lockouts (role, attempts, locked_until)
        VALUES (%s, %s, %s)
        ON DUPLICATE KEY UPDATE attempts = VALUES(attempts), locked_until = VALUES(locked_until)
        """,
        (role, attempts, locked_until),
    )
    return max(0, MAX_FAILED_ATTEMPTS - attempts)


def reset_lockout(role: str):
    execute_write(
        """
        INSERT INTO login_lockouts (role, attempts, locked_until)
        VALUES (%s, 0, NULL)
        ON DUPLICATE KEY UPDATE attempts = 0, locked_until = NULL
        """,
        (role,),
    )


def exists_in_other_role(current_role: str, identifier: str) -> bool:
    ident = identifier.strip()
    if current_role != "farmer":
        if query_one("SELECT id FROM farmers WHERE mobile = %s", (ident,)):
            return True
    if current_role != "manufacturer":
        if query_one("SELECT id FROM manufacturers WHERE LOWER(email) = LOWER(%s)", (ident,)):
            return True
    if current_role != "government":
        if query_one("SELECT id FROM government_officials WHERE UPPER(official_id) = UPPER(%s)", (ident,)):
            return True
    return False


def start_user_session(user_id: str, role: str, name: str):
    lang = session.get("lang", "en")
    session.clear()
    session["lang"] = lang
    session["_csrf_token"] = secrets.token_urlsafe(32)
    session["user_id"] = user_id
    session["role"] = role
    session["name"] = name
    session["login_time"] = dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    session["last_active"] = time.time()


def generate_scratch_code() -> str:
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(12))


def safe_csv_cell(val) -> str:
    text = "" if val is None else str(val)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


# ---------------------------------------------------------------------------
# Public Routes: Landing, Language Switch, Role Logins, Logout
# ---------------------------------------------------------------------------
@app.route("/")
def login_landing():
    if session.get("user_id") and session.get("role") in ROLE_HOME:
        return redirect(url_for(ROLE_HOME[session["role"]]))
    return render_template("login_landing.html")


@app.route("/set-lang/<lang_code>")
def set_lang(lang_code: str):
    if lang_code in TRANSLATIONS:
        session["lang"] = lang_code
    next_url = request.referrer or url_for("login_landing")
    return redirect(next_url)


@app.route("/logout", methods=["POST"])
def logout():
    lang = session.get("lang", "en")
    session.clear()
    session["lang"] = lang
    flash("You have been logged out securely.", "info")
    return redirect(url_for("login_landing"))


@app.route("/login/farmer", methods=["GET", "POST"])
def login_farmer():
    if session.get("user_id"):
        return redirect(url_for(ROLE_HOME.get(session.get("role", ""), "login_landing")))

    mode = request.args.get("mode", "login")
    if request.method == "POST":
        action = request.form.get("action", "login")
        if action == "signup":
            mode = "signup"
            name = request.form.get("name", "").strip()
            mobile = request.form.get("mobile", "").strip()
            village = request.form.get("village", "").strip()
            district = request.form.get("district", "").strip()
            state = request.form.get("state", "").strip()
            password = request.form.get("password", "")
            if not all([name, mobile, village, district, state, password]) or len(mobile) != 10 or not mobile.isdigit():
                flash("Enter a valid 10-digit mobile number, all location fields, and password (min 6 chars).", "error")
            elif len(password) < 6:
                flash("Password must be at least 6 characters.", "error")
            elif query_one("SELECT id FROM farmers WHERE mobile = %s", (mobile,)):
                flash("This mobile number is already registered as a Farmer.", "error")
            else:
                new_id = f"farm_{uuid.uuid4().hex[:10]}"
                execute_write(
                    """
                    INSERT INTO farmers (id, name, mobile, village, district, state, password_hash)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    (new_id, name, mobile, village, district, state, generate_password_hash(password)),
                )
                start_user_session(new_id, "farmer", name)
                flash("Farmer account created and signed in!", "success")
                return redirect(url_for("farmer_verify"))
        else:
            remaining_lock = get_lockout_remaining("farmer")
            if remaining_lock > 0:
                flash(f"Too many failed attempts. Farmer login locked for {remaining_lock}s.", "error")
                return render_template("login_role.html", portal_role="farmer", mode="login", lock_seconds=remaining_lock)

            mobile = request.form.get("identifier", "").strip()
            password = request.form.get("password", "")
            user = query_one("SELECT * FROM farmers WHERE mobile = %s", (mobile,))
            if not user:
                if exists_in_other_role("farmer", mobile):
                    flash("This account is not registered as a Farmer.", "error")
                else:
                    left = record_failed_attempt("farmer")
                    flash(f"Invalid mobile number or password. {left} attempts remaining before 1-minute lock.", "error")
            elif not check_password_hash(user["password_hash"], password):
                left = record_failed_attempt("farmer")
                flash(f"Invalid mobile number or password. {left} attempts remaining before 1-minute lock.", "error")
            else:
                reset_lockout("farmer")
                start_user_session(user["id"], "farmer", user["name"])
                return redirect(url_for("farmer_verify"))

    return render_template(
        "login_role.html",
        portal_role="farmer",
        mode=mode,
        lock_seconds=get_lockout_remaining("farmer"),
    )


@app.route("/login/manufacturer", methods=["GET", "POST"])
def login_manufacturer():
    if session.get("user_id"):
        return redirect(url_for(ROLE_HOME.get(session.get("role", ""), "login_landing")))

    mode = request.args.get("mode", "login")
    if request.method == "POST":
        action = request.form.get("action", "login")
        if action == "signup":
            mode = "signup"
            business_name = request.form.get("business_name", "").strip()
            owner_name = request.form.get("owner_name", "").strip()
            email = request.form.get("email", "").strip().lower()
            gst_number = request.form.get("gst_number", "").strip().upper()
            license_number = request.form.get("license_number", "").strip().upper()
            phone = request.form.get("phone", "").strip()
            address = request.form.get("address", "").strip()
            state = request.form.get("state", "").strip()
            district = request.form.get("district", "").strip()
            password = request.form.get("password", "")

            if not all([business_name, owner_name, email, gst_number, license_number, phone, address, state, district, password]):
                flash("All business, GST, license, address, and password fields are required.", "error")
            elif len(password) < 6:
                flash("Password must be at least 6 characters.", "error")
            elif query_one("SELECT id FROM manufacturers WHERE LOWER(email) = LOWER(%s)", (email,)):
                flash("This email is already registered as a Manufacturer.", "error")
            else:
                new_id = f"mfg_{uuid.uuid4().hex[:10]}"
                execute_write(
                    """
                    INSERT INTO manufacturers
                    (id, email, business_name, owner_name, gst_number, license_number, phone, address, state, district, status, password_hash)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'Pending', %s)
                    """,
                    (
                        new_id,
                        email,
                        business_name,
                        owner_name,
                        gst_number,
                        license_number,
                        phone,
                        address,
                        state,
                        district,
                        generate_password_hash(password),
                    ),
                )
                flash("Manufacturer registered with status Pending. Your account is awaiting government approval.", "info")
                return redirect(url_for("login_manufacturer"))
        else:
            remaining_lock = get_lockout_remaining("manufacturer")
            if remaining_lock > 0:
                flash(f"Too many failed attempts. Manufacturer login locked for {remaining_lock}s.", "error")
                return render_template("login_role.html", portal_role="manufacturer", mode="login", lock_seconds=remaining_lock)

            email = request.form.get("identifier", "").strip().lower()
            password = request.form.get("password", "")
            user = query_one("SELECT * FROM manufacturers WHERE LOWER(email) = LOWER(%s)", (email,))
            if not user:
                if exists_in_other_role("manufacturer", email):
                    flash("This account is not registered as a Manufacturer.", "error")
                else:
                    left = record_failed_attempt("manufacturer")
                    flash(f"Invalid email or password. {left} attempts remaining before 1-minute lock.", "error")
            elif not check_password_hash(user["password_hash"], password):
                left = record_failed_attempt("manufacturer")
                flash(f"Invalid email or password. {left} attempts remaining before 1-minute lock.", "error")
            elif user["status"] == "Pending":
                flash("Your account is awaiting government approval.", "warning")
            elif user["status"] == "Blocked":
                flash("Your account has been blocked by the government.", "error")
            else:
                reset_lockout("manufacturer")
                start_user_session(user["id"], "manufacturer", user["business_name"])
                return redirect(url_for("manufacturer_products"))

    return render_template(
        "login_role.html",
        portal_role="manufacturer",
        mode=mode,
        lock_seconds=get_lockout_remaining("manufacturer"),
    )


@app.route("/login/government", methods=["GET", "POST"])
def login_government():
    if session.get("user_id"):
        return redirect(url_for(ROLE_HOME.get(session.get("role", ""), "login_landing")))

    if request.method == "POST":
        remaining_lock = get_lockout_remaining("government")
        if remaining_lock > 0:
            flash(f"Too many failed attempts. Government login locked for {remaining_lock}s.", "error")
            return render_template("login_role.html", portal_role="government", mode="login", lock_seconds=remaining_lock)

        official_id = request.form.get("identifier", "").strip().upper()
        password = request.form.get("password", "")
        user = query_one("SELECT * FROM government_officials WHERE UPPER(official_id) = UPPER(%s)", (official_id,))
        if not user:
            if exists_in_other_role("government", official_id):
                flash("This account is not registered as a Government Official.", "error")
            else:
                left = record_failed_attempt("government")
                flash(f"Invalid Official ID or password. {left} attempts remaining before 1-minute lock.", "error")
        elif not check_password_hash(user["password_hash"], password):
            left = record_failed_attempt("government")
            flash(f"Invalid Official ID or password. {left} attempts remaining before 1-minute lock.", "error")
        else:
            reset_lockout("government")
            start_user_session(user["id"], "government", user["name"])
            return redirect(url_for("government_dashboard"))

    return render_template(
        "login_role.html",
        portal_role="government",
        mode="login",
        lock_seconds=get_lockout_remaining("government"),
    )


# ---------------------------------------------------------------------------
# FARMER PORTAL (/farmer/*)
# ---------------------------------------------------------------------------
@app.route("/farmer/verify", methods=["GET", "POST"])
@role_required("farmer")
def farmer_verify():
    sample_packets = query_all(
        """
        SELECT pk.id, pk.product_id, pk.batch_number, pk.outer_qr_payload, pk.scratch_code, pk.status,
               pr.name AS product_name, pr.is_recalled, pr.expiry_date
        FROM packets pk
        JOIN products pr ON pr.id = pk.product_id
        ORDER BY pk.product_id, pk.serial_number
        LIMIT 25
        """
    )

    step1_product = None
    step1_error = None
    verification_result = None
    selected_soil = request.values.get("soil", "Black")
    selected_season = request.values.get("season", "Kharif")
    raw_qr = request.values.get("outer_qr_payload", "").strip()

    if request.method == "POST":
        step = request.form.get("step", "1")
        if step == "1":
            decoded = decrypt_outer_qr(raw_qr)
            if not decoded:
                step1_error = t("possibly_fake")
                execute_write(
                    """
                    INSERT INTO scan_history
                    (id, farmer_id, product_id, product_name, company, batch_number, scratch_code_entered, outcome, is_expired, is_seller_blocked, is_recalled)
                    VALUES (%s, %s, NULL, 'Unrecognized / Tampered Outer QR', 'Unknown', NULL, NULL, 'POSSIBLY_FAKE_QR', 0, 0, 0)
                    """,
                    (f"hist_{uuid.uuid4().hex[:10]}", session["user_id"]),
                )
            else:
                prod = query_one(
                    """
                    SELECT pr.*, mf.status AS mfg_status
                    FROM products pr
                    JOIN manufacturers mf ON mf.id = pr.manufacturer_id
                    WHERE pr.id = %s
                    """,
                    (decoded["productId"],),
                )
                if not prod:
                    step1_error = t("possibly_fake")
                else:
                    prod["is_expired"] = bool(prod["expiry_date"] and prod["expiry_date"] < dt.date.today())
                    prod["is_seller_blocked"] = prod["mfg_status"] == "Blocked"
                    soils = [s.strip() for s in prod["suitable_soils"].split(",")]
                    seasons = [s.strip() for s in prod["suitable_seasons"].split(",")]
                    prod["soil_mismatch"] = selected_soil not in soils
                    prod["season_mismatch"] = selected_season not in seasons
                    step1_product = prod

        elif step == "2":
            product_id = request.form.get("product_id", "").strip()
            scratch_code = request.form.get("scratch_code", "").strip().upper()
            prod = query_one(
                """
                SELECT pr.*, mf.status AS mfg_status
                FROM products pr
                JOIN manufacturers mf ON mf.id = pr.manufacturer_id
                WHERE pr.id = %s
                """,
                (product_id,),
            )
            if not prod:
                flash("Product record missing.", "error")
                return redirect(url_for("farmer_verify"))

            prod["is_expired"] = bool(prod["expiry_date"] and prod["expiry_date"] < dt.date.today())
            prod["is_seller_blocked"] = prod["mfg_status"] == "Blocked"
            step1_product = prod

            if len(scratch_code) < 8:
                flash("Enter the complete 12-character scratch code revealed under the foil.", "error")
            else:
                # Atomic one-time redemption check
                redeemed_rows = execute_write(
                    """
                    UPDATE packets
                    SET status = 'used', redeemed_at = NOW()
                    WHERE product_id = %s AND UPPER(scratch_code) = %s AND status = 'unused'
                    """,
                    (product_id, scratch_code),
                )
                if redeemed_rows == 1:
                    outcome = "GENUINE"
                else:
                    existing = query_one(
                        "SELECT status FROM packets WHERE product_id = %s AND UPPER(scratch_code) = %s",
                        (product_id, scratch_code),
                    )
                    outcome = "FAKE_ALREADY_USED" if existing else "FAKE_INVALID_CODE"

                execute_write(
                    """
                    INSERT INTO scan_history
                    (id, farmer_id, product_id, product_name, company, batch_number, scratch_code_entered, outcome, is_expired, is_seller_blocked, is_recalled)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        f"hist_{uuid.uuid4().hex[:10]}",
                        session["user_id"],
                        prod["id"],
                        prod["name"],
                        prod["company"],
                        prod["batch_number"],
                        scratch_code,
                        outcome,
                        1 if prod["is_expired"] else 0,
                        1 if prod["is_seller_blocked"] else 0,
                        1 if prod["is_recalled"] else 0,
                    ),
                )
                verification_result = {
                    "outcome": outcome,
                    "scratch_code": scratch_code,
                    "product": prod,
                }

    return render_template(
        "farmer_portal.html",
        active_tab="verify",
        sample_packets=sample_packets,
        raw_qr=raw_qr,
        selected_soil=selected_soil,
        selected_season=selected_season,
        step1_product=step1_product,
        step1_error=step1_error,
        verification_result=verification_result,
    )


@app.route("/farmer/report-fake", methods=["GET", "POST"])
@role_required("farmer")
def farmer_report_fake():
    if request.method == "POST":
        product_name = request.form.get("product_name", "").strip()
        batch_number = request.form.get("batch_number", "").strip() or None
        seller_shop_name = request.form.get("seller_shop_name", "").strip()
        state = request.form.get("state", "").strip()
        district = request.form.get("district", "").strip()
        reason = request.form.get("reason", "SUSPICIOUS_SELLER")
        note = request.form.get("note", "").strip() or None
        product_id = request.form.get("product_id", "").strip() or None

        if reason not in ("ALREADY_USED", "INVALID_CODE", "INVALID_QR", "SUSPICIOUS_SELLER"):
            reason = "SUSPICIOUS_SELLER"

        if not all([product_name, seller_shop_name, state, district]):
            flash("Product name, shop name, state, and district are required.", "error")
        else:
            rep_id = f"rep_{uuid.uuid4().hex[:8]}"
            execute_write(
                """
                INSERT INTO fake_reports
                (id, product_id, product_name, batch_number, seller_shop_name, state, district, reason, note, case_status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'Reported')
                """,
                (rep_id, product_id, product_name, batch_number, seller_shop_name, state, district, reason, note),
            )
            flash(f"Counterfeit alert #{rep_id} submitted directly to Government Inspectors.", "success")
            return redirect(url_for("farmer_history"))

    return render_template(
        "farmer_portal.html",
        active_tab="report",
        prefill_name=request.args.get("product_name", ""),
        prefill_batch=request.args.get("batch", ""),
        prefill_reason=request.args.get("reason", "SUSPICIOUS_SELLER"),
        prefill_product_id=request.args.get("product_id", ""),
    )


@app.route("/farmer/advice")
@role_required("farmer")
def farmer_advice():
    soil = request.args.get("soil", "Black")
    season = request.args.get("season", "Kharif")
    matches = [
        rec for rec in CROP_RECOMMENDATIONS
        if (soil == "All" or rec["soil"] == soil) and (season == "All" or rec["season"] == season)
    ]
    return render_template(
        "farmer_portal.html",
        active_tab="advice",
        soil=soil,
        season=season,
        recommendations=matches,
    )


@app.route("/farmer/diseases")
@role_required("farmer")
def farmer_diseases():
    q = request.args.get("q", "").strip().lower()
    if q:
        filtered = [
            d for d in DISEASES_DATA
            if q in d["name"].lower() or q in d["crop"].lower() or q in d["symptoms"].lower()
        ]
    else:
        filtered = DISEASES_DATA
    return render_template(
        "farmer_portal.html",
        active_tab="diseases",
        search_q=request.args.get("q", ""),
        diseases=filtered,
    )


@app.route("/farmer/history")
@role_required("farmer")
def farmer_history():
    rows = query_all(
        "SELECT * FROM scan_history WHERE farmer_id = %s ORDER BY scanned_at DESC LIMIT 50",
        (session["user_id"],),
    )
    return render_template("farmer_portal.html", active_tab="history", history=rows)


# ---------------------------------------------------------------------------
# MANUFACTURER PORTAL (/manufacturer/*)
# ---------------------------------------------------------------------------
@app.route("/manufacturer/products", methods=["GET", "POST"])
@role_required("manufacturer")
def manufacturer_products():
    mfg_id = session["user_id"]
    mfg = query_one("SELECT * FROM manufacturers WHERE id = %s", (mfg_id,))

    if request.method == "POST":
        action = request.form.get("action")
        if action == "add_product":
            name = request.form.get("name", "").strip()
            ptype = request.form.get("type", "seed")
            batch_number = request.form.get("batch_number", "").strip().upper()
            mfg_date = request.form.get("mfg_date", "")
            expiry_date = request.form.get("expiry_date", "")
            dosage = request.form.get("dosage", "").strip()
            suitable_soils = request.form.get("suitable_soils", "Black,Red").strip()
            suitable_seasons = request.form.get("suitable_seasons", "Kharif").strip()
            target_diseases = request.form.get("target_diseases", "").strip() or "General Crop Protection"

            if ptype not in ("seed", "pesticide", "fertilizer"):
                ptype = "seed"

            if not all([name, batch_number, mfg_date, expiry_date, dosage]):
                flash("Product name, batch number, dates, and dosage are required.", "error")
            else:
                prod_id = f"prod_{uuid.uuid4().hex[:8]}"
                execute_write(
                    """
                    INSERT INTO products
                    (id, manufacturer_id, name, type, company, batch_number, mfg_date, expiry_date,
                     dosage, suitable_soils, suitable_seasons, target_diseases)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        prod_id,
                        mfg_id,
                        name,
                        ptype,
                        mfg["business_name"],
                        batch_number,
                        mfg_date,
                        expiry_date,
                        dosage,
                        suitable_soils,
                        suitable_seasons,
                        target_diseases,
                    ),
                )
                flash(f"Product '{name}' added. You can now generate encrypted Dual-QR packets.", "success")
                return redirect(url_for("manufacturer_products"))

        elif action == "generate_packets":
            product_id = request.form.get("product_id", "").strip()
            count_raw = request.form.get("count", "10")
            try:
                count = max(1, min(50, int(count_raw)))
            except ValueError:
                count = 10

            prod = query_one(
                "SELECT * FROM products WHERE id = %s AND manufacturer_id = %s",
                (product_id, mfg_id),
            )
            if not prod:
                flash("Product not found or not owned by your company.", "error")
            else:
                max_row = query_one(
                    "SELECT COALESCE(MAX(serial_number), 0) AS max_serial FROM packets WHERE product_id = %s",
                    (product_id,),
                )
                start_serial = (max_row["max_serial"] if max_row else 0) + 1
                outer_payload = encrypt_outer_qr(prod["id"], prod["batch_number"])
                for idx in range(count):
                    serial = start_serial + idx
                    pkt_id = f"{prod['id']}-PKT-{serial:03d}"
                    scratch_code = generate_scratch_code()
                    execute_write(
                        """
                        INSERT INTO packets
                        (id, product_id, batch_number, serial_number, outer_qr_payload, scratch_code, status)
                        VALUES (%s, %s, %s, %s, %s, %s, 'unused')
                        """,
                        (pkt_id, prod["id"], prod["batch_number"], serial, outer_payload, scratch_code),
                    )
                flash(f"Generated {count} Dual-QR encrypted packets for {prod['name']}.", "success")
                return redirect(url_for("manufacturer_products"))

    products = query_all(
        """
        SELECT pr.*,
               COUNT(pk.id) AS total_packets,
               SUM(CASE WHEN pk.status = 'used' THEN 1 ELSE 0 END) AS used_packets
        FROM products pr
        LEFT JOIN packets pk ON pk.product_id = pr.id
        WHERE pr.manufacturer_id = %s
        GROUP BY pr.id
        ORDER BY pr.created_at DESC
        """,
        (mfg_id,),
    )
    return render_template("manufacturer_portal.html", active_tab="products", products=products, mfg=mfg)


@app.route("/manufacturer/products/<product_id>/sheet")
@role_required("manufacturer")
def manufacturer_print_sheet(product_id: str):
    prod = query_one(
        "SELECT * FROM products WHERE id = %s AND manufacturer_id = %s",
        (product_id, session["user_id"]),
    )
    if not prod:
        abort(404)
    packets = query_all(
        "SELECT * FROM packets WHERE product_id = %s ORDER BY serial_number ASC",
        (product_id,),
    )
    qr_uri = make_qr_data_uri(packets[0]["outer_qr_payload"]) if packets else ""
    return render_template(
        "manufacturer_portal.html",
        active_tab="sheet",
        product=prod,
        packets=packets,
        qr_uri=qr_uri,
    )


@app.route("/manufacturer/products/<product_id>/csv")
@role_required("manufacturer")
def manufacturer_packets_csv(product_id: str):
    prod = query_one(
        "SELECT * FROM products WHERE id = %s AND manufacturer_id = %s",
        (product_id, session["user_id"]),
    )
    if not prod:
        abort(404)
    packets = query_all(
        "SELECT id, batch_number, serial_number, scratch_code, status, redeemed_at FROM packets WHERE product_id = %s ORDER BY serial_number ASC",
        (product_id,),
    )
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Packet ID", "Product", "Batch", "Serial", "Scratch Code", "Status", "Redeemed At"])
    for pk in packets:
        writer.writerow([
            safe_csv_cell(pk["id"]),
            safe_csv_cell(prod["name"]),
            safe_csv_cell(pk["batch_number"]),
            pk["serial_number"],
            safe_csv_cell(pk["scratch_code"]),
            safe_csv_cell(pk["status"]),
            safe_csv_cell(pk["redeemed_at"]),
        ])
    return Response(
        buf.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename=packets_{prod['batch_number']}.csv"},
    )


@app.route("/manufacturer/analytics", methods=["GET", "POST"])
@role_required("manufacturer")
def manufacturer_analytics():
    mfg_id = session["user_id"]
    if request.method == "POST":
        product_id = request.form.get("product_id", "").strip()
        action = request.form.get("action")
        reason = request.form.get("recall_reason", "").strip() or "Voluntary manufacturer batch recall"
        if action == "recall":
            execute_write(
                """
                UPDATE products
                SET is_recalled = 1, recall_reason = %s, recalled_by = 'manufacturer', recalled_at = NOW()
                WHERE id = %s AND manufacturer_id = %s
                """,
                (reason, product_id, mfg_id),
            )
            flash("Urgent Batch Recall issued. Farmers scanning this product will see a Do-Not-Use alert.", "warning")
        elif action == "reinstate":
            execute_write(
                """
                UPDATE products
                SET is_recalled = 0, recall_reason = NULL, recalled_by = NULL, recalled_at = NULL
                WHERE id = %s AND manufacturer_id = %s
                """,
                (product_id, mfg_id),
            )
            flash("Product batch reinstated to active status.", "success")
        return redirect(url_for("manufacturer_analytics"))

    products = query_all(
        """
        SELECT pr.*,
               COUNT(pk.id) AS total_packets,
               SUM(CASE WHEN pk.status = 'used' THEN 1 ELSE 0 END) AS used_packets
        FROM products pr
        LEFT JOIN packets pk ON pk.product_id = pr.id
        WHERE pr.manufacturer_id = %s
        GROUP BY pr.id
        ORDER BY pr.created_at DESC
        """,
        (mfg_id,),
    )
    totals = {
        "packets": sum(p["total_packets"] or 0 for p in products),
        "used": sum(p["used_packets"] or 0 for p in products),
        "recalled": sum(1 for p in products if p["is_recalled"]),
    }
    return render_template(
        "manufacturer_portal.html",
        active_tab="analytics",
        products=products,
        totals=totals,
    )


@app.route("/manufacturer/reports")
@role_required("manufacturer")
def manufacturer_reports():
    mfg_id = session["user_id"]
    reports = query_all(
        """
        SELECT fr.*
        FROM fake_reports fr
        JOIN products pr ON pr.id = fr.product_id
        WHERE pr.manufacturer_id = %s
        ORDER BY fr.reported_at DESC
        """,
        (mfg_id,),
    )
    return render_template("manufacturer_portal.html", active_tab="reports", reports=reports)


# ---------------------------------------------------------------------------
# GOVERNMENT PORTAL (/government/*)
# ---------------------------------------------------------------------------
@app.route("/government/dashboard")
@role_required("government")
def government_dashboard():
    stats = {
        "total_scans": (query_one("SELECT COUNT(*) AS c FROM scan_history") or {"c": 0})["c"],
        "genuine_scans": (query_one("SELECT COUNT(*) AS c FROM scan_history WHERE outcome = 'GENUINE'") or {"c": 0})["c"],
        "total_reports": (query_one("SELECT COUNT(*) AS c FROM fake_reports") or {"c": 0})["c"],
        "active_recalls": (query_one("SELECT COUNT(*) AS c FROM products WHERE is_recalled = 1") or {"c": 0})["c"],
        "pending_sellers": (query_one("SELECT COUNT(*) AS c FROM manufacturers WHERE status = 'Pending'") or {"c": 0})["c"],
        "blocked_sellers": (query_one("SELECT COUNT(*) AS c FROM manufacturers WHERE status = 'Blocked'") or {"c": 0})["c"],
    }
    heatmap_states = query_all(
        """
        SELECT state,
               COUNT(*) AS total_cases,
               SUM(CASE WHEN case_status != 'Resolved' THEN 1 ELSE 0 END) AS open_cases
        FROM fake_reports
        GROUP BY state
        ORDER BY total_cases DESC
        """
    )
    heatmap_districts = query_all(
        """
        SELECT state, district, COUNT(*) AS total_cases
        FROM fake_reports
        GROUP BY state, district
        ORDER BY total_cases DESC
        LIMIT 12
        """
    )
    return render_template(
        "government_portal.html",
        active_tab="dashboard",
        stats=stats,
        heatmap_states=heatmap_states,
        heatmap_districts=heatmap_districts,
    )


@app.route("/government/pipeline", methods=["GET", "POST"])
@role_required("government")
def government_pipeline():
    if request.method == "POST":
        action = request.form.get("action")
        if action == "update_case":
            rep_id = request.form.get("report_id", "").strip()
            new_status = request.form.get("case_status", "Reported")
            sample_id = request.form.get("sample_id", "").strip() or None
            inspector_note = request.form.get("inspector_note", "").strip() or None
            if new_status not in ("Reported", "Field Inspection", "Lab Analysis", "Resolved"):
                new_status = "Reported"
            execute_write(
                """
                UPDATE fake_reports
                SET case_status = %s, sample_id = %s, inspector_note = %s
                WHERE id = %s
                """,
                (new_status, sample_id, inspector_note, rep_id),
            )
            flash(f"Case {rep_id} updated to '{new_status}'.", "success")
        elif action == "block_from_case":
            product_id = request.form.get("product_id", "").strip()
            prod = query_one("SELECT manufacturer_id FROM products WHERE id = %s", (product_id,))
            if prod:
                execute_write(
                    "UPDATE manufacturers SET status = 'Blocked' WHERE id = %s",
                    (prod["manufacturer_id"],),
                )
                flash("Linked manufacturer has been blocked across the entire platform.", "warning")
        return redirect(url_for("government_pipeline"))

    all_reports = query_all("SELECT * FROM fake_reports ORDER BY reported_at DESC")
    stages = ["Reported", "Field Inspection", "Lab Analysis", "Resolved"]
    kanban = {s: [r for r in all_reports if r["case_status"] == s] for s in stages}
    return render_template("government_portal.html", active_tab="pipeline", kanban=kanban, stages=stages)


@app.route("/government/sellers", methods=["GET", "POST"])
@role_required("government")
def government_sellers():
    if request.method == "POST":
        mfg_id = request.form.get("manufacturer_id", "").strip()
        new_status = request.form.get("status", "Pending")
        if new_status in ("Pending", "Approved", "Blocked"):
            execute_write("UPDATE manufacturers SET status = %s WHERE id = %s", (new_status, mfg_id))
            flash(f"Seller status changed to {new_status}.", "success")
        return redirect(url_for("government_sellers"))

    sellers = query_all(
        """
        SELECT mf.*, COUNT(pr.id) AS product_count
        FROM manufacturers mf
        LEFT JOIN products pr ON pr.manufacturer_id = mf.id
        GROUP BY mf.id
        ORDER BY FIELD(mf.status, 'Pending', 'Approved', 'Blocked'), mf.created_at DESC
        """
    )
    return render_template("government_portal.html", active_tab="sellers", sellers=sellers)


@app.route("/government/products", methods=["GET", "POST"])
@role_required("government")
def government_products():
    if request.method == "POST":
        product_id = request.form.get("product_id", "").strip()
        action = request.form.get("action")
        reason = request.form.get("recall_reason", "").strip() or "Government QC Batch Recall"
        if action == "recall":
            execute_write(
                """
                UPDATE products
                SET is_recalled = 1, recall_reason = %s, recalled_by = 'government', recalled_at = NOW()
                WHERE id = %s
                """,
                (reason, product_id),
            )
            flash("Government Batch Recall issued.", "warning")
        elif action == "reinstate":
            execute_write(
                """
                UPDATE products
                SET is_recalled = 0, recall_reason = NULL, recalled_by = NULL, recalled_at = NULL
                WHERE id = %s
                """,
                (product_id,),
            )
            flash("Batch reinstated.", "success")
        return redirect(url_for("government_products"))

    q = request.args.get("q", "").strip()
    if q:
        like_q = f"%{q}%"
        products = query_all(
            """
            SELECT pr.*, mf.status AS mfg_status
            FROM products pr
            JOIN manufacturers mf ON mf.id = pr.manufacturer_id
            WHERE pr.name LIKE %s OR pr.company LIKE %s OR pr.batch_number LIKE %s
            ORDER BY pr.created_at DESC
            """,
            (like_q, like_q, like_q),
        )
    else:
        products = query_all(
            """
            SELECT pr.*, mf.status AS mfg_status
            FROM products pr
            JOIN manufacturers mf ON mf.id = pr.manufacturer_id
            ORDER BY pr.created_at DESC
            """
        )
    return render_template("government_portal.html", active_tab="products", products=products, search_q=q)


@app.route("/government/reports")
@role_required("government")
def government_reports():
    state = request.args.get("state", "All")
    reason = request.args.get("reason", "All")
    clauses = []
    params = []
    if state != "All":
        clauses.append("state = %s")
        params.append(state)
    if reason != "All":
        clauses.append("reason = %s")
        params.append(reason)
    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    reports = query_all(
        f"SELECT * FROM fake_reports {where_sql} ORDER BY reported_at DESC",
        tuple(params),
    )
    return render_template(
        "government_portal.html",
        active_tab="reports",
        reports=reports,
        filter_state=state,
        filter_reason=reason,
    )


@app.route("/government/reports/csv")
@role_required("government")
def government_reports_csv():
    reports = query_all("SELECT * FROM fake_reports ORDER BY reported_at DESC")
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["ID", "Product", "Batch", "Shop", "State", "District", "Reason", "Stage", "Sample ID", "Inspector Note", "Reported At"])
    for r in reports:
        writer.writerow([
            safe_csv_cell(r["id"]),
            safe_csv_cell(r["product_name"]),
            safe_csv_cell(r["batch_number"]),
            safe_csv_cell(r["seller_shop_name"]),
            safe_csv_cell(r["state"]),
            safe_csv_cell(r["district"]),
            safe_csv_cell(r["reason"]),
            safe_csv_cell(r["case_status"]),
            safe_csv_cell(r["sample_id"]),
            safe_csv_cell(r["inspector_note"]),
            safe_csv_cell(r["reported_at"]),
        ])
    return Response(
        buf.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=agri_secure_fake_reports.csv"},
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
