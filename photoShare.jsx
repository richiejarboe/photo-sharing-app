import React from 'react';
import ReactDOM from 'react-dom';
import {
  HashRouter, Route, Switch
} from 'react-router-dom';
import {
  Grid, Paper
} from '@mui/material';
import './styles/main.css';

// import necessary components
import TopBar from './components/topBar/TopBar';
import UserDetail from './components/userDetail/userDetail';
import UserList from './components/userList/userList';
import UserPhotos from './components/userPhotos/userPhotos';
import LoginRegister from './components/loginRegister/loginRegister';

class PhotoShare extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      appContext: "", // this stores "user details - [name]"
      currentUser: null,
      photoListVersion: 0,
    };
  }

  // Define the callback function to update TopBar text
  setAppContext = (context) => {
    this.setState({ appContext: context });
  };

  changeUser = (user) => {
    this.setState({ currentUser: user });
  };

  handlePhotoUploaded = () => {
    this.setState((s) => ({ photoListVersion: s.photoListVersion + 1 }));
  };

  render() {
    if (!this.state.currentUser) {
      return (
        <LoginRegister changeUser={this.changeUser} />
      );
    }

    return (
      <HashRouter>
        <div>
          <Grid container spacing={8}>
            <Grid item xs={12}>
              {/* Pass the state variable to TopBar as viewContext */}
              <TopBar
                viewContext={this.state.appContext}
                user={this.state.currentUser}
                changeUser={this.changeUser}
                onPhotoUploaded={this.handlePhotoUploaded}
              />
            </Grid>
            <div className="main-topbar-buffer" />
            <Grid item sm={3}>
              <Paper className="main-grid-item">
                <UserList />
              </Paper>
            </Grid>
            <Grid item sm={9}>
              <Paper className="main-grid-item">
                <Switch>
                  <Route path="/users/:userId"
                    render={props => <UserDetail {...props} setAppContext={this.setAppContext} />}
                  />

                  <Route path="/photos/:userId"
                    render={props => (
                      <UserPhotos
                        {...props}
                        setAppContext={this.setAppContext}
                        photoListVersion={this.state.photoListVersion}
                      />
                    )}
                  />

                  <Route path="/users" component={UserList} />
                </Switch>
              </Paper>
            </Grid>
          </Grid>
        </div>
      </HashRouter>
    );
  }
}


ReactDOM.render(
  <PhotoShare />,
  document.getElementById('photoshareapp'),
);
