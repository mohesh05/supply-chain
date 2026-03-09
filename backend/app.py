from flask import Flask, request, jsonify
from flask_cors import CORS
from database import SessionLocal, engine
import models
import pickle
import numpy as np
from blockchain_utils import contract, w3

# --------------------------------------------------
# INITIAL SETUP
# --------------------------------------------------
models.Base.metadata.create_all(bind=engine)

app = Flask(__name__)
CORS(app)

model = pickle.load(open("delay_model.pkl", "rb"))

@app.route("/")
def home():
    return "Supply Chain Backend Running"


# ==================================================
# UPDATE TRACKING (FINAL + TX HASH STORED)
# ==================================================
@app.route("/update_tracking", methods=["POST"])
def update_tracking():
    db = SessionLocal()
    data = request.json

    product_id = str(data["product_id"]).strip()
    role = data["role"]
    handler = data["handler"]
    location = data["location"]
    status = data["status"]

    # 🔎 Check manufacturer entry
    manufacturer_log = db.query(models.TrackingLog).filter(
        models.TrackingLog.product_id == product_id,
        models.TrackingLog.role == "Manufacturer"
    ).first()

    # ❌ Manufacturer cannot register twice
    if role == "Manufacturer" and manufacturer_log:
        return jsonify({
            "message": "Product already registered on blockchain"
        }), 400

    # ❌ Others cannot update before manufacturer
    if role != "Manufacturer" and not manufacturer_log:
        return jsonify({
            "message": "Manufacturer must register product first"
        }), 400

    # ✅ Create DB log (tx_hash added later)
    log = models.TrackingLog(
        product_id=product_id,
        role=role,
        handler=handler,
        location=location,
        status=status,
        tx_hash=None
    )
    db.add(log)
    db.commit()

    # ⛓️ Save in BLOCKCHAIN
    try:
        tx = contract.functions.addProductLog(
            product_id,
            role,
            handler,
            location,
            status
        ).transact({
            "from": w3.eth.accounts[0],
            "gas": 5000000
        })

        receipt = w3.eth.wait_for_transaction_receipt(tx)

        # 💾 Save TX hash in DB
        log.tx_hash = receipt.transactionHash.hex()
        db.commit()

        return jsonify({
            "message": "Tracking successful",
            "blockchain_tx": log.tx_hash
        })

    except Exception as e:
        return jsonify({
            "message": "Blockchain error",
            "error": str(e)
        }), 500


# ==================================================
# AI DELAY PREDICTION
# ==================================================
@app.route("/predict_delay", methods=["POST"])
def predict_delay():
    data = request.json
    X = np.array([[data["distance"], data["traffic"], data["weather"]]])
    prediction = model.predict(X)[0]
    return jsonify({"delay_risk": int(prediction)})


# ==================================================
# USER LOGIN
# ==================================================
@app.route("/login", methods=["POST"])
def login():
    db = SessionLocal()
    data = request.json

    user = db.query(models.User).filter(
        models.User.username == data["username"],
        models.User.password == data["password"]
    ).first()

    if not user:
        return jsonify({"message": "Invalid credentials"}), 401

    return jsonify({
        "message": "Login successful",
        "username": user.username,
        "role": user.role
    })


# ==================================================
# USER REGISTER
# ==================================================
@app.route("/register", methods=["POST"])
def register():
    db = SessionLocal()
    data = request.json

    allowed_roles = [
        "Manufacturer",
        "Distributor",
        "Warehouse",
        "Retailer",
        "Customer"
    ]

    if data["role"] not in allowed_roles:
        return jsonify({"message": "Invalid role"}), 400

    existing = db.query(models.User).filter(
        models.User.username == data["username"]
    ).first()

    if existing:
        return jsonify({"message": "User already exists"}), 400

    user = models.User(
        username=data["username"],
        password=data["password"],  # demo purpose
        role=data["role"]
    )

    db.add(user)
    db.commit()

    return jsonify({"message": "Account created successfully"})


# ==================================================
# VERIFY PRODUCT (CUSTOMER VIEW – FINAL)
# ==================================================
@app.route("/verify_product/<product_id>", methods=["GET"])
def verify_product(product_id):
    db = SessionLocal()
    product_id = product_id.strip()

    logs = db.query(models.TrackingLog).filter(
        models.TrackingLog.product_id == product_id
    ).order_by(models.TrackingLog.timestamp.asc()).all()

    # ❌ No manufacturer → FAKE
    manufacturer_log = next(
        (log for log in logs if log.role == "Manufacturer"), None
    )

    if not manufacturer_log:
        return jsonify({
            "error": "Product not registered by manufacturer"
        }), 404

    history = []
    for log in logs:
        history.append({
            "role": log.role,
            "handler": log.handler,
            "location": log.location,
            "status": log.status,
            "tx_hash": log.tx_hash,
            "time": log.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        })

    return jsonify({
        "manufacturer": {
            "name": manufacturer_log.handler,
            "address": manufacturer_log.location,
            "status": manufacturer_log.status,
            "registered_on": manufacturer_log.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "tx_hash": manufacturer_log.tx_hash
        },
        "history": history
    })


# --------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)


