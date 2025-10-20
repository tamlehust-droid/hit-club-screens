/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: [
      "@headlessui/react",
      "@heroicons/react/20/solid"
    ]
  }
};

export default nextConfig;
