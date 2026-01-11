import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Avatar } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { motion } from 'framer-motion';

import { useNavigate } from 'react-router-dom';
import client from '../api/client';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const response = await client.post('/auth/login', { 
                usernameOrEmail: username, 
                password 
            });
            const data = response.data.data || response.data;
            localStorage.setItem('token', data.accessToken);
            localStorage.setItem('username', username); // Store username for display
            if (data.role) {
                localStorage.setItem('role', data.role);
            }
            if (data.studentId) {
                localStorage.setItem('studentId', data.studentId);
            }
            if (data.teacherId) {
                localStorage.setItem('teacherId', data.teacherId);
            }
            if (data.userId) {
                localStorage.setItem('userId', data.userId);
            }
            
            // Redirect based on role
            if (data.role === 'ETUDIANT') {
                navigate('/student-portal');
            } else if (data.role === 'ENSEIGNANT') {
                navigate('/teacher-portal');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            setError('Invalid credentials');
        }
    };

    return (
        <Container component="main" maxWidth="xs">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Box
                    sx={{
                        marginTop: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                    }}
                >
                    <Paper
                        elevation={6}
                        sx={{
                            padding: 4,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            borderRadius: 4,
                            background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
                        }}
                    >
                        <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
                            <LockOutlinedIcon />
                        </Avatar>
                        <Typography component="h1" variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
                            Sign In
                        </Typography>
                        {error && <Typography color="error" sx={{ mt: 2 }}>{error}</Typography>}
                        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="username"
                                label="Username or Email"
                                name="username"
                                autoComplete="username"
                                autoFocus
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                sx={{ borderRadius: 2 }}
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Password"
                                type="password"
                                id="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                sx={{ borderRadius: 2 }}
                            />
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                sx={{
                                    mt: 3,
                                    mb: 2,
                                    py: 1.5,
                                    borderRadius: 3,
                                    textTransform: 'none',
                                    fontSize: '1.1rem',
                                    fontWeight: 'bold',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                }}
                            >
                                Sign In
                            </Button>
                        </Box>
                    </Paper>
                </Box>
            </motion.div>
        </Container>
    );
};

export default LoginPage;
