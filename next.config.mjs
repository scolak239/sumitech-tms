/** @type {import("next").NextConfig} */
const nextConfig = {
  // Keep the repository's existing agent instructions under project ownership.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
