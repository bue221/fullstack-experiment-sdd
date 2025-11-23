'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Avatar,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Skeleton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  CalendarToday as CalendarIcon,
  PersonRemove as PersonRemoveIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { ProtectedLayout, Loading, Error } from '@/components';
import { getProgramById, getUsersByProgram, unenrollUser } from '@/features/programs/api/programs.service';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { AssignUserModal, CreateUserModal } from '@/features/users';
import type { Program } from '@/features/programs/types';
import type { User } from '@/features/users/types';
import { formatDate, getStatusColor } from '@/utils';

