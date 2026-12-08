import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Alert, Box, Button, Card, CardContent, CardMedia, Divider, List, ListItem, ListItemText,
  TextField, Typography,
} from "@mui/material";

import "./styles.css";
import fetchModel, { BASE_URL, postModel } from "../../lib/fetchModelData";

const formatDate = (d) => new Date(d).toLocaleString();

function UserPhotos({ photoVersion }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [newComments, setNewComments] = useState({});
  const [commentErrors, setCommentErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchModel(`/photosOfUser/${userId}`);
        setPhotos(result);
        setError(null);
      } catch (error) {
        console.error("Error fetching data:", error);
        setPhotos(null);
        setError("User not found.");
      }
    };
    fetchData();
  }, [userId, photoVersion, reload]);

  const handleAddComment = async (event, photoId) => {
    event.preventDefault();
    try {
      await postModel(`/commentsOfPhoto/${photoId}`, { comment: newComments[photoId] || "" });
      setNewComments({ ...newComments, [photoId]: "" });
      setCommentErrors({ ...commentErrors, [photoId]: "" });
      setReload(reload + 1);
    } catch (error) {
      setCommentErrors({ ...commentErrors, [photoId]: error.message });
    }
  };

  if (error) return <Typography>{error}</Typography>;
  if (!photos) return <Typography>Loading...</Typography>;
  if (photos.length === 0) return <Typography>This user has no photos.</Typography>;

  return (
    <div>
      {photos.map((photo) => (
        <Card key={photo._id} sx={{ mb: 3 }}>
          <CardMedia
            component="img"
            image={`${BASE_URL}/images/${photo.file_name}`}
            alt={photo.file_name}
          />
          <CardContent>
            <Typography variant="caption">Posted: {formatDate(photo.date_time)}</Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle1">Comments</Typography>
            {photo.comments.length === 0 && (
              <Typography variant="body2" color="text.secondary">No comments.</Typography>
            )}
            <List dense>
              {photo.comments.map((c) => (
                <ListItem key={c._id} alignItems="flex-start" disableGutters>
                  <ListItemText
                    primary={(
                      <>
                        <Link to={`/users/${c.user._id}`}>
                          {c.user.first_name} {c.user.last_name}
                        </Link>
                        <Typography component="span" variant="caption" color="text.secondary">
                          {" — "}{formatDate(c.date_time)}
                        </Typography>
                      </>
                    )}
                    secondary={(
                      <Typography component="span" variant="body2" color="text.primary">
                        {c.comment}
                      </Typography>
                    )}
                  />
                </ListItem>
              ))}
            </List>
            <Box
              component="form"
              onSubmit={(event) => handleAddComment(event, photo._id)}
              sx={{ display: "flex", gap: 1 }}
            >
              <TextField
                size="small"
                fullWidth
                label="Add a comment to this photo"
                value={newComments[photo._id] || ""}
                onChange={(event) =>
                  setNewComments({ ...newComments, [photo._id]: event.target.value })
                }
              />
              <Button type="submit" variant="contained">Post</Button>
            </Box>
            {commentErrors[photo._id] && (
              <Alert severity="error" sx={{ mt: 1 }}>{commentErrors[photo._id]}</Alert>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default UserPhotos;
