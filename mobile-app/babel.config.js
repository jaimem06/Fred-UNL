module.exports = function (api) {
  api.cache(true);
  // babel-preset-expo ya incluye el plugin de react-native-worklets/reanimated
  return {
    presets: ['babel-preset-expo'],
  };
};
