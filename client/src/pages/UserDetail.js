import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Container, Typography, Paper, Button, List, ListItem, ListItemText } from "@mui/material";

const UserDetail = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/users/${id}`)
      .then(res => res.json())
      .then(data => setUser(data))
      .catch(err => console.error(err));
  }, [id]);

  if(!user) return <Typography>Loading...</Typography>;

  return (
    <Container maxWidth="sm">
      <Paper sx={{ padding: 4, marginTop: 4 }}>
        <Typography variant="h4">{user.name}</Typography>
        <Typography variant="body1">{user.bio}</Typography>
        <Typography variant="h6" sx={{ marginTop: 2 }}>Skills Offered</Typography>
        <List>
          {user.skills.map((skill, index) => (
            <ListItem key={index}><ListItemText primary={skill} /></ListItem>
          ))}
        </List>
        <Button variant="contained" color="primary">Request Swap</Button>
      </Paper>
    </Container>
  );
};

export default UserDetail;
