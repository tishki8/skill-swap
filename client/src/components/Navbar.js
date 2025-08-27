// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";

const Navbar = ({ user }) => {
  return (
    <nav style={{ display: "flex", justifyContent: "space-between", padding: "10px 20px", background: "#1976d2", color: "white" }}>
      <Link to="/" style={{ textDecoration: "none", color: "white", fontWeight: "bold", fontSize: "20px" }}>SkillSwap</Link>
      
      {user ? (
        <Link to="/profile">
          <img src={user.profilePic} alt="Profile" style={{ width: "40px", height: "40px", borderRadius: "50%", cursor: "pointer" }} />
        </Link>
      ) : (
        <Link to="/login">
          <button style={{ padding: "5px 15px", borderRadius: "5px", border: "none", cursor: "pointer" }}>Login</button>
        </Link>
      )}
    </nav>
  );
};

export default Navbar;
