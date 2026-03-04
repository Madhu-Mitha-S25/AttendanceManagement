import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert
} from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import Navbar from '../common/Navbar';
import { useAuth } from '../../context/AuthContext';
import leaveService from '../../services/leaveService';
import { toast } from 'react-toastify';

const validationSchema = yup.object({
  reason: yup.string().required('Reason is required'),
  fromDate: yup.string().required('From date is required'),
  toDate: yup.string()
    .required('To date is required')
    .test('is-greater', 'To date must be after from date', function(value) {
      const { fromDate } = this.parent;
      return !fromDate || !value || new Date(value) >= new Date(fromDate);
    })
});

const ApplyLeave = () => {
  const { user } = useAuth();
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: {
      reason: '',
      fromDate: '',
      toDate: ''
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      try {
        await leaveService.applyLeave(user.id, {
          reason: values.reason,
          fromDate: values.fromDate,
          toDate: values.toDate
        });
        toast.success('Leave applied successfully!');
        formik.resetForm();
      } catch (error) {
        setError('Failed to apply for leave');
      }
    }
  });

  return (
    <>
      <Navbar />
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ padding: 4 }}>
          <Typography variant="h5" gutterBottom>
            Apply for Leave
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={formik.handleSubmit}>
            <TextField
              fullWidth
              id="reason"
              name="reason"
              label="Reason for Leave"
              multiline
              rows={4}
              margin="normal"
              value={formik.values.reason}
              onChange={formik.handleChange}
              error={formik.touched.reason && Boolean(formik.errors.reason)}
              helperText={formik.touched.reason && formik.errors.reason}
            />

            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  id="fromDate"
                  name="fromDate"
                  label="From Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={formik.values.fromDate}
                  onChange={formik.handleChange}
                  error={formik.touched.fromDate && Boolean(formik.errors.fromDate)}
                  helperText={formik.touched.fromDate && formik.errors.fromDate}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  id="toDate"
                  name="toDate"
                  label="To Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={formik.values.toDate}
                  onChange={formik.handleChange}
                  error={formik.touched.toDate && Boolean(formik.errors.toDate)}
                  helperText={formik.touched.toDate && formik.errors.toDate}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 3 }}
            >
              Apply for Leave
            </Button>
          </form>
        </Paper>
      </Container>
    </>
  );
};

export default ApplyLeave;