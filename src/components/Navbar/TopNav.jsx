
import React from "react";
import { NavLink } from "react-router-dom";
import { FaHouseUser, FaReceipt, FaMoneyBillAlt, FaAddressBook } from "react-icons/fa";
import "./TopNav.css";
// Logo will be loaded from backend public URL after deployment


export default function TopNav() {
  return (
    <nav className="topnav">
      <div className="topnav-logo">
        <NavLink to="/carlist" className="topnav-logo-link">
          <img src="/uploads/documents/MoryaLogo.png" alt="Logo" className="topnav-logo-img" />
        </NavLink>
      </div>
      <ul className="topnav-links">
        <li>
          <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>
            <FaHouseUser className="topnav-icon" />
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/AddCar" className={({ isActive }) => isActive ? "active" : ""}>
            <FaReceipt className="topnav-icon" />
            Add Car
          </NavLink>
        </li>
        <li>
          <NavLink to="/investmentPage" className={({ isActive }) => isActive ? "active" : ""}>
            <FaMoneyBillAlt className="topnav-icon" />
            Investments
          </NavLink>
        </li>
        <li>
          <NavLink to="/reports" className={({ isActive }) => isActive ? "active" : ""}>
            <FaAddressBook className="topnav-icon" />
            Reports
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}
