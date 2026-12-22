import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  async headers() {
    const noIndexHeaders = [
      {
        key: "X-Robots-Tag",
        value: "noindex, nofollow, noarchive",
      },
    ];

    return [
      {
        source: "/wave",
        headers: noIndexHeaders,
      },
      {
        source: "/resume",
        headers: noIndexHeaders,
      },
      {
        source: "/Zayne_Dockery_Resume.pdf",
        headers: noIndexHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/work",
        destination: "/works",
        permanent: true,
      },
      {
        source: "/archive",
        destination: "/works",
        permanent: true,
      },
      ...["archive", "works"].map((prefix) => ({
        source: `/${prefix}/portfolio-v2/:page(1118|szg)`,
        destination: "/works/:page",
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
