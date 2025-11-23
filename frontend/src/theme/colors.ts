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

export type BlackPaletteKey = keyof typeof blackPalette;

export const getBlackColor = (shade: BlackPaletteKey): string => {
  return blackPalette[shade];
};

export const semanticColors = {
  background: {
    default: blackPalette[50],
    paper: '#ffffff',
    dark: blackPalette[950],
  },
  text: {
    primary: blackPalette[950],
    secondary: blackPalette[600],
    disabled: blackPalette[400],
    light: blackPalette[50],
  },
  border: {
    light: blackPalette[200],
    medium: blackPalette[400],
    dark: blackPalette[700],
  },
  interactive: {
    hover: blackPalette[100],
    active: blackPalette[200],
    selected: blackPalette[200],
    disabled: blackPalette[300],
  },
} as const;
