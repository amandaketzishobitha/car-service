import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

function AdminLogin() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    setError("");
    login(email, password).catch((requestError) => {
      setError(requestError.message);
    });
  };

  return (
    <div className="admin-login">
      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "400px",
          margin: "100px auto",
          background: "rgba(0,0,0,0.85)",
          padding: "30px",
          borderRadius: "10px",
          color: "white",
          textAlign: "center",
        }}
      >
        <h2 style={{ color: "#8B0000", marginBottom: "20px" }}>Admin Login</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            borderRadius: "5px",
            border: "1px solid #8B0000",
            background: "#111",
            color: "white",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
            borderRadius: "5px",
            border: "1px solid #8B0000",
            background: "#111",
            color: "white",
          }}
        />

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "12px",
            border: "none",
            borderRadius: "5px",
            backgroundColor: "#8B0000",
            color: "white",
            cursor: "pointer",
          }}
        >
          Login
        </button>
      </form>
    </div>
  );
}

export default AdminLogin;
