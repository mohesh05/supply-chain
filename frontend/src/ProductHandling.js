import { useState } from "react";
import axios from "axios";
import { QRCodeCanvas } from "qrcode.react";

function ProductHandling({ role }) {
  const [productId, setProductId] = useState("");
  const [handler, setHandler] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("");
  const [qrData, setQrData] = useState("");
  const [txHash, setTxHash] = useState("");

  const updateTracking = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/update_tracking",
        {
          product_id: productId,
          role,
          handler,
          location,
          status
        }
      );

      const tx = res.data.blockchain_tx;

      setTxHash(tx);

      // QR will open verification page
      const verifyURL = `http://localhost:3000/verify?product=${productId}`;
      setQrData(verifyURL);

      alert("Tracking successful!");

    } catch (err) {
      alert(err.response?.data?.message || "Error occurred");
    }
  };

  return (
    <div className="container">
      <h3>📦 Product Handling</h3>

      <input
        placeholder="Product ID"
        value={productId}
        onChange={e => setProductId(e.target.value)}
      />

      <input
        placeholder="Handler / Company"
        value={handler}
        onChange={e => setHandler(e.target.value)}
      />

      <input
        placeholder="Location"
        value={location}
        onChange={e => setLocation(e.target.value)}
      />

      <input
        placeholder="Status (Created / In Transit / Stored)"
        value={status}
        onChange={e => setStatus(e.target.value)}
      />

      <button className="primary-btn" onClick={updateTracking}>
        Update Blockchain
      </button>

      {/* TX HASH DISPLAY */}
      {txHash && (
        <div style={{ marginTop: "20px" }}>
          <b>Blockchain TX:</b>
          <div
            style={{
              wordBreak: "break-all",
              background: "#f1f5f9",
              padding: "10px",
              borderRadius: "6px",
              fontFamily: "monospace",
              fontSize: "12px",
              marginTop: "5px"
            }}
          >
            {txHash}
          </div>
        </div>
      )}

      {/* QR CODE */}
      {qrData && (
        <div style={{ marginTop: "30px", textAlign: "center" }}>
          <h3>📦 Product QR Code</h3>

          <QRCodeCanvas value={qrData} size={200} />

          <p style={{ marginTop: "10px", fontSize: "14px" }}>
            Scan this QR to verify the product on blockchain
          </p>

          <div
            style={{
              wordBreak: "break-all",
              fontSize: "12px",
              marginTop: "10px",
              color: "#555"
            }}
          >
            {qrData}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductHandling;