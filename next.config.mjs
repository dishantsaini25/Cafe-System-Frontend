/** @type {import('next').NextConfig} */

const isDev  = process.env.NODE_ENV === "development";
const isProd = !isDev;

// API origins allowed in connect-src
const connectSrcOrigins = [
  "'self'",
  // Production backend (Render)
  "https://cafe-system-backend-9hw2.onrender.com",
  // Cloudinary direct uploads / signed URLs
  "https://res.cloudinary.com",
  "https://api.cloudinary.com",
  // WebSocket for Socket.io (both HTTP and WS protocols)
  "wss://cafe-system-backend-9hw2.onrender.com",
  // Dev: allow localhost backend on any common port
  ...(isDev
    ? [
        "http://localhost:5000",
        "http://localhost:3000",
        "http://localhost:3001",
        "ws://localhost:5000",
        "ws://localhost:3000",
      ]
    : []),
].join(" ");

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
    unoptimized: false,
    dangerouslyAllowSVG: false,
  },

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
              // Images: Cloudinary + Unsplash + Pexels + data/blob URIs
              "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://images.pexels.com",
              // Fetch/XHR/WebSocket: backend + Cloudinary + localhost in dev
              `connect-src ${connectSrcOrigins}`,
              // Videos / audio from local public folder
              "media-src 'self' blob: data:",
              "frame-src 'none'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
