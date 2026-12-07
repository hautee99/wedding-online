/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ảnh mẫu không bật CORS; đi qua cùng tên miền để WebGL dùng được. Khoá cứng vào một thư mục.
  async rewrites() {
    return [
      {
        source: '/photo-library/:file([\\w-]+\\.webp)',
        destination: 'https://assets.chungdoi.com/photo-library/design/:file',
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {
    agentUpgrade: 'security',
  },
};

export default nextConfig;
