import '@testing-library/jest-dom';

// jsdom does not implement ResizeObserver, but Recharts' <ResponsiveContainer>
// requires it to measure its container on mount. This minimal stub satisfies
// the API surface Recharts actually calls (observe/unobserve/disconnect) without
// attempting real size measurement, which is unnecessary in a headless test run.
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
