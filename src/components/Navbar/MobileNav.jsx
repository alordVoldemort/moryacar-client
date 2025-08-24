import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHouseUser, FaReceipt, FaMoneyBillAlt, FaAddressBook } from "react-icons/fa";
import './MobileNav.css'; // Assuming you have a CSS file for styling

export default function MobileNav() {
  return (
    <div className="Navbarm d-md-none d-flex justify-content-around fixed-bottom bg-light shadow">
      <NavLink to="/" className={({ isActive }) => `text-center text-decoration-none p-2 ${isActive ? 'text-primary' : 'text-dark'}`}>
        <FaHouseUser size={24} />
        <h6 className="Ntext">Home</h6>
      </NavLink>
      <NavLink to="/AddCar" className={({ isActive }) => `text-center text-decoration-none p-2 ${isActive ? 'text-primary' : 'text-dark'}`}>
        <FaReceipt size={24} />
        <h6 className="Ntext">AddCar</h6>
      </NavLink>
      <NavLink to="/investmentPage" className={({ isActive }) => `text-center text-decoration-none p-2 ${isActive ? 'text-primary' : 'text-dark'}`}>
        <FaMoneyBillAlt size={24} />
        <h6 className="Ntext">Investment</h6>
      </NavLink>
      <NavLink to="/reports" className={({ isActive }) => `text-center text-decoration-none p-2 ${isActive ? 'text-primary' : 'text-dark'}`}>
        <FaAddressBook size={24} />
        <h6 className="Ntext">Reports</h6>
      </NavLink>
      {/* <NavLink to="/profile" className={({ isActive }) => `text-center text-decoration-none p-2 ${isActive ? 'text-primary' : 'text-dark'}`}>
        <FaUser size={24} />
        <h6 className="Ntext">Profile</h6>
      </NavLink> */}
    </div>
  );
}
