import React, { useState, useEffect } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";

import "./styles.css";
import fetchModel, { postModel } from "../../lib/fetchModelData";

function TopBar({ currentUser, onLogout, onPhotoUploaded }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const detail = matchPath("/users/:userId", pathname);
  const photos = matchPath("/photos/:userId", pathname);
  const userId = (detail || photos)?.params.userId;
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!userId || !currentUser) {
      setUser(null);
      return;
    }
    const fetchData = async () => {
      try {
        const result = await fetchModel(`/user/${userId}`);
        setUser(result);
      } catch (error) {
        console.error("Error fetching data:", error);
        setUser(null);
      }
    };
    fetchData();
  }, [userId, currentUser]);

  const handleLogout = async () => {
    try {
      await postModel("/admin/logout");
    } catch (error) {
      console.error("Error logging out:", error);
    }
    onLogout();
  };

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const formData = new FormData();
    formData.append("uploadedphoto", file);
    try {
      await postModel("/photos/new", formData);
      onPhotoUploaded();
      navigate(`/photos/${currentUser._id}`);
    } catch (error) {
      alert("Upload failed: " + error.message);
    }
  };

  const name = user ? `${user.first_name} ${user.last_name}` : "";
  let context = "";
  if (detail && user) context = name;
  else if (photos && user) context = `Photos of ${name}`;

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h5" color="inherit">Tran Van Trung</Typography>
        <Typography variant="h6" color="inherit">{context}</Typography>
        {currentUser ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography color="inherit">Hi {currentUser.first_name}</Typography>
            <Button color="inherit" variant="outlined" component="label">
              Add Photo
              <input type="file" accept="image/*" hidden onChange={handleUpload} />
            </Button>
            <Button color="inherit" onClick={handleLogout}>Logout</Button>
          </Box>
        ) : (
          <Typography color="inherit">Please Login</Typography>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
