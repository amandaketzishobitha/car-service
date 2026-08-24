import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import AdminPage from "./pages/AdminPage";
import AuthPage from "./pages/AuthPage";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route
            path="/"
            element={<HomePage />}
          />
          <Route
            path="/about"
            element={<HomePage />}
          />
          <Route
            path="/services"
            element={<HomePage />}
          />
          <Route
            path="/contact"
            element={<HomePage />}
          />
          <Route
            path="/review"
            element={<HomePage />}
          />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route path="/admin" element={<AdminPage bookings={[]} />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
