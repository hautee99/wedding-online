import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Thiệp Cưới Online - Luxury Wedding Invitation',
    short_name: 'Thiệp Cưới',
    description: 'Thiệp cưới online tương tác cao cấp, mở phong bì 3D, album ảnh kỷ niệm và xác nhận tham dự RSVP.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f0e8',
    theme_color: '#6b1e2b',
    icons: [
      {
        src: '/assets/images/wedding-rings.jpg',
        sizes: '192x192',
        type: 'image/jpeg',
      },
      {
        src: '/assets/images/wedding-rings.jpg',
        sizes: '512x512',
        type: 'image/jpeg',
      },
    ],
  };
}
