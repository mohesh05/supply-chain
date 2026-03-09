import { QRCodeCanvas } from "qrcode.react";

function QRCodeGen({ productId }) {
  return (
    <div>
      <h3>📱 Product QR Code</h3>
      <QRCodeCanvas
        value={`http://localhost:3000/verify?product=${productId}`}
        size={200}
      />
      <p>Scan to verify product authenticity</p>
    </div>
  );
}

export default QRCodeGen;
