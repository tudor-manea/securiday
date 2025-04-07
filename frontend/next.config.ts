import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  
  env: {
    NEXT_PUBLIC_DATABASE_URL: process.env.NEXT_PUBLIC_DATABASE_URL,
    NEXT_PUBLIC_COOKIE_PASSWORD: process.env.NEXT_PUBLIC_COOKIE_PASSWORD
  },
  
  
  experimental: {
    turbo: {
      
    }
  }
};

export default nextConfig;