// 全域 mock：AsyncStorage 用官方 jest mock；expo-sensors 的 Pedometer 用可控制的假物件
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-sensors', () => ({
  Pedometer: require('./fakePedometer').fakePedometer,
}));
