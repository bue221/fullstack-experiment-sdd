'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  Pagination,
  Paper,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import { ProtectedLayout, Loading, Error } from '@/components';
import { programsApi, normalizeProgramsResponse } from '@/lib/api/index';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Program, PaginatedResponse } from '@/types';
import { formatDate, getStatusColor, getStatusLabel } from '@/utils';

