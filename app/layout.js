import './globals.css';

export const metadata = {
  title: 'WAVE CLUB Studio — Camisas con gráficos originales',
  description: 'Camisas de algodón con gráficos originales, hechas en series pequeñas. Descubre la colección de WAVE CLUB Studio.',
  icons: {
    icon: '/icon.svg',
  },
};

export default function RootLayout({ children }) {
  const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? (() => { try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin; } catch { return null; } })()
    : null;
  return (
    <html lang="es">
      <head>
        {supabaseHost && <link rel="preconnect" href={supabaseHost} crossOrigin="" />}
      </head>
      <body id="top">
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
