import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Auth Components
import Login from './components/auth/Login';
import PrivateRoute from './components/common/PrivateRoute';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import AddUser from './components/admin/AddUser';
import UsersList from './components/admin/UsersList';

// Faculty Components
import FacultyDashboard from './components/faculty/FacultyDashboard';
import UpdateAttendance from './components/faculty/UpdateAttendance';
import PendingLeaves from './components/faculty/PendingLeaves';
import StudentList from './components/faculty/StudentList';
import ViewStudentAttendance from './components/faculty/ViewStudentAttendance';
import StudentLeaveHistory from './components/faculty/StudentLeaveHistory';

// Student Components
import StudentDashboard from './components/student/StudentDashboard';
import ViewAttendance from './components/student/ViewAttendance';
import ApplyLeave from './components/student/ApplyLeave';
import LeaveHistory from './components/student/LeaveHistory';

function App() {
  return (
    <div className="App">
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={
          <PrivateRoute role="ADMIN">
            <AdminDashboard />
          </PrivateRoute>
        } />
        <Route path="/admin/add-user" element={
          <PrivateRoute role="ADMIN">
            <AddUser />
          </PrivateRoute>
        } />
        <Route path="/admin/users" element={
          <PrivateRoute role="ADMIN">
            <UsersList />
          </PrivateRoute>
        } />
        
        {/* Faculty Routes */}
        <Route path="/faculty" element={
          <PrivateRoute role="FACULTY">
            <FacultyDashboard />
          </PrivateRoute>
        } />
        <Route path="/faculty/update-attendance" element={
          <PrivateRoute role="FACULTY">
            <UpdateAttendance />
          </PrivateRoute>
        } />
        <Route path="/faculty/pending-leaves" element={
          <PrivateRoute role="FACULTY">
            <PendingLeaves />
          </PrivateRoute>
        } />
        <Route path="/faculty/students" element={
          <PrivateRoute role="FACULTY">
            <StudentList />
          </PrivateRoute>
        } />
        <Route path="/faculty/student-attendance" element={
          <PrivateRoute role="FACULTY">
            <ViewStudentAttendance />
          </PrivateRoute>
        } />
        <Route path="/faculty/student-leaves" element={
          <PrivateRoute role="FACULTY">
            <StudentLeaveHistory />
          </PrivateRoute>
        } />
        
        {/* Student Routes */}
        <Route path="/student" element={
          <PrivateRoute role="STUDENT">
            <StudentDashboard />
          </PrivateRoute>
        } />
        <Route path="/student/view-attendance" element={
          <PrivateRoute role="STUDENT">
            <ViewAttendance />
          </PrivateRoute>
        } />
        <Route path="/student/apply-leave" element={
          <PrivateRoute role="STUDENT">
            <ApplyLeave />
          </PrivateRoute>
        } />
        <Route path="/student/leave-history" element={
          <PrivateRoute role="STUDENT">
            <LeaveHistory />
          </PrivateRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;