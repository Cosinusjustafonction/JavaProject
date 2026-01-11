import React, { useEffect, useState } from 'react';
import { Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Box, TextField } from '@mui/material';
import Layout from '../components/Layout';
import client from '../api/client';

interface Evaluation {
  id: string;
  studentId: string;
  moduleId: string;
  noteTp: number;
  noteDs: number;
  noteProjet: number;
  participation: number;
  noteFinale: number;
}

const EvaluationPage: React.FC = () => {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const response = await client.get('/evaluations');
      setEvaluations(response.data);
    } catch (error) {
      console.error('Error fetching evaluations:', error);
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Grades & Evaluations
        </Typography>
        <Button variant="contained" color="primary">
          Enter New Grades
        </Button>
      </Box>
      <TableContainer component={Paper} sx={{ borderRadius: 4 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'f4f6f8' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Student ID</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Module ID</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>TP</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>DS</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Project</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Participation</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Final Grade</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {evaluations.length > 0 ? (
              evaluations.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{e.studentId}</TableCell>
                  <TableCell>{e.moduleId}</TableCell>
                  <TableCell>{e.noteTp}</TableCell>
                  <TableCell>{e.noteDs}</TableCell>
                  <TableCell>{e.noteProjet}</TableCell>
                  <TableCell>{e.participation}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    {e.noteFinale?.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">No evaluations found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Layout>
  );
};

export default EvaluationPage;
