const themes = ['material', 'glass', 'brutal', 'geist', 'fluent', 'carbon', 'polaris', 'linear'];

// CATALOG_EXPORT=1: a static site in out/ (GitHub Pages). CATALOG_BASE_PATH sets the
// sub-path it is served from, for example /shiftshape for jubby2000.github.io/shiftshape.
const exportSite = process.env.CATALOG_EXPORT === '1';
const basePath = process.env.CATALOG_BASE_PATH || '';

export default {
  transpilePackages: ['@shiftshape/core', ...themes.map((t) => `@shiftshape/theme-${t}`)],
  ...(exportSite ? { output: 'export', basePath, images: { unoptimized: true } } : {}),
  // The catalog reads the packages' TypeScript source (the "shiftshape-source" export
  // condition), so edits show up without building dist/. Published apps get dist/.
  webpack(config) {
    config.resolve.conditionNames = ['shiftshape-source', ...(config.resolve.conditionNames ?? ['import', 'module', 'browser', 'default'])];
    return config;
  },
};
