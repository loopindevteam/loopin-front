export default {
  addEventListener: () => () => undefined,
  fetch: async () => ({
    isConnected: true,
    isInternetReachable: true,
  }),
};
