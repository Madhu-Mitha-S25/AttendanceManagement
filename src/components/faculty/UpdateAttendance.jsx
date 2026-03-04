import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material';
import Navbar from '../common/Navbar';
import { useAuth } from '../../context/AuthContext';
import attendanceService from '../../services/attendanceService';
import userService from '../../services/userService';
import { toast } from 'react-toastify';

const UpdateAttendance = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [attendance, setAttendance] = useState({
    totalClasses: 0,
    attendedClasses: 0
  });
  const [currentAttendance, setCurrentAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await userService.getUsersByRole('STUDENT');
      setStudents(data);
    } catch (error) {
      setError('Failed to fetch students');
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleStudentChange = async (e) => {
    const studentId = e.target.value;
    setSelectedStudent(studentId);
    setLoading(true);
    
    try {
      const attendanceData = await attendanceService.viewAttendance(studentId);
      setCurrentAttendance(attendanceData);
      setAttendance({
        totalClasses: attendanceData.totalClasses,
        attendedClasses: attendanceData.attendedClasses
      });
    } catch (error) {
      if (error.response?.status === 404) {
        try {
          const newAttendance = await attendanceService.createAttendance(studentId);
          setCurrentAttendance(newAttendance);
          setAttendance({
            totalClasses: 0,
            attendedClasses: 0
          });
        } catch (createError) {
          setError('Failed to create attendance record');
        }
      } else {
        setError('Failed to load attendance data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await attendanceService.updateAttendance(
        user.id,
        selectedStudent,
        attendance.totalClasses,
        attendance.attendedClasses
      );
      toast.success('Attendance updated successfully!');
      
      // Refresh attendance data
      const updatedAttendance = await attendanceService.viewAttendance(selectedStudent);
      setCurrentAttendance(updatedAttendance);
    } catch (error) {
      setError('Failed to update attendance');
    }
  };

  const handleChange = (e) => {
    setAttendance({
      ...attendance,
      [e.target.name]: parseInt(e.target.value) || 0
    });
  };

  if (studentsLoading) {
    return (
      <>
        <Navbar />
        <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ padding: 4 }}>
          <Typography variant="h5" gutterBottom>
            Update Student Attendance
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <FormControl fullWidth margin="normal">
            <InputLabel>Select Student</InputLabel>
            <Select
              value={selectedStudent}
              onChange={handleStudentChange}
              label="Select Student"
            >
              {students.map((student) => (
                <MenuItem key={student.id} value={student.id}>
                  {student.name} - {student.email}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {loading && <CircularProgress sx={{ mt: 2 }} />}

          {currentAttendance && !loading && (
            <Card sx={{ mt: 3, mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Current Attendance
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography>Total Classes: {currentAttendance.totalClasses}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography>Attended: {currentAttendance.attendedClasses}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography>
                      Percentage: {currentAttendance.totalClasses > 0
                        ? ((currentAttendance.attendedClasses / currentAttendance.totalClasses) * 100).toFixed(2)
                        : 0}%
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  name="totalClasses"
                  label="Total Classes"
                  type="number"
                  value={attendance.totalClasses}
                  onChange={handleChange}
                  margin="normal"
                  disabled={!selectedStudent || loading}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  name="attendedClasses"
                  label="Attended Classes"
                  type="number"
                  value={attendance.attendedClasses}
                  onChange={handleChange}
                  margin="normal"
                  disabled={!selectedStudent || loading}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 3 }}
              disabled={!selectedStudent || loading}
            >
              Update Attendance
            </Button>
          </form>
        </Paper>
      </Container>
    </>
  );
};

export default UpdateAttendance;