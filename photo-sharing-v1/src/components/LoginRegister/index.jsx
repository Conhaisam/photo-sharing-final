import React, { useState } from "react";
import { Alert, Box, Button, Tab, Tabs, TextField } from "@mui/material";

import { postModel } from "../../lib/fetchModelData";

const emptyForm = {
  login_name: "",
  password: "",
  password2: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [registerMessage, setRegisterMessage] = useState(null);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");
    try {
      const user = await postModel("/admin/login", { login_name: loginName, password: password });
      onLogin(user);
    } catch (error) {
      setLoginError(error.message);
    }
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (form.password !== form.password2) {
      setRegisterMessage({ type: "error", text: "The two passwords do not match." });
      return;
    }
    const { password2, ...body } = form;
    try {
      const user = await postModel("/user", body);
      setRegisterMessage({
        type: "success",
        text: `User "${user.login_name}" registered successfully. You can login now.`,
      });
      setForm(emptyForm);
    } catch (error) {
      setRegisterMessage({ type: "error", text: error.message });
    }
  };

  return (
    <Box sx={{ maxWidth: 480 }}>
      <Tabs value={tab} onChange={(event, value) => setTab(value)} sx={{ mb: 1 }}>
        <Tab label="Login" value="login" />
        <Tab label="Register" value="register" />
      </Tabs>

      {tab === "login" && (
        <Box component="form" onSubmit={handleLogin}>
          <TextField
            label="Login name"
            value={loginName}
            onChange={(event) => setLoginName(event.target.value)}
            fullWidth
            margin="dense"
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            fullWidth
            margin="dense"
          />
          {loginError && <Alert severity="error" sx={{ mt: 1 }}>{loginError}</Alert>}
          <Button type="submit" variant="contained" sx={{ mt: 1 }}>Login</Button>
        </Box>
      )}

      {tab === "register" && (
        <Box component="form" onSubmit={handleRegister}>
          <TextField label="Login name *" name="login_name" value={form.login_name}
            onChange={handleChange} fullWidth margin="dense" />
          <TextField label="Password *" name="password" type="password" value={form.password}
            onChange={handleChange} fullWidth margin="dense" />
          <TextField label="Confirm password *" name="password2" type="password" value={form.password2}
            onChange={handleChange} fullWidth margin="dense" />
          <TextField label="First name *" name="first_name" value={form.first_name}
            onChange={handleChange} fullWidth margin="dense" />
          <TextField label="Last name *" name="last_name" value={form.last_name}
            onChange={handleChange} fullWidth margin="dense" />
          <TextField label="Location" name="location" value={form.location}
            onChange={handleChange} fullWidth margin="dense" />
          <TextField label="Description" name="description" value={form.description}
            onChange={handleChange} fullWidth margin="dense" multiline />
          <TextField label="Occupation" name="occupation" value={form.occupation}
            onChange={handleChange} fullWidth margin="dense" />
          {registerMessage && (
            <Alert severity={registerMessage.type} sx={{ mt: 1 }}>{registerMessage.text}</Alert>
          )}
          <Button type="submit" variant="contained" sx={{ mt: 1 }}>Register Me</Button>
        </Box>
      )}
    </Box>
  );
}

export default LoginRegister;
