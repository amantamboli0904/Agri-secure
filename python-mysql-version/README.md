# Agri Secure — HTML + CSS + Python (Flask) + MySQL Edition

This folder contains the complete **HTML + CSS + Vanilla JS** frontend, **Python (Flask)** backend, and **MySQL** database implementation of **Agri Secure**, matching every feature and role-isolation rule of the React/TypeScript version.

## Folder Structure

- `schema.sql` — Creates the `agri_secure` MySQL database and 8 normalized tables (`farmers`, `manufacturers`, `government_officials` stored in 3 separate auth tables, plus `products`, `packets`, `fake_reports`, `scan_history`, and `login_lockouts`).
- `db.py` — Pooled MySQL connection helper using parameterized `%s` queries only.
- `qr_crypto.py` — Fernet AES+HMAC outer-QR encryption/decryption and QR PNG generation.
- `i18n.py` — English (`en`), Hindi (`hi`), and Marathi (`mr`) labels.
- `catalog.py` — Indian states/districts, ICAR crop/fertilizer recommendations, and plant disease library.
- `seed.py` — Seeds demo accounts (hashed with `werkzeug.security.generate_password_hash`), 7 products (including expired and recalled lots), 70 encrypted Dual-QR packets, 15 enforcement reports, and initial scan history.
- `app.py` — Flask server with `@role_required` RBAC, cross-role account detection, 5-attempt/1-minute MySQL lockouts, CSRF protection, 30-minute inactivity logout, and `Cache-Control: no-store` headers.
- `templates/` & `static/` — Jinja2 HTML templates, role-themed CSS, and HTML5 Canvas scratch-foil JavaScript.

## Running Locally in VS Code

1. **Install Python dependencies**:
   ```bash
   cd python-mysql-version
   python -m venv venv
   # Windows: venv\Scripts\activate
   # macOS/Linux: source venv/bin/activate
   pip install -r requirements.txt
   ```

2. **Create `.env`**:
   Copy `.env.example` to `.env` and fill in your MySQL username/password plus a random `FLASK_SECRET_KEY`.

3. **Create the MySQL schema**:
   ```bash
   mysql -u root -p < schema.sql
   ```

4. **Seed demo data**:
   ```bash
   python seed.py
   ```

5. **Start the Flask server**:
   ```bash
   python app.py
   ```
   Open `http://127.0.0.1:5000` in your browser.

## Demo Credentials

- **Farmer**: `9876543210` / `Farmer@123`
- **Manufacturer (Approved)**: `demo@agrocorp.com` / `Maker@123`
- **Manufacturer (Pending)**: `new@seedco.com` / `Maker@123`
- **Manufacturer (Blocked)**: `fake@dupseeds.com` / `Maker@123`
- **Government Official**: `GOV-001` / `Gov@12345`
