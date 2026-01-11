import React from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Layout from '../components/Layout';

const data = [
  { name: 'Jan', students: 400, grades: 12 },
  { name: 'Feb', students: 300, grades: 15 },
  { name: 'Mar', students: 200, grades: 14 },
  { name: 'Apr', students: 278, grades: 16 },
  { name: 'May', students: 189, grades: 13 },
];

const Dashboard: React.FC = () => {
  return (
    <Layout>
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
          Dashboard Overview
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 4, bgcolor: '#0F3460', color: 'white' }}>
              <Typography variant="h6">Total Students</Typography>
              <Typography variant="h3" sx={{ mt: 'auto' }}>1,280</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 4, bgcolor: '#00D4FF', color: 'white' }}>
              <Typography variant="h6">Total Teachers</Typography>
              <Typography variant="h3" sx={{ mt: 'auto' }}>85</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 4, bgcolor: '#FFD700', color: 'white' }}>
              <Typography variant="h6">Active Modules</Typography>
              <Typography variant="h3" sx={{ mt: 'auto' }}>42</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140, borderRadius: 4, bgcolor: '#00C853', color: 'white' }}>
              <Typography variant="h6">Graduation Rate</Typography>
              <Typography variant="h3" sx={{ mt: 'auto' }}>94%</Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Paper elevation={2} sx={{ p: 3, borderRadius: 4, height: 400 }}>
              <Typography variant="h6" gutterBottom>Enrollment Trends</Typography>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="students" stroke="#0F3460" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper elevation={2} sx={{ p: 3, borderRadius: 4, height: 400 }}>
              <Typography variant="h6" gutterBottom>Average Grades</Typography>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={data}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="grades" fill="#00D4FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
};

export default Dashboard;
