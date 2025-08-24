import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FaHouseUser, FaReceipt, FaMoneyBillAlt, FaAddressBook, FaSignOutAlt, FaUser, FaCheckCircle } from "react-icons/fa";
import "./UnifiedNav.css";

export default function UnifiedNav() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("auth");
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Top Navigation */}
      <nav className="unified-nav">
        <div className="nav-container">
          {/* Logo Section */}
          <div className="nav-logo">
            <NavLink to="/" className="nav-logo-link">
              <img src="/src/assets/MoryaLogo.png" alt="Morya Cars" className="nav-logo-img" />
              <span className="nav-brand-text">Morya Cars</span>
            </NavLink>
          </div>

          {/* Desktop Navigation Links */}
          <ul className="nav-links desktop-only">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <FaHouseUser className="nav-icon" />
                <span className="nav-text">Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/AddCar" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <FaReceipt className="nav-icon" />
                <span className="nav-text">Add Car</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/sold-cars" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <FaCheckCircle className="nav-icon" />
                <span className="nav-text">Sold Cars</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/investmentPage" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <FaMoneyBillAlt className="nav-icon" />
                <span className="nav-text">Investments</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/reports" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <FaAddressBook className="nav-icon" />
                <span className="nav-text">Reports</span>
              </NavLink>
            </li>
          </ul>

          {/* User Section with Logout */}
          <div className="nav-user">
            <div className="user-info desktop-only">
              <FaUser className="user-icon" size={32} color="#ffffffff" />
              <span className="user-name">Admin</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <FaSignOutAlt className="logout-icon" />
              <span className="logout-text">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="mobile-bottom-nav mobile-only">
        <NavLink to="/" className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <FaHouseUser className="bottom-nav-icon" />
          <span className="bottom-nav-text">Home</span>
        </NavLink>
        <NavLink to="/AddCar" className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <FaReceipt className="bottom-nav-icon" />
          <span className="bottom-nav-text">Add Car</span>
        </NavLink>
        <NavLink to="/sold-cars" className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <FaCheckCircle className="bottom-nav-icon" />
          <span className="bottom-nav-text">Sold</span>
        </NavLink>
        <NavLink to="/investmentPage" className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <FaMoneyBillAlt className="bottom-nav-icon" />
          <span className="bottom-nav-text">Investment</span>
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <FaAddressBook className="bottom-nav-icon" />
          <span className="bottom-nav-text">Reports</span>
        </NavLink>
      </div>
    </>
  );
}
