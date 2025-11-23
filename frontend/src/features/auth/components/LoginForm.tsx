'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
} from '@mui/material';
import { Loading } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/lib/api/index';
import type { LoginFormData } from '../types';

