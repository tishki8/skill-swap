// src/App.js
import React, { useState } from "react";
import { Routes, Route } from "react-router-dom"; // <-- remove BrowserRouter
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";

function App() {
  const [user, setUser] = useState(null);

  return (
    <>
      <Navbar user={user} handleLoginClick={() => window.location.href="/login"} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/profile" element={user ? <Profile user={user} /> : <Login setUser={setUser} />} />
      </Routes>
    </>
  );
}

export default App;
