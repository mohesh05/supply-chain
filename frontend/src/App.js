import { useState } from "react";
import Login from "./Login";
import VerifyProduct from "./VerifyProduct";
import ProductHandling from "./ProductHandling";

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard"); // dashboard | verify

  // Login
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <>
      {/* HEADER */}
      <div className="header">
        Blockchain Supply Chain System
        <div className="role-text">
          Logged in as: {user.username} ({user.role})
        </div>
      </div>

      {/* CUSTOMER */}
      {user.role === "Customer" && (
        page === "verify" ? (
          <VerifyProduct onBack={() => setPage("dashboard")} />
        ) : (
          <div className="container">
            <h2>👤 Customer Dashboard</h2>

            <button
              className="primary-btn"
              onClick={() => setPage("verify")}
            >
              🔍 Verify Product
            </button>

            <br /><br />

            <button
              className="secondary-btn"
              onClick={() => setUser(null)}
            >
              Logout
            </button>
          </div>
        )
      )}

      {/* INDUSTRY USERS */}
      {user.role !== "Customer" && (
        page === "verify" ? (
          <VerifyProduct onBack={() => setPage("dashboard")} />
        ) : (
          <>
            <ProductHandling role={user.role} />

            <div className="container">
              <button
                className="secondary-btn"
                onClick={() => setPage("verify")}
              >
                🔍 Customer Verification Page
              </button>

              <br /><br />

              <button
                className="secondary-btn"
                onClick={() => setUser(null)}
              >
                Logout
              </button>
            </div>
          </>
        )
      )}
    </>
  );
}

export default App;
