import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Login yang kelamaan atau rusak dibalikin Supabase ke halaman depan. Diterusin ke halaman Masuk biar orangnya tahu.
  redirects: async () => [{ source: "/", has: [{ type: "query", key: "error" }], destination: "/masuk", permanent: false }],
};

export default nextConfig;
