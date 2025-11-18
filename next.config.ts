// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     remotePatterns: [
//       {
//         protocol: "http", // Use 'https' if your site uses SSL
//         hostname: "yeezy.local",
//         port: "", // Leave empty if using standard ports (80 for HTTP)
//         pathname: "/wp-content/uploads/**", // The double asterisk (**) matches any sub-path
//       },
//     ],
//   },
// };

// module.exports = nextConfig;

// next.config.ts

// next.config.ts

//* have to apply this for NExt image
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "yeezy.local",
      },
    ],
    formats: ["image/avif", "image/webp"],
    unoptimized: process.env.NODE_ENV === "development", // ← Add this
  },
};

export default nextConfig;
