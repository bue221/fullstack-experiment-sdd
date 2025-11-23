"use client";

import { useToast } from "@/contexts/ToastContext";
import { createUser } from "../api/users.service";
import { isValidEmail, validatePassword, validateRequired, generatePassword } from "@/utils";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import type { CreateUserData } from "../types";

