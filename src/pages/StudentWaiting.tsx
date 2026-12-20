import React from 'react';
import { Typography, Container, Paper, Button } from '@mui/material';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useAuth } from '../contexts/AuthContext';

// Shown to every signed-in account that is not a coach (admin).
// Student, purchase and attendance records are coach-only (see firebase.rules),
// so a student account has nothing to load yet.
const StudentWaiting: React.FC = () => {
  const { currentUser, logout } = useAuth();
  if (currentUser?.profileLoadFailed) {
    return (
      <Container maxWidth="sm" sx={{ mt: 6 }}>
        <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 2 }}>
          <Typography variant="h5" component="h1" gutterBottom align="center">
            Couldn't load your account
          </Typography>
          <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 3 }}>
            Check your connection and try again.
          </Typography>
          <Button variant="contained" onClick={() => window.location.reload()} sx={{ mb: 1 }}>
            Try again
          </Button>
          <Button variant="text" onClick={() => logout()}>
            Sign out
          </Button>
        </Paper>
      </Container>
    );
  }
  return (
    <Container maxWidth="sm" sx={{ mt: 6 }}>
      <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 2 }}>
        <HourglassEmptyIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" component="h1" gutterBottom align="center">
          Your account is a student account
        </Typography>
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 3 }}>
          Class records are only visible to coaches. If you are a coach, ask the admin to
          turn {currentUser?.email || 'this account'} into a coach account, then sign in again.
        </Typography>
        <Button variant="outlined" onClick={() => logout()}>
          Sign out
        </Button>
      </Paper>
    </Container>
  );
};

export default StudentWaiting;
