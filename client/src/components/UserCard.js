import React from "react";
import { Card, CardContent, Typography, Button, CardActions } from "@mui/material";
import { useNavigate } from "react-router-dom";

const UserCard = ({ user }) => {
  const navigate = useNavigate();

  const viewDetails = () => {
    navigate(`/user/${user._id}`);
  };

  return (
    <Card sx={{ minWidth: 275, margin: 2 }}>
      <CardContent>
        <Typography variant="h6">{user.name}</Typography>
        <Typography variant="body2">{user.bio}</Typography>
        <Typography variant="subtitle2">Skills: {user.skills.join(", ")}</Typography>
      </CardContent>
      <CardActions>
        <Button size="small" onClick={viewDetails}>View</Button>
      </CardActions>
    </Card>
  );
};

export default UserCard;
