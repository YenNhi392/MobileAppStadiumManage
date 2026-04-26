module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-reanimated/plugin', // Dòng này phải luôn nằm cuối cùng của mảng plugins
  ],
};
