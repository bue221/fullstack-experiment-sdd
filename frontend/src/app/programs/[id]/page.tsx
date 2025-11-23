'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Grid,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Edit as EditIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { ProtectedLayout, Loading, Error } from '@/components';
import { programsApi } from '@/lib/api/index';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Program } from '@/types';
import { formatDate, getStatusColor, getStatusLabel } from '@/utils';

