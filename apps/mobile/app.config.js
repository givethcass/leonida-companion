// app.json holds the config. The installable phone build (scripts/app-web.mjs) exports once more with a
// placeholder base path, which the page swaps at load time for the folder it is served from.
module.exports = ({ config }) =>
  process.env.LEONIDA_BASE ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.LEONIDA_BASE } } : config;
