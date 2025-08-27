// src/pages/Profile.js
import React from "react";
import { Card, CardContent, Typography, Avatar, IconButton, Grid, Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

const Profile = ({ user }) => {
  return (
    <Grid container justifyContent="center" style={{ marginTop: 40 }}>
      <Card style={{ maxWidth: 600, width: "100%", padding: 20 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <Avatar
              src={user.profilePic}
              alt={user.name}
              sx={{ width: 100, height: 100 }}
            />
          </Grid>
          <Grid item xs>
            <Typography variant="h5">{user.name}</Typography>
            <Typography color="textSecondary">@{user.username}</Typography>
          </Grid>
          <Grid item>
            <IconButton>
              <EditIcon />
            </IconButton>
          </Grid>
        </Grid>

        <CardContent>
          <Typography variant="body1"><b>Skills Wanted:</b> {user.skillsWanted}</Typography>
          <Typography variant="body1"><b>Skills Needed:</b> {user.skillsNeeded}</Typography>
          <Typography variant="body1"><b>DOB:</b> {user.dob}</Typography>
          <Typography variant="body1"><b>Bio:</b> {user.bio}</Typography>
        </CardContent>

        <Button variant="contained" color="secondary" style={{ marginTop: 20 }}>
          Logout
        </Button>
      </Card>
    </Grid>
  );
};

export default Profile;
