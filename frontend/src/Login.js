import { useState } from "react";
import axios from "axios";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Manufacturer");
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async () => {
    try {
      if (isRegister) {
        await axios.post("http://127.0.0.1:5000/register", {
          username,
          password,
          role,
        });
        alert("Account created successfully");
        setIsRegister(false);
      } else {
        const res = await axios.post("http://127.0.0.1:5000/login", {
          username,
          password,
        });
        onLogin(res.data);
      }
    } catch (err) {
      alert("Error occurred");
    }
  };

  return (
    <div className="container">
      <h2>{isRegister ? "Create Account" : "Login"}</h2>

      <input
        placeholder="Username"
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      {isRegister && (
        <select onChange={(e) => setRole(e.target.value)}>
          <option>Manufacturer</option>
          <option>Distributor</option>
          <option>Warehouse</option>
          <option>Retailer</option>
          <option>Customer</option>
        </select>
      )}

      <button onClick={handleSubmit}>
        {isRegister ? "Create Account" : "Login"}
      </button>

      <div
        className="link"
        onClick={() => setIsRegister(!isRegister)}
      >
        {isRegister
          ? "Already have an account? Login"
          : "Create new account"}
      </div>
    </div>
  );
}

export default Login;
