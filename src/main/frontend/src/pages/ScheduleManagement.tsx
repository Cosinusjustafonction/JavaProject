import React, { useEffect, useState } from 'react';
import { Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Box, IconButton, Alert } from '@mui/material';
import Layout from '../components/Layout';
import client from '../api/client';

interface Schedule {
  id: string;
  module: { nom: string };
  enseignant: { nom: string; prenom: string };
  salle: { nomSalle: string };
  jourSemaine: string;
  heureDebut: string;
  heureFin: string;
  typeSeance: string;
}

const ScheduleManagement: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await client.get('/schedules');
      setSchedules(response.data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setError('Failed to fetch schedules');
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Schedule Management
        </Typography>
        <Button variant="contained" color="primary">
          Create New Session
        </Button>
      </Box>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper} sx={{ borderRadius: 4 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'f4f6f8' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Day</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Module</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Teacher</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Room</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {schedules.length > 0 ? (
              schedules.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.jourSemaine}</TableCell>
                  <TableCell>{s.heureDebut} - {s.heureFin}</TableCell>
                  <TableCell>{s.module?.nom}</TableCell>
                  <TableCell>{s.enseignant?.prenom} {s.enseignant?.nom}</TableCell>
                  <TableCell>{s.salle?.nomSalle}</TableCell>
                  <TableCell>{s.typeSeance}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">No schedules found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Layout>
  );
};

export default ScheduleManagement;
