const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Force Metro to transpile packages that ship dynamic import() or other
// Hermes-incompatible syntax (e.g. @supabase uses dynamic imports for
// OpenTelemetry which Hermes cannot parse).
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: true, //  Enabled to handle Supabase/OpenTelemetry dynamic imports
      inlineRequires: true,
    },
  }),
};

// By default Metro skips node_modules. We whitelist packages that contain
// modern JS syntax so Babel can transform them before Hermes compiles.
config.resolver = {
  ...config.resolver,
};

const defaultTransformIgnorePatterns =
  'node_modules/(?!(' +
  '@supabase|' +
  '@react-native|' +
  'react-native|' +
  'expo|' +
  '@expo|' +
  'nativewind|' +
  'react-native-css-interop|' +
  'react-native-reanimated|' +
  'react-native-worklets|' +
  'react-native-screens|' +
  'react-native-safe-area-context|' +
  'react-native-svg|' +
  'lucide-react-native|' +
  '@react-navigation' +
  '))';

config.transformer.transformIgnorePatterns = [defaultTransformIgnorePatterns];

module.exports = withNativeWind(config, { input: "./global.css" });