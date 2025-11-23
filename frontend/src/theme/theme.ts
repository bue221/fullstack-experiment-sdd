import { createTheme } from '@mui/material/styles';

/**
 * Custom Dark Theme Configuration for Material UI
 * 
 * This theme provides a dark mode design system with:
 * - Custom color palette optimized for dark backgrounds
 * - Typography using Roboto/Inter fonts
 * - Component overrides for consistent styling
 * - Optimized for Server Side Rendering (SSR)
 */
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0B0F19', // Very dark blue/almost black
      paper: '#111827', // Slightly lighter for cards and modals
    },
    primary: {
      main: '#3B82F6', // Vibrant blue for primary actions
    },
    secondary: {
      main: '#10B981', // Emerald green for success/secondary actions
    },
    error: {
      main: '#EF4444', // Standard red for alerts
    },
  },
  typography: {
    fontFamily: [
      'Roboto',
      'Inter',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Avoid uppercase text
          borderRadius: 8, // Rounded corners
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none', // Remove white overlay in dark mode
        },
      },
    },
  },
});

