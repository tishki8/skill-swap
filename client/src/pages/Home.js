import React, { useState } from "react";
import "./Home.css";

const Home = () => {
  const [query, setQuery] = useState("");

  const handleSearch = e => {
    e.preventDefault();
    alert(`Searching for: ${query}`);
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <h1>Welcome to SkillSwap!</h1>
        <p>Discover skills, learn from others, and share your expertise.</p>
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search skills, people, or topics..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>
    </div>
  );
};

export default Home;
