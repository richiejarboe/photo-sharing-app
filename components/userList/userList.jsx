import React from "react";
import {
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import axios from "axios";
import "./userList.css";

/**
 * Define UserList, a React component of project #5
 */
class UserList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      userList: [],
    };
  }

  componentDidMount() {
    axios.get("/user/list")
      .then(res => (
        this.setState({ userList: res.data })
      ))
      .catch(err => {
        console.error("fetch failed:", err);
      });
  }

  render() {
    return (
      <div>
        <List component="nav">
          <Typography className="userList-title" variant="h3">
            Users
          </Typography>
          <Divider />
          {this.state.userList.map((users) => (
            <>
              <ListItemButton
                selected={this.state.user_id === users._id}
                key={users._id}
                component="a"
                href={"#/users/" + users._id}
              >
                <ListItemText
                  disableTypography
                  className="userListText"
                  primary={users.first_name + " " + users.last_name}
                />
              </ListItemButton>
              <Divider />
            </>
          ))}
        </List>
      </div>
    );
  }
}

export default UserList;
