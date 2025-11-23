'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Search as SearchIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { Loading, Error } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { usePrograms } from '../hooks/usePrograms';
import { useProgramMutations } from '../hooks/useProgramMutations';
import { formatDate, getStatusColor } from '@/utils';

