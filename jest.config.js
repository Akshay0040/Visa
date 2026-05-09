module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-native-community|@react-navigation|react-native-linear-gradient|react-native-skeleton-placeholder|@react-native-masked-view/masked-view|@react-native-async-storage|@react-native-firebase|react-native-blob-util|react-native-webengage|react-native-circular-progress|react-native-html-to-pdf|react-native-image-picker|react-native-safe-area-context|react-native-calendars|react-native-permissions|react-native-localize|react-native-restart|react-native-document-scanner-plugin|@react-native-ml-kit|@react-native-documents|react-native-vector-icons|@react-native-vector-icons|react-native-paper|react-native-svg)/)',
  ],
  collectCoverage: true,
  coverageReporters: ['text', 'lcov'],
  coverageDirectory: 'coverage',
  testPathIgnorePatterns: ['/node_modules/', '/.claude/'],
  coveragePathIgnorePatterns: ['/node_modules/', '/.claude/']
};
