import { AppBar, Button, Toolbar, Typography } from "@mui/material";
import axios from "axios";
import React from "react";
import { withRouter } from "react-router-dom";
import "./TopBar.css";

/**
 * Define TopBar, a React componment of project #5
 */
class TopBar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      version: "",
    };
    this.fileInputRef = React.createRef();
  }

  componentDidMount() {
    axios
      .get("/test/info")
      .then((res) => this.setState({ version: res.data.version }))
      .catch((err) => {
        console.error("fetch failed:", err);
      });
  }

  handleLogout = () => {
    axios
      .post("/admin/logout")
      .then(() => {
        this.props.changeUser(null);
      })
      .catch((err) => {
        console.error("logout failed:", err);
      });
  };

  handleAddPhotoClick = () => {
    if (this.fileInputRef.current) {
      this.fileInputRef.current.click();
    }
  };

  handleFileSelected = (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const domForm = new FormData();
    domForm.append("uploadedphoto", file);

    axios
      .post("/photos/new", domForm)
      .then(() => {
        const { user, onPhotoUploaded, history } = this.props;
        if (onPhotoUploaded) {
          onPhotoUploaded();
        }
        if (user && user._id && history) {
          history.push(`/photos/${user._id}`);
        }
      })
      .catch((err) => console.error("Upload failed:", err))
      .finally(() => {
        // Allow selecting the same file again after upload or cancel.
        const el = event.target;
        el.value = "";
      });
  };

  render() {
    const { user } = this.props;
    const loggedIn = Boolean(user);

    return (
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar style={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h5" color="inherit">
            Group 13 {` (Version: ${this.state.version ?? 0}) `}
            {loggedIn ? `Hi ${user.first_name}` : "Please Login"}
          </Typography>

          {loggedIn && (
            <>
              <input
                ref={this.fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={this.handleFileSelected}
              />
              <Button
                variant="contained"
                sx={{ backgroundColor: "#fff", color: "#1976d2" }}
                onClick={this.handleAddPhotoClick}
              >
                Add Photo
              </Button>
            </>
          )}

          <Typography variant="h5" color="inherit">
            {this.props.viewContext}
          </Typography>

          {loggedIn && (
            <Button color="inherit" onClick={this.handleLogout}>
              Logout
            </Button>
          )}
        </Toolbar>
      </AppBar>
    );
  }
}

export default withRouter(TopBar);
