import './App.css';

import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";

const App = () => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser"));
    } catch (error) {
      return null;
    }
  });
  const [photoVersion, setPhotoVersion] = useState(0);

  const handleLogin = (user) => {
    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
  };

  return (
      <Router>
        <div>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TopBar
                  currentUser={currentUser}
                  onLogout={handleLogout}
                  onPhotoUploaded={() => setPhotoVersion(photoVersion + 1)}
              />
            </Grid>
            <div className="main-topbar-buffer" />
            <Grid item sm={3}>
              <Paper className="main-grid-item">
                {currentUser && <UserList />}
              </Paper>
            </Grid>
            <Grid item sm={9}>
              <Paper className="main-grid-item">
                {currentUser ? (
                  <Routes>
                    <Route path="/users/:userId" element={<UserDetail />} />
                    <Route
                        path="/photos/:userId"
                        element={<UserPhotos photoVersion={photoVersion} />}
                    />
                    <Route path="/users" element={<UserList />} />
                    <Route
                        path="*"
                        element={<Navigate to={`/users/${currentUser._id}`} replace />}
                    />
                  </Routes>
                ) : (
                  <Routes>
                    <Route path="/login" element={<LoginRegister onLogin={handleLogin} />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                  </Routes>
                )}
              </Paper>
            </Grid>
          </Grid>
        </div>
      </Router>
  );
}

export default App;
