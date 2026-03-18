import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: true,
  register: true,
  skipWaiting: true,
  workboxOptions: {
    disableDevLogs: true,
  },
});

const nextConfig = {
  output: 'standalone',

  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig; 
// export default withPWA(nextConfig);
