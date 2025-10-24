/** @type {import('next').NextConfig} */
const nextConfig = {
    // Turbopack kökünü proje klasörüne sabitle (Next'in "workspace root" uyarısını susturur)
    turbopack: {
      root: __dirname,
    },
  
    // Next Image: uzaktan görselleri optimize edebilmek için izinli domain(ler)
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'firebasestorage.googleapis.com',
          // pathname'i istersen özelleştirebilirsin:
          // pathname: '/v0/b/**',
        },
        // Başka domainlerden de görsel çekeceksen buraya ekle:
        // { protocol: 'https', hostname: 'images.unsplash.com' },
        // { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      ],
    },
  };
  
  module.exports = nextConfig;
  