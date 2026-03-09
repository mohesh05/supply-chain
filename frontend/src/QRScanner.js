import { useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

function QRScanner({ onScan }) {

  useEffect(() => {

    const scanner = new Html5QrcodeScanner(
      "reader",
      {
        fps: 10,
        qrbox: 250
      }
    );

    scanner.render(
      (decodedText) => {
        onScan(decodedText);
        scanner.clear();
      },
      (error) => {
        // ignore scanning errors
      }
    );

  }, []);

  return (
    <div>
      <h3>📷 Scan Product QR Code</h3>
      <div id="reader"></div>
    </div>
  );
}

export default QRScanner;