const themes = ['material', 'glass', 'brutal', 'geist', 'fluent', 'carbon', 'polaris', 'linear'];

export default {
  transpilePackages: ['@shapeshift/core', ...themes.map((t) => `@shapeshift/theme-${t}`)],
};
