'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import {
  createProgram,
  updateProgram,
  deleteProgram,
  enrollUser,
  unenrollUser,
} from '../api/programs.service';
import type { CreateProgramData, UpdateProgramData } from '../types';

