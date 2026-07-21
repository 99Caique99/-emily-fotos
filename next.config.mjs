/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Não configuramos images.remotePatterns de propósito: todo <Image> que
  // aponta para uma signed URL do Supabase Storage usa a prop `unoptimized`
  // (o domínio muda por projeto Supabase e a URL já expira sozinha), então
  // o otimizador de imagem do Next nunca é acionado para essas fotos.
};

export default nextConfig;
