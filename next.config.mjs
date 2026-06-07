/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      // Cloudinary — where menu item images are stored
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
    // Allow unoptimized <img> tags with external src (Cloudinary URLs in admin table)
    unoptimized: false,
    dangerouslyAllowSVG: false,
  },

  // Allow <img> tags (not Next/Image) to load from Cloudinary
  // without CSP issues in the admin panel
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              // Allow images from Cloudinary + Unsplash + data URIs
              "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://images.pexels.com",
              "connect-src 'self' https://cafe-system-backend-9hw2.onrender.com https://res.cloudinary.com",
              "media-src 'self' blob:",
              "frame-src 'none'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
