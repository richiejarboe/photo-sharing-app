import React from 'react';
import {
  Box, Button, TextField
} from '@mui/material';
import axios from 'axios';
import './userDetail.css';


/**
 * Define UserDetail, a React component of project #5
 */
class UserDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      user: {}
    };
  }

  componentDidMount() {
    this.updateUser();
  }

  componentDidUpdate(prevProps) {
    // Check if the userId in the route has changed
    if (this.props.match.params.userId !== prevProps.match.params.userId) {
      this.updateUser();
    }
  }

  updateUser() {
    const userId = this.props.match.params.userId;
    axios.get(`/user/${userId}`)
      .then(res => {
        const user = res.data;
        this.setState({ user: user });
        this.props.setAppContext(`Details of ${user.first_name} ${user.last_name}`);
      })
      .catch(err => {
        console.error("fetch failed:", err);
      });
  }

  render() {
    const user = this.state.user;

    if (!user || Object.keys(user).length === 0) {
      return <div>Loading...</div>;
    }

    return (
      <div>
        <Box component="form" noValidate autoComplete="off">
          <div>
            <Button variant="contained" component="a" href={`#/photos/${user._id}`}>
              View Photos
            </Button>
          </div>
          <div>
            <TextField label="First Name" variant="outlined" InputProps={{ readOnly: true }} fullWidth
              margin="normal" value={user.first_name} />
          </div>
          <div>
            <TextField label="Last Name" variant="outlined" InputProps={{ readOnly: true }} fullWidth
              margin="normal" value={user.last_name} />
          </div>
          <div>
            <TextField label="Location" variant="outlined" InputProps={{ readOnly: true }} fullWidth
              margin="normal" value={user.location} />
          </div>
          <div>
            <TextField label="Occupation" variant="outlined" InputProps={{ readOnly: true }} fullWidth
              margin="normal" value={user.occupation} />
          </div>
          <div>
            <TextField label="Description" variant="outlined" multiline rows={4}
              InputProps={{ readOnly: true }} fullWidth margin="normal" value={user.description} />
          </div>
        </Box>
      </div>
    );
  }
}

export default UserDetail;
