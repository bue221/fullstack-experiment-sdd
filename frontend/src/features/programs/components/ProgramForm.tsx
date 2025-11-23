'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { Error } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { useProgramMutations } from '../hooks/useProgramMutations';
import type { ProgramStatus, CreateProgramData, UpdateProgramData } from '../types';

