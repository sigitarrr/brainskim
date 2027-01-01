import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Web lain nggak bisa masang BrainSkim di dalam halamannya, dan browser nggak nebak-nebak jenis file
  headers: async () => [{ source: "/:path*", headers: [
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  ] }],
  // Login yang kelamaan atau rusak dibalikin Supabase ke halaman depan. Diterusin ke halaman Masuk biar orangnya tahu.
  redirects: async () => [{ source: "/", has: [{ type: "query", key: "error" }], destination: "/masuk", permanent: false }],
};

export default nextConfig;
