const themes = ['material', 'glass', 'brutal', 'geist', 'fluent', 'carbon', 'polaris', 'linear'];

export default {
  transpilePackages: ['@shapeshift/core', ...themes.map((t) => `@shapeshift/theme-${t}`)],
  // The catalog reads the packages' TypeScript source (the "shapeshift-source" export
  // condition), so edits show up without building dist/. Published apps get dist/.
  webpack(config) {
    config.resolve.conditionNames = ['shapeshift-source', ...(config.resolve.conditionNames ?? ['import', 'module', 'browser', 'default'])];
    return config;
  },
};
