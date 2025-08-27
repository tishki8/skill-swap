import React, { useEffect, useState } from "react";
import { Container, Typography, Paper, List, ListItem, ListItemText, Button } from "@mui/material";

const SwapRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    fetch("http://localhost:5000/api/requests/mine", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setRequests(data))
      .catch(err => console.error(err));
  }, []);

  const handleAccept = (id) => {
    const token = localStorage.getItem("userToken");
    fetch(`http://localhost:5000/api/requests/${id}/accept`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` }
    }).then(() => setRequests(prev => prev.filter(r => r._id !== id)));
  };

  return (
    <Container>
      <Typography variant="h4" sx={{ marginY: 4 }}>Your Swap Requests</Typography>
      <Paper sx={{ padding: 2 }}>
        <List>
          {requests.map(req => (
            <ListItem key={req._id} sx={{ display: "flex", justifyContent: "space-between" }}>
              <ListItemText primary={req.skill} secondary={req.message} />
              <Button variant="contained" color="primary" onClick={() => handleAccept(req._id)}>Accept</Button>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default SwapRequests;
