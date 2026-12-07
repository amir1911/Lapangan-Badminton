import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@prisma/client', 'bcryptjs', 'pdfkit', 'exceljs'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
