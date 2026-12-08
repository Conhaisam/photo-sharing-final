import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Typography } from "@mui/material";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchModel(`/user/${userId}`);
        setUser(result);
        setError(null);
      } catch (error) {
        console.error("Error fetching data:", error);
        setUser(null);
        setError("User not found.");
      }
    };
    fetchData();
  }, [userId]);

  if (error) return <Typography>{error}</Typography>;
  if (!user) return <Typography>Loading...</Typography>;

  return (
    <div>
      <Typography variant="h5">{user.first_name} {user.last_name}</Typography>
      <Typography><b>Location:</b> {user.location}</Typography>
      <Typography><b>Occupation:</b> {user.occupation}</Typography>
      <Typography><b>Description:</b> {user.description}</Typography>
      <Button variant="contained" sx={{ mt: 2 }} component={Link} to={`/photos/${user._id}`}>
        View photos
      </Button>
    </div>
  );
}

export default UserDetail;
