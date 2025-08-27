// src/pages/Login.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = ({ setUser }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // For demo: simple login check
    if (email && password) {
      const loggedInUser = {
        email,
        name: "Tishya Kirtane",
        profilePic: "https://i.pravatar.cc/150?img=5",
        dob: "01-01-2000",
        skills: ["React", "JavaScript"],
        wantedSkills: ["NodeJS", "Python"],
        bio: "Hello! I love coding.",
        username: "tishya123"
      };
      setUser(loggedInUser);

      // Redirect to home page after login
      navigate("/");
    } else {
      alert("Enter email and password!");
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleLogin}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default Login;
