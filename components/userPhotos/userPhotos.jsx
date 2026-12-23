import React from "react";
import { Typography, Stack, TextField, Button } from "@mui/material";
import { Link } from "react-router-dom";
import axios from "axios";
import "./userPhotos.css";
/**
 * Define UserPhotos, a React componment of project #5
 */
class UserPhotos extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      user: {},
      userPhotos: [],
      makeCommentTo: null,
      commentError: "",
    };
  }

  componentDidMount() {
    this.updateUser();
  }

  componentDidUpdate(prevProps) {
    if (this.props.match.params.userId !== prevProps.match.params.userId) {
      this.updateUser();
      return;
    }
    if (this.props.photoListVersion !== prevProps.photoListVersion) {
      this.updateUser();
    }
  }

  updateUser() {
    const userId = this.props.match.params.userId;

    // Fetch user and photos.
    Promise.all([
      axios.get(`/user/${userId}`),
      axios.get(`/photosOfUser/${userId}`)
    ])
      .then(([userRes, photosRes]) => {
        this.setState({
          user: userRes.data,
          userPhotos: photosRes.data
        });

        // Update TopBar.
        this.props.setAppContext(`Photos of ${userRes.data.first_name} ${userRes.data.last_name}`);
      })
      .catch(err => {
        console.error("fetch failed:", err);
      });
  }
  handleCommentAdd = (photoId, event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const userComment = form.comment.value.trim();

    if (!userComment) {
      this.setState({ commentError: "Comment cannot be empty!!" });
      return;
    }
    this.setState({ makeCommentTo: photoId, commentError: "" });

    axios.post(`/commentsOfPhoto/${photoId}`, { comment: userComment })
      .then(() => {
        form.reset();
        this.setState({ makeCommentTo: null });
        this.updateUser();
      })
      .catch(() => {
        this.setState({
          makeCommentTo: null,
          commentError: "Failed to post",
        });
      });
  };

  render() {
    const photos = this.state.userPhotos;
    const user = this.state.user;

    const photoList = photos.map((photo) => (
      <Stack direction="column" key={photo._id}>
        <img src={`/images/${photo.file_name}`} alt={photo.file_name} />
        <Typography variant="caption" sx={{ ml: "auto" }}>
          {new Date(photo.date_time).toLocaleString()}
        </Typography>

        <Stack direction="column" spacing={1}>
          {/* negative margin because I am too lazy to fix the spacing properly */}
          <Typography variant="h6" sx={{ mt: -1 }}>
            Comments ({photo.comments?.length ?? 0})
          </Typography>
          {photo.comments ? (
            photo.comments.map((comment) => (
              <Stack direction="column" key={comment._id}>
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center" }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    <Link to={`/users/${comment.user._id}`}>
                      {comment.user.first_name} {comment.user.last_name}
                    </Link>
                  </Typography>
                  <Typography variant="caption">
                    {new Date(comment.date_time).toLocaleString()}
                  </Typography>
                </Stack>
                <Typography variant="body2">{comment.comment}</Typography>
              </Stack>
            ))
          ) : (
            <Typography variant="body2">
              There are no comments on this photo.
            </Typography>
          )}
          <form onSubmit={(event) => this.handleCommentAdd(photo._id, event)}>
            <TextField name="comment" label="Add a comment" variant="filled" fullWidth />
            <Button
              type="submit"
              variant="contained"
              disabled={this.state.makeCommentTo === photo._id}
              sx={{ width: "25%", mt: 1 }}
            >
              Post
            </Button>
          </form>
          {this.state.commentError && (
            <Typography color="error" variant="body2">
              {this.state.commentError}
            </Typography>
          )}
        </Stack>
      </Stack>
    ));

    return (
      <>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Photos of{" "}
          <Link to={`/users/${user._id}`}>
            {user.first_name} {user.last_name}
          </Link>
        </Typography>
        <Stack
          direction="column"
          spacing={6}
          pb={4}
          sx={{ overflowY: "scroll", maxHeight: "85vh" }} // because apparently this isn't on the paper?
        >
          {photoList}
        </Stack>
      </>
    );
  }
}

export default UserPhotos;
