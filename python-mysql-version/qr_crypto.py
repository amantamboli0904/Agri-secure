import base64
import hashlib
import io
import json
import os
from pathlib import Path
from cryptography.fernet import Fernet, InvalidToken
import qrcode

_KEY_FILE = Path(__file__).resolve().parent / ".qr_runtime.key"


def get_fernet() -> Fernet:
    """
    Load Fernet AES-128-CBC + HMAC key from QR_AES_KEY env var.
    If unset in local dev, generate a random key once into .qr_runtime.key
    so seed.py and app.py share the same key without hardcoding secrets.
    """
    env_key = os.environ.get("QR_AES_KEY", "").strip()
    if env_key:
        # Derive a valid 32-byte urlsafe base64 key if user passed arbitrary passphrase
        try:
            Fernet(env_key.encode("utf-8"))
            return Fernet(env_key.encode("utf-8"))
        except Exception:
            digest = hashlib.sha256(env_key.encode("utf-8")).digest()
            return Fernet(base64.urlsafe_b64encode(digest))

    if _KEY_FILE.exists():
        raw = _KEY_FILE.read_bytes().strip()
        return Fernet(raw)

    new_key = Fernet.generate_key()
    _KEY_FILE.write_bytes(new_key)
    try:
        os.chmod(_KEY_FILE, 0o600)
    except OSError:
        pass
    return Fernet(new_key)


def encrypt_outer_qr(product_id: str, batch_number: str) -> str:
    payload = json.dumps({"productId": product_id, "batch": batch_number}, separators=(",", ":"))
    token = get_fernet().encrypt(payload.encode("utf-8")).decode("utf-8")
    return f"AGRIQR1:{token}"


def decrypt_outer_qr(raw_payload: str) -> dict | None:
    text = (raw_payload or "").strip()
    if not text.startswith("AGRIQR1:"):
        return None
    token = text[len("AGRIQR1:"):]
    try:
        decrypted = get_fernet().decrypt(token.encode("utf-8")).decode("utf-8")
        data = json.loads(decrypted)
        if isinstance(data, dict) and data.get("productId") and data.get("batch"):
            return data
        return None
    except (InvalidToken, json.JSONDecodeError, ValueError):
        return None


def make_qr_data_uri(data: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=5, border=2)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#111827", back_color="#ffffff")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"
