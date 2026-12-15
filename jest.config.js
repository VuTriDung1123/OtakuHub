module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-safe-area-context|react-native-screens|react-native-gesture-handler|react-native-svg|lucide-react-native|@tanstack)/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/backend/'],
};
