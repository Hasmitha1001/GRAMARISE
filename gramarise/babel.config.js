module.exports = function(api) {
  api.cache(true);

  return {
    presets: [
      [
        'babel-preset-expo',
        {
          jsxImportSource: 'nativewind',
          // 'hermes-stable' applies all transforms Hermes needs, including
          // converting dynamic import() calls to require() so @supabase's
          // OpenTelemetry dynamic imports don't crash the Hermes compiler.
          unstable_transformProfile: 'hermes-stable',
        },
      ],
    ],
    plugins: [
      require('react-native-css-interop/dist/babel-plugin').default,
    ],
  };
};