import { createTheme, type MantineColorsTuple } from '@mantine/core';

const brand: MantineColorsTuple = [
  '#eef4ff',
  '#dbe6ff',
  '#b3c8ff',
  '#86a7ff',
  '#618bff',
  '#487aff',
  '#3870ff',
  '#285ee6',
  '#1f53cf',
  '#0b46b8',
];

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 6, dark: 5 },
  defaultRadius: 'md',
  fontFamily:
    'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  headings: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontWeight: '600',
  },
  colors: {
    brand,
  },
  components: {
    Card: {
      defaultProps: {
        radius: 'lg',
        withBorder: true,
        shadow: 'xs',
      },
    },
    Button: {
      defaultProps: {
        radius: 'md',
      },
    },
    Modal: {
      defaultProps: {
        radius: 'lg',
        overlayProps: { backgroundOpacity: 0.55, blur: 3 },
      },
    },
    Paper: {
      defaultProps: {
        radius: 'lg',
      },
    },
  },
});
