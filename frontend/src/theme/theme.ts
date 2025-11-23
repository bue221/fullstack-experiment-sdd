import { createTheme, ThemeOptions } from '@mui/material/styles';
import { blackPalette } from './colors';


const themeOptions: ThemeOptions = {
  palette: {
    mode: 'light',
    
    primary: {
      50: blackPalette[50],
      100: blackPalette[100],
      200: blackPalette[200],
      300: blackPalette[300],
      400: blackPalette[400],
      500: blackPalette[500],
      600: blackPalette[600],
      700: blackPalette[700],
      800: blackPalette[800],
      900: blackPalette[900],
      main: blackPalette[950], 
      light: blackPalette[300],
      dark: blackPalette[800],
      contrastText: '#ffffff',
    },
    
    secondary: {
      50: blackPalette[50],
      100: blackPalette[100],
      200: blackPalette[200],
      300: blackPalette[300],
      400: blackPalette[400],
      500: blackPalette[500],
      600: blackPalette[600],
      700: blackPalette[700],
      800: blackPalette[800],
      900: blackPalette[900],
      main: blackPalette[600], 
      light: blackPalette[400],
      dark: blackPalette[800],
      contrastText: '#ffffff',
    },
    
    error: {
      50: '#fef2f2',
      100: '#fee2e2',
      200: '#fecaca',
      300: '#fca5a5',
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
      800: '#991b1b',
      900: '#7f1d1d',
      main: '#dc2626', 
      light: '#f87171',
      dark: '#991b1b',
      contrastText: '#ffffff',
    },
    
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
      main: '#d97706',
      light: '#fbbf24',
      dark: '#92400e',
      contrastText: '#ffffff',
    },
    
    info: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
      main: '#0284c7',
      light: '#38bdf8',
      dark: '#075985',
      contrastText: '#ffffff',
    },
    
    success: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
      main: '#16a34a',
      light: '#4ade80',
      dark: '#166534',
      contrastText: '#ffffff',
    },
    
    background: {
      default: blackPalette[50], 
      paper: '#ffffff', 
    },
    
    text: {
      primary: blackPalette[950], 
      secondary: blackPalette[800], 
      disabled: blackPalette[400], 
    },
    
    divider: blackPalette[200], 
    
    action: {
      active: blackPalette[800], 
      hover: blackPalette[100],
      selected: blackPalette[200],
      disabled: blackPalette[400], 
      disabledBackground: blackPalette[100],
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
    
    htmlFontSize: 16,
    h1: {
      fontWeight: 700,
      color: blackPalette[950],
    },
    h2: {
      fontWeight: 700,
      color: blackPalette[950],
    },
    h3: {
      fontWeight: 600,
      color: blackPalette[950],
    },
    h4: {
      fontWeight: 600,
      color: blackPalette[950],
    },
    h5: {
      fontWeight: 600,
      color: blackPalette[950], 
    },
    h6: {
      fontWeight: 600,
      color: blackPalette[950], 
    },
    body1: {
      color: blackPalette[950], 
      lineHeight: 1.6,
    },
    body2: {
      color: blackPalette[800], 
      lineHeight: 1.6,
    },
    button: {
      fontWeight: 500,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 600,
          padding: '8px 16px',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          },
        },
        contained: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
          fontWeight: 600,
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
          },
          '&.MuiButton-containedPrimary': {
            color: '#ffffff',
            backgroundColor: blackPalette[950],
            '&:hover': {
              backgroundColor: blackPalette[900],
            },
          },
        },
        outlined: {
          borderWidth: '2px',
          fontWeight: 600,
          '&:hover': {
            borderWidth: '2px',
            backgroundColor: blackPalette[50],
          },
          '&.MuiButton-outlinedPrimary': {
            borderColor: blackPalette[950],
            color: blackPalette[950],
            '&:hover': {
              borderColor: blackPalette[900],
              backgroundColor: blackPalette[50],
            },
          },
        },
        text: {
          fontWeight: 600,
          '&:hover': {
            backgroundColor: blackPalette[50],
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
        },
        elevation2: {
          boxShadow: '0 3px 6px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.23)',
        },
        elevation3: {
          boxShadow: '0 10px 20px rgba(0, 0, 0, 0.19), 0 6px 6px rgba(0, 0, 0, 0.23)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          '&:hover': {
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: blackPalette[600], 
            },
            '&.Mui-focused fieldset': {
              borderColor: blackPalette[950],
              borderWidth: '2px',
            },
            '& .MuiInputBase-input': {
              color: blackPalette[950], 
            },
          },
          '& .MuiInputLabel-root': {
            color: blackPalette[700], 
            '&.Mui-focused': {
              color: blackPalette[950],
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          '&.MuiChip-colorDefault': {
            backgroundColor: blackPalette[200],
            color: blackPalette[950], 
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
          backgroundColor: '#ffffff',
          color: blackPalette[950],
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: `1px solid ${blackPalette[200]}`,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: blackPalette[100], 
          },
          '&.Mui-selected': {
            backgroundColor: blackPalette[200], 
            color: blackPalette[950], 
            '&:hover': {
              backgroundColor: blackPalette[300],
            },
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
          '& .MuiAlert-message': {
            fontWeight: 500,
          },
          '& .MuiAlert-title': {
            fontWeight: 700,
          },
        },
        standardError: {
          backgroundColor: '#fee2e2',
          color: '#991b1b',
          '& .MuiAlert-icon': {
            color: '#dc2626',
          },
        },
        standardWarning: {
          backgroundColor: '#fef3c7',
          color: '#92400e',
          '& .MuiAlert-icon': {
            color: '#d97706',
          },
        },
        standardInfo: {
          backgroundColor: '#e0f2fe',
          color: '#075985',
          '& .MuiAlert-icon': {
            color: '#0284c7',
          },
        },
        standardSuccess: {
          backgroundColor: '#dcfce7',
          color: '#166534',
          '& .MuiAlert-icon': {
            color: '#16a34a',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: blackPalette[800],
          '&:hover': {
            backgroundColor: blackPalette[100],
          },
          '&.MuiIconButton-colorPrimary': {
            color: blackPalette[950],
            '&:hover': {
              backgroundColor: blackPalette[100],
            },
          },
          '&.MuiIconButton-colorError': {
            color: '#dc2626',
            '&:hover': {
              backgroundColor: '#fee2e2',
            },
          },
        },
      },
    },
  },
};


export const theme = createTheme(themeOptions);


export const darkTheme = createTheme({
  ...themeOptions,
  palette: {
    ...themeOptions.palette,
    mode: 'dark',
    background: {
      default: blackPalette[950], 
      paper: blackPalette[900], 
    },
    text: {
      primary: blackPalette[50], 
      secondary: blackPalette[300], 
      disabled: blackPalette[600], 
    },
    divider: blackPalette[800],
    action: {
      active: blackPalette[200],
      hover: blackPalette[800],
      selected: blackPalette[700],
      disabled: blackPalette[600],
      disabledBackground: blackPalette[800],
    },
  },
  components: {
    ...themeOptions.components,
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.5)',
          backgroundColor: blackPalette[900],
          color: blackPalette[50],
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: blackPalette[900],
          borderRight: `1px solid ${blackPalette[800]}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: blackPalette[900],
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.5)',
        },
      },
    },
  },
});

