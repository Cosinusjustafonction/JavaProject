import React, { useEffect, useState } from 'react';
import { Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Box, IconButton, Chip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Layout from '../components/Layout';
import client from '../api/client';

interface Module {
  id: string;
  nom: string;
  filiere: string;
  semestre: number;
  volumeHoraire: number;
  statut: string;
}

const ModuleManagement: React.FC = () => {
  const [modules, setModules] = useState<Module[]>([]);

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    try {
      const response = await client.get('/modules');
      setModules(response.data);
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Module Management
        </Typography>
        <Button variant="contained" color="primary">
          Add New Module
        </Button>
      </Box>
      <TableContainer component={Paper} sx={{ borderRadius: 4 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'f4f6f8' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Module Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Stream</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Semester</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Hours</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {modules.length > 0 ? (
              modules.map((mod) => (
                <TableRow key={mod.id}>
                  <TableCell>{mod.nom}</TableCell>
                  <TableCell>{mod.filiere}</TableCell>
                  <TableCell>{mod.semestre}</TableCell>
                  <TableCell>{mod.volumeHoraire}h</TableCell>
                  <TableCell>
                    <Chip 
                      label={mod.statut} 
                      color={mod.statut === 'actif' ? 'success' : 'default'} 
                      size="small" 
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton color="primary"><EditIcon /></IconButton>
                    <IconButton color="error"><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">No modules found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Layout>
  );
};

export default ModuleManagement;
