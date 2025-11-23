'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ProtectedLayout, Loading, Error } from '@/components';
import { ProgramForm } from '@/features/programs';
import { getProgramById } from '@/features/programs/api/programs.service';
import { useAuth } from '@/contexts/AuthContext';
import type { Program } from '@/features/programs/types';

