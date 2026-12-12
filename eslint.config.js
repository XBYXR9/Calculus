// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'course/*', 'desktop/*'],
  },
  {
    // PanResponder handlers read refs only inside gesture callbacks, never during render.
    files: ['src/components/Plotter.tsx', 'src/components/Slider.tsx', 'src/components/DrawPad.tsx', 'src/components/ProofBuilder.tsx'],
    rules: { 'react-hooks/refs': 'off' },
  },
]);
