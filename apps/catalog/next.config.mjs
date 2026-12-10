const themes = ['material', 'glass', 'brutal', 'geist', 'fluent', 'carbon', 'polaris', 'linear'];

export default {
  transpilePackages: ['@shiftshape/core', ...themes.map((t) => `@shiftshape/theme-${t}`)],
  // The catalog reads the packages' TypeScript source (the "shiftshape-source" export
  // condition), so edits show up without building dist/. Published apps get dist/.
  webpack(config) {
    config.resolve.conditionNames = ['shiftshape-source', ...(config.resolve.conditionNames ?? ['import', 'module', 'browser', 'default'])];
    return config;
  },
};
