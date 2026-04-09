module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['coverage/**'],
  overrides: [
    {
      files: ['__tests__/**/*.{js,jsx,ts,tsx}'],
      rules: {
        '@typescript-eslint/no-shadow': 'off',
      },
    },
  ],
};
