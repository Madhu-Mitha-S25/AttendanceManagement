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
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../common/Navbar';
import { useAuth } from '../../context/AuthContext';
import leaveService from '../../services/leaveService';
import userService from '../../services/userService';
import attendanceService from '../../services/attendanceService';

// Icons
import UpdateIcon from '@mui/icons-material/Update';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import PeopleIcon from '@mui/icons-material/People';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import SchoolIcon from '@mui/icons-material/School';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    pendingLeaves: 0,
    totalClasses: 0,
    averageAttendance: 0,
    studentsBelow75: 0
  });
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [lowAttendanceStudents, setLowAttendanceStudents] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch students count
      const students = await userService.getUsersByRole('STUDENT');
      
      // Fetch pending leaves
      const pendingLeaves = await leaveService.getPendingLeaves();
      
      // Fetch attendance data for all students
      let totalAttendancePercentage = 0;
      let below75Count = 0;
      const lowAttendance = [];

      for (const student of students) {
        try {
          const attendance = await attendanceService.viewAttendance(student.id);
           if (attendance && attendance.totalClasses > 0) {
             const percentage = (attendance.attendedClasses / attendance.totalClasses) * 100;
             totalAttendancePercentage += percentage;
             
             if (percentage < 75) {
               below75Count++;
               lowAttendance.push({
                 ...student,
                 attendancePercentage: percentage.toFixed(2),
                 attended: attendance.attendedClasses,
                 total: attendance.totalClasses
               });
             }
           } else {
             // Student has no attendance record yet or viewAttendance returned null
             console.log(`No attendance record for student ${student.id}`);
          }
        } catch (error) {
          // Student has no attendance record yet
          console.log(`No attendance record for student ${student.id}`);
        }
      }

      const avgAttendance = students.length > 0 
        ? (totalAttendancePercentage / students.length).toFixed(2) 
        : 0;

      setStats({
        totalStudents: students.length,
        pendingLeaves: pendingLeaves.length,
        totalClasses: await getTotalClasses(),
        averageAttendance: avgAttendance,
        studentsBelow75: below75Count
      });

      setRecentLeaves(pendingLeaves.slice(0, 5));
      setLowAttendanceStudents(lowAttendance.slice(0, 5));
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalClasses = async () => {
    // This is a placeholder - you might want to create an API endpoint for this
    // For now, returning a mock value
    return 45;
  };

  const getStatusChip = (status) => {
    const colors = {
      PENDING: 'warning',
      APPROVED: 'success',
      REJECTED: 'error'
    };
    return <Chip label={status} color={colors[status] || 'default'} size="small" />;
  };

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <Grid item xs={12} sm={6} md={3}>
      <Card 
        sx={{ 
          cursor: onClick ? 'pointer' : 'default',
          '&:hover': onClick ? { transform: 'translateY(-4px)', boxShadow: 3 } : {}
        }}
        onClick={onClick}
      >
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography color="textSecondary" variant="body2" gutterBottom>
                {title}
              </Typography>
              <Typography variant="h4" component="h2">
                {value}
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: color, width: 48, height: 48 }}>
              {icon}
            </Avatar>
          </Box>
        </CardContent>
      </Card>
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

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Welcome Section */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, bgcolor: 'primary.main', color: 'white', borderRadius: 2 }}>
          <Typography variant="h4" gutterBottom>
            Welcome back, {user?.name}! 👋
          </Typography>
          <Typography variant="body1">
            Here's what's happening with your classes today.
          </Typography>
        </Paper>

        {/* Statistics Cards */}
        <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
          Quick Overview
        </Typography>
        <Grid container spacing={3}>
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={<PeopleIcon />}
            color="#1976d2"
            onClick={() => navigate('/faculty/students')}
          />
          <StatCard
            title="Pending Leaves"
            value={stats.pendingLeaves}
            icon={<PendingActionsIcon />}
            color="#ed6c02"
            onClick={() => navigate('/faculty/pending-leaves')}
          />
          <StatCard
            title="Avg. Attendance"
            value={`${stats.averageAttendance}%`}
            icon={<TrendingUpIcon />}
            color="#2e7d32"
          />
          <StatCard
            title="Below 75%"
            value={stats.studentsBelow75}
            icon={<WarningIcon />}
            color="#d32f2f"
          />
        </Grid>

        {/* Quick Actions */}
        <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
          Quick Actions
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 }
              }}
              onClick={() => navigate('/faculty/update-attendance')}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                    <UpdateIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">Update Attendance</Typography>
                    <Typography variant="body2" color="textSecondary">
                      Mark today's attendance
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 }
              }}
              onClick={() => navigate('/faculty/pending-leaves')}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56 }}>
                    <PendingActionsIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">Review Leaves</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {stats.pendingLeaves} pending requests
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 }
              }}
              onClick={() => navigate('/faculty/students')}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
                    <SchoolIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">View Students</Typography>
                    <Typography variant="body2" color="textSecondary">
                      Manage all students
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Activity and Alerts */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {/* Recent Leave Requests */}
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Recent Leave Requests</Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/faculty/pending-leaves')}
                >
                  View All
                </Button>
              </Box>
              
              {recentLeaves.length === 0 ? (
                <Typography color="textSecondary" align="center" py={4}>
                  No pending leave requests
                </Typography>
              ) : (
                <List>
                  {recentLeaves.map((leave) => (
                    <React.Fragment key={leave.id}>
                      <ListItem alignItems="flex-start">
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.light' }}>
                            <EventBusyIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="subtitle2">
                                {leave.student?.name}
                              </Typography>
                              {getStatusChip(leave.status)}
                            </Box>
                          }
                          secondary={
                            <>
                              <Typography variant="body2" component="span">
                                {leave.reason}
                              </Typography>
                              <Typography variant="caption" display="block" color="textSecondary">
                                {leave.fromDate} to {leave.toDate}
                              </Typography>
                            </>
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

          {/* Low Attendance Alert */}
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Low Attendance Alert (&lt;75%)</Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/faculty/students')}
                >
                  View All
                </Button>
              </Box>
              
              {lowAttendanceStudents.length === 0 ? (
                <Typography color="textSecondary" align="center" py={4}>
                  All students have good attendance
                </Typography>
              ) : (
                <List>
                  {lowAttendanceStudents.map((student) => (
                    <React.Fragment key={student.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'error.light' }}>
                            <WarningIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={student.name}
                          secondary={
                            <Box component="span">
                              <Typography variant="body2" component="span" color="error">
                                Attendance: {student.attendancePercentage}%
                              </Typography>
                              <Typography variant="caption" display="block" color="textSecondary">
                                Attended: {student.attended}/{student.total} classes
                              </Typography>
                            </Box>
                          }
                        />
                        <Button 
                          size="small" 
                          variant="outlined"
                          onClick={() => navigate('/faculty/update-attendance', { 
                            state: { selectedStudent: student.id } 
                          })}
                        >
                          Update
                        </Button>
                      </ListItem>
                      <Divider variant="inset" component="li" />
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>
        </Grid>

        
      </Container>
    </>
  );
};

export default FacultyDashboard;