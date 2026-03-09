import { useState, useEffect } from "react";
import axios from "axios";
import QRScanner from "./QRScanner";

function VerifyProduct({ onBack }) {

  const [productId, setProductId] = useState("");
  const [manufacturer, setManufacturer] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  // 🔙 BACK HANDLER
  const handleBack = () => {
    if (onBack) onBack();
    else window.history.back();
  };

  // 📷 HANDLE QR SCAN
  const handleScan = (data) => {
    try {
      const url = new URL(data);
      const product = url.searchParams.get("product");

      if (product) {
        setProductId(product);
        verifyProduct(product);
      }
    } catch {
      setProductId(data);
      verifyProduct(data);
    }

    setShowScanner(false);
  };

  // 🔍 VERIFY FUNCTION
  const verifyProduct = async (id) => {
    try {

      const res = await axios.get(
        `http://127.0.0.1:5000/verify_product/${id}`
      );

      setManufacturer(res.data.manufacturer);
      setHistory(res.data.history);
      setError("");
      setVerified(true);

    } catch {

      setManufacturer(null);
      setHistory([]);
      setVerified(false);
      setError("Product is FAKE or not registered on blockchain");

    }
  };

  const verify = () => {
    if (productId) verifyProduct(productId);
  };

  // 📷 AUTO VERIFY FROM QR LINK
  useEffect(() => {

    const params = new URLSearchParams(window.location.search);
    const product = params.get("product");

    if (product) {
      setProductId(product);
      verifyProduct(product);
    }

  }, []);

  return (
    <div className="container">

      {/* 🔙 BACK */}
      <button
        onClick={handleBack}
        style={{
          background: "none",
          border: "none",
          color: "#1976d2",
          fontSize: "18px",
          fontWeight: "bold",
          cursor: "pointer",
          marginBottom: "20px"
        }}
      >
        ← Back
      </button>

      <h2>🔍 Product Verification</h2>

      <input
        placeholder="Enter Product ID"
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          marginBottom: "15px"
        }}
      />

      <button onClick={verify} className="primary-btn">
        Verify
      </button>

      {/* 📷 SCAN QR BUTTON */}
      <button
        onClick={() => setShowScanner(true)}
        style={{
          marginTop: "10px",
          background: "#4caf50",
          color: "white",
          border: "none",
          padding: "10px",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        📷 Scan QR
      </button>

      {/* CAMERA SCANNER */}
      {showScanner && (
        <div style={{ marginTop: "20px" }}>
          <QRScanner onScan={handleScan} />
        </div>
      )}

      {/* AUTHENTIC BADGE */}
      {verified && (
        <div
          style={{
            marginTop: "20px",
            padding: "12px",
            background: "#e8f5e9",
            color: "#2e7d32",
            borderRadius: "8px",
            fontWeight: "bold",
            textAlign: "center",
            animation: "pop 0.6s ease"
          }}
        >
          ✅ AUTHENTIC PRODUCT VERIFIED ON BLOCKCHAIN
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: "20px",
            padding: "12px",
            background: "#ffebee",
            color: "#c62828",
            borderRadius: "8px",
            fontWeight: "bold",
            textAlign: "center",
            animation: "shake 0.5s"
          }}
        >
          ❌ FAKE PRODUCT / NOT REGISTERED
        </div>
      )}

      {/* MANUFACTURER */}
      {manufacturer && (
        <div style={{ marginTop: "30px", animation: "fadeIn 0.8s ease" }}>
          <h3>🏭 Manufacturer Details</h3>
          <ul>
            <li><b>Name:</b> {manufacturer.name}</li>
            <li><b>Address:</b> {manufacturer.address}</li>
            <li><b>Status:</b> {manufacturer.status}</li>
            <li><b>Registered On:</b> {manufacturer.registered_on}</li>

            <li>
              <b>TX Hash:</b>
              <div
                style={{
                  wordBreak: "break-all",
                  background: "#f4f6f8",
                  padding: "8px",
                  borderRadius: "6px",
                  marginTop: "6px",
                  fontFamily: "monospace",
                  fontSize: "12px"
                }}
              >
                {manufacturer.tx_hash}
              </div>
            </li>
          </ul>
        </div>
      )}

      {/* SUPPLY CHAIN */}
      {history.length > 0 && (
        <div style={{ marginTop: "30px", animation: "fadeIn 1s ease" }}>
          <h3>📦 Supply Chain Journey</h3>

          <ul>
            {history.map((h, i) => (
              <li key={i} style={{ marginBottom: "15px" }}>
                <b>{h.role}</b> → {h.handler} → {h.location} ({h.status})

                <div
                  style={{
                    marginTop: "5px",
                    wordBreak: "break-all",
                    background: "#f9fafb",
                    padding: "6px",
                    borderRadius: "6px",
                    fontFamily: "monospace",
                    fontSize: "12px"
                  }}
                >
                  🔗 {h.tx_hash}
                </div>
              </li>
            ))}
          </ul>

        </div>
      )}

      {/* ANIMATIONS */}
      <style>{`
        @keyframes pop {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          50% { transform: translateX(5px); }
          75% { transform: translateX(-5px); }
          100% { transform: translateX(0); }
        }
      `}</style>

    </div>
  );
}

export default VerifyProduct;