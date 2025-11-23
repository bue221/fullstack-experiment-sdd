'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getAllPrograms } from '../api/programs.service';
import type { Program, ProgramStatus } from '../types';

