/**
 * Black Color Palette Constants
 * 
 * Centralized color definitions based on the black/gray scale.
 * These colors are used throughout the application and align with the MUI theme.
 * 
 * Usage:
 * - Import in components: import { blackPalette } from '@/theme/colors'
 * - Use in styled components or inline styles
 * - All colors are available as CSS variables in globals.css
 */

export const blackPalette = {
  50: '#f6f6f6',
  100: '#e7e7e7',
  200: '#d1d1d1',
  300: '#b0b0b0',
  400: '#888888',
  500: '#6d6d6d',
  600: '#5d5d5d',
  700: '#4f4f4f',
  800: '#454545',
  900: '#3d3d3d',
  950: '#000000',
} as const;

/**
 * Type for black palette keys
 */
export type BlackPaletteKey = keyof typeof blackPalette;

/**
 * Helper function to get a color from the palette
 * @param shade - The shade key (50-950)
 * @returns The hex color value
 */
export const getBlackColor = (shade: BlackPaletteKey): string => {
  return blackPalette[shade];
};

/**
 * Semantic color mappings using the black palette
 * These provide meaningful names for common use cases
 */
export const semanticColors = {
  // Backgrounds
  background: {
    default: blackPalette[50],
    paper: '#ffffff',
    dark: blackPalette[950],
  },
  // Text colors
  text: {
    primary: blackPalette[950],
    secondary: blackPalette[600],
    disabled: blackPalette[400],
    light: blackPalette[50],
  },
  // Borders and dividers
  border: {
    light: blackPalette[200],
    medium: blackPalette[400],
    dark: blackPalette[700],
  },
  // Interactive states
  interactive: {
    hover: blackPalette[100],
    active: blackPalette[200],
    selected: blackPalette[200],
    disabled: blackPalette[300],
  },
} as const;

