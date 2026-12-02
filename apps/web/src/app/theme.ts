import { alpha, type CSSVariablesResolver } from '@mantine/core'

export const cssVariablesResolver: CSSVariablesResolver = ({ colors }) => ({
  variables: {},
  light: {},
  dark: Object.fromEntries(
    Object.entries(colors)
      .filter(([name]) => name !== 'dark')
      .flatMap(([name, shades]) => [
        [`--mantine-color-${name}-light`, alpha(shades[6], 0.2)],
        [`--mantine-color-${name}-light-hover`, alpha(shades[6], 0.28)],
        [`--mantine-color-${name}-light-color`, shades[3]],
      ]),
  ),
})
