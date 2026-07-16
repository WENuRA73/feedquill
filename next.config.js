/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Cloudinary image delivery URLs
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      // Used by the AI News fallback mock data
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
}

module.exports = nextConfig
