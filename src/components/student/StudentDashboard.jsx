import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  CircularProgress,
  LinearProgress,
  Chip,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../common/Navbar';
import { useAuth } from '../../context/AuthContext';
import attendanceService from '../../services/attendanceService';
import leaveService from '../../services/leaveService';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import EventNoteIcon from '@mui/icons-material/EventNote';
import HistoryIcon from '@mui/icons-material/History';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import CancelIcon from '@mui/icons-material/Cancel';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SchoolIcon from '@mui/icons-material/School';
import WarningIcon from '@mui/icons-material/Warning';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [leaveStats, setLeaveStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  });

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      // Fetch attendance
      try {
        const attendanceData = await attendanceService.viewAttendance(user.id);
        setAttendance(attendanceData);
      } catch (error) {
        // viewAttendance now returns null for 404/500, but keep defensive
        if (error.response?.status === 404) {
          setAttendance(null);
        }
      }

      // Fetch leave history
      const leaves = await leaveService.getStudentLeaves(user.id);
      setRecentLeaves(leaves.slice(0, 5));
      
      // Calculate leave statistics
      const stats = leaves.reduce((acc, leave) => {
        acc.total++;
        acc[leave.status.toLowerCase()]++;
        return acc;
      }, { pending: 0, approved: 0, rejected: 0, total: 0 });
      
      setLeaveStats(stats);

    } catch (error) {
      console.error('Failed to fetch student data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <PendingIcon color="warning" />;
      case 'APPROVED':
        return <CheckCircleIcon color="success" />;
      case 'REJECTED':
        return <CancelIcon color="error" />;
      default:
        return null;
    }
  };

  const getStatusChip = (status) => {
    const colors = {
      PENDING: 'warning',
      APPROVED: 'success',
      REJECTED: 'error'
    };
    return <Chip label={status} color={colors[status] || 'default'} size="small" />;
  };

  const QuickActionCard = ({ title, description, icon, path, color }) => (
    <Grid item xs={12} md={4}>
      <Card 
        sx={{ 
          cursor: 'pointer',
          height: '100%',
          '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 }
        }}
        onClick={() => navigate(path)}
      >
        <CardContent>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Avatar sx={{ bgcolor: color, width: 48, height: 48 }}>
              {icon}
            </Avatar>
            <Typography variant="h6">{title}</Typography>
          </Box>
          <Typography variant="body2" color="textSecondary">
            {description}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );

  const StatCard = ({ title, value, icon, color }) => (
    <Grid item xs={6} md={3}>
      <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
        <Avatar sx={{ bgcolor: color, mx: 'auto', mb: 1, width: 40, height: 40 }}>
          {icon}
        </Avatar>
        <Typography variant="h5">{value}</Typography>
        <Typography variant="body2" color="textSecondary">{title}</Typography>
      </Paper>
    </Grid>
  );

  if (loading) {
    return (
      <>
        <Navbar />
        <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
          <CircularProgress />
        </Container>
      </>
    );
  }

  const attendancePercentage = attendance && attendance.totalClasses > 0
    ? ((attendance.attendedClasses / attendance.totalClasses) * 100).toFixed(2)
    : 0;

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Welcome Section */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, bgcolor: 'primary.main', color: 'white', borderRadius: 2 }}>
          <Typography variant="h4" gutterBottom>
            Welcome back, {user?.name}! 📚
          </Typography>
          <Typography variant="body1">
            Track your attendance and manage your leave requests.
          </Typography>
        </Paper>

        {/* Quick Stats */}
        <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
          Your Summary
        </Typography>
        <Grid container spacing={3}>
          <StatCard
            title="Attendance"
            value={attendance ? `${attendancePercentage}%` : 'N/A'}
            icon={<SchoolIcon />}
            color="#1976d2"
          />
          <StatCard
            title="Present Days"
            value={attendance?.attendedClasses || 0}
            icon={<CheckCircleIcon />}
            color="#2e7d32"
          />
          <StatCard
            title="Total Leaves"
            value={leaveStats.total}
            icon={<EventNoteIcon />}
            color="#ed6c02"
          />
          <StatCard
            title="Approved"
            value={leaveStats.approved}
            icon={<CheckCircleIcon />}
            color="#2e7d32"
          />
        </Grid>

        {/* Attendance Alert */}
        {attendance && (
          <Paper 
            elevation={2} 
            sx={{ 
              p: 3, 
              mt: 3, 
              bgcolor: attendancePercentage >= 75 ? 'success.light' : 'error.light',
              color: attendancePercentage >= 75 ? 'success.dark' : 'error.dark'
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              {attendancePercentage >= 75 ? <CheckCircleIcon /> : <WarningIcon />}
              <Box flex={1}>
                <Typography variant="h6">
                  {attendancePercentage >= 75 
                    ? 'You are eligible for exams! 🎉' 
                    : 'Warning: Low attendance! Please improve.'}
                </Typography>
                <Typography variant="body2">
                  Current attendance: {attendancePercentage}% 
                  ({attendance.attendedClasses}/{attendance.totalClasses} classes)
                </Typography>
              </Box>
            </Box>
          </Paper>
        )}

        {/* Quick Actions */}
        <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={3}>
          <QuickActionCard
            title="View Attendance"
            description="Check your attendance record and percentage"
            icon={<VisibilityIcon />}
            path="/student/view-attendance"
            color="#1976d2"
          />
          <QuickActionCard
            title="Apply for Leave"
            description="Submit a new leave request"
            icon={<EventNoteIcon />}
            path="/student/apply-leave"
            color="#ed6c02"
          />
          <QuickActionCard
            title="Leave History"
            description="View all your leave requests"
            icon={<HistoryIcon />}
            path="/student/leave-history"
            color="#2e7d32"
          />
        </Grid>

        {/* Recent Leave Requests */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Recent Leave Requests</Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/student/leave-history')}
                >
                  View All
                </Button>
              </Box>
              
              {recentLeaves.length === 0 ? (
                <Typography color="textSecondary" align="center" py={4}>
                  No leave requests yet
                </Typography>
              ) : (
                <List>
                  {recentLeaves.map((leave) => (
                    <React.Fragment key={leave.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.light' }}>
                            {getStatusIcon(leave.status)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="subtitle2">
                                {leave.reason}
                              </Typography>
                              {getStatusChip(leave.status)}
                            </Box>
                          }
                          secondary={
                            <Typography variant="caption" color="textSecondary">
                              {leave.fromDate} to {leave.toDate}
                            </Typography>
                          }
                        />
                      </ListItem>
                      <Divider variant="inset" component="li" />
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>

          {/* Attendance Summary */}
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Attendance Summary
              </Typography>
              
              {!attendance ? (
                <Alert severity="info" sx={{ mt: 2 }}>
                  No attendance record found. Please contact your faculty.
                </Alert>
              ) : (
                <Box>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Overall Attendance
                    </Typography>
                    <Typography variant="h3" color="primary.main">
                      {attendancePercentage}%
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min(attendancePercentage, 100)} 
                      sx={{ height: 10, borderRadius: 5, mt: 1 }}
                      color={attendancePercentage >= 75 ? 'success' : 'error'}
                    />
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="textSecondary">
                          Total Classes
                        </Typography>
                        <Typography variant="h5">
                          {attendance.totalClasses}
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="textSecondary">
                          Attended
                        </Typography>
                        <Typography variant="h5" color="success.main">
                          {attendance.attendedClasses}
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="textSecondary">
                          Missed
                        </Typography>
                        <Typography variant="h5" color="error.main">
                          {attendance.totalClasses - attendance.attendedClasses}
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="body2" color="textSecondary">
                          Required to reach 75%
                        </Typography>
                        <Typography variant="h5" color="warning.main">
                          {Math.max(0, Math.ceil((0.75 * attendance.totalClasses) - attendance.attendedClasses))}
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Calendar View Placeholder */}
        <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <CalendarTodayIcon color="primary" />
            <Typography variant="h6">Upcoming Schedule</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="primary">Today</Typography>
                  <Typography variant="body2">Mathematics - 10:00 AM</Typography>
                  <Typography variant="body2">Physics - 2:00 PM</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="primary">Tomorrow</Typography>
                  <Typography variant="body2">Chemistry - 9:00 AM</Typography>
                  <Typography variant="body2">Computer Science - 11:00 AM</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="primary">This Week</Typography>
                  <Typography variant="body2">3 more classes scheduled</Typography>
                  <Typography variant="body2">1 lab session</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </>
  );
};

export default StudentDashboard;