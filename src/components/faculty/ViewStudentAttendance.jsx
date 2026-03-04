import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Grid,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend
} from 'recharts';
import Navbar from '../common/Navbar';
import { useLocation } from 'react-router-dom';
import attendanceService from '../../services/attendanceService';

const COLORS = ['#4caf50', '#f44336'];

const ViewStudentAttendance = () => {
  const location = useLocation();
  const studentId = location.state?.studentId;
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAttendance = useCallback(async () => {
    if (!studentId) {
      setError('No student selected');
      setLoading(false);
      return;
    }

    try {
      const data = await attendanceService.viewAttendance(studentId);
      setAttendance(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setAttendance(null);
      } else {
        setError('Failed to fetch attendance data');
      }
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  if (loading) {
    return (
      <>
        <Navbar />
        <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Container>
      </>
    );
  }

  const attendancePercentage = attendance && attendance.totalClasses > 0
    ? ((attendance.attendedClasses / attendance.totalClasses) * 100).toFixed(2)
    : 0;

  const pieData = attendance ? [
    { name: 'Present', value: attendance.attendedClasses },
    { name: 'Absent', value: attendance.totalClasses - attendance.attendedClasses }
  ] : [];

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ padding: 4 }}>
          <Typography variant="h5" gutterBottom>
            Student Attendance
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {!attendance ? (
            <Typography variant="body1" color="textSecondary" align="center">
              No attendance record found.
            </Typography>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Attendance Summary
                    </Typography>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="body2" color="textSecondary">
                        Total Classes: {attendance.totalClasses}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Classes Attended: {attendance.attendedClasses}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Classes Missed: {attendance.totalClasses - attendance.attendedClasses}
                      </Typography>
                    </Box>

                    <Typography variant="body2" gutterBottom>
                      Attendance Percentage: {attendancePercentage}%
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(attendancePercentage, 100)}
                      sx={{ height: 10, borderRadius: 5 }}
                    />

                    <Box sx={{ mt: 2 }}>
                      <Typography
                        variant="h6"
                        color={attendancePercentage >= 75 ? 'success.main' : 'error.main'}
                      >
                        {attendancePercentage >= 75 ? 'Eligible' : 'Not Eligible'} for Exams
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Attendance Distribution
                    </Typography>
                    <Box sx={{ height: 250 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={(entry) => `${entry.name}: ${entry.value}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </Paper>
      </Container>
    </>
  );
};

export default ViewStudentAttendance;