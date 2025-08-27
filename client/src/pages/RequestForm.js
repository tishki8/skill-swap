import React, { useState } from "react";
import { Container, TextField, Button, Typography, Paper } from "@mui/material";

const RequestForm = () => {
  const [skill, setSkill] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("userToken");
    fetch("http://localhost:5000/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ skill, message })
    })
      .then(res => res.json())
      .then(data => alert("Request sent!"))
      .catch(err => console.error(err));
  };

  return (
    <Container maxWidth="sm">
      <Paper sx={{ padding: 4, marginTop: 4 }}>
        <Typography variant="h5" sx={{ marginBottom: 2 }}>Request a Skill Swap</Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Skill"
            fullWidth
            margin="normal"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          />
          <TextField
            label="Message"
            fullWidth
            margin="normal"
            multiline
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Button type="submit" variant="contained" color="primary" sx={{ marginTop: 2 }}>
            Send Request
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default RequestForm;
