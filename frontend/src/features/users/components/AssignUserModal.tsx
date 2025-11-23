"use client";

import { useToast } from "@/contexts/ToastContext";
import { searchUsers } from "../api/users.service";
import { enrollUser } from "@/features/programs/api/programs.service";
import { User } from "@/types";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, useCallback } from "react";

