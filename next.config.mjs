/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ảnh mẫu không bật CORS; đi qua cùng tên miền để WebGL dùng được. Khoá cứng vào một thư mục.
  // Đường dẫn cũ tiếng Việt chuyển vĩnh viễn sang tên tiếng Anh, giữ nguyên tham số đi kèm
  async redirects() {
    return [
      { source: '/tao-thiep', destination: '/create', permanent: true },
      { source: '/thiep-cua-toi', destination: '/my-weddings', permanent: true },
      { source: '/thiep-cua-toi/:slug', destination: '/my-weddings/:slug', permanent: true },
      { source: '/admin/sua/:slug', destination: '/admin/edit/:slug', permanent: true },
    ];
  },
  async rewrites() {
    return [
      // Google và trình duyệt cũ tự tìm /favicon.ico; không có thì route [slug] trả về trang HTML. Trả logo PNG ở đây.
      { source: '/favicon.ico', destination: '/icons/icon-192.png' },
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
