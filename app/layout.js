import './globals.css';

export const metadata = {
  title: 'WAVE CLUB Studio — Camisas con gráficos originales',
  description: 'Camisas de algodón con gráficos originales, hechas en series pequeñas. Descubre el Drop 01 de WAVE CLUB Studio.',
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
        <script dangerouslySetInnerHTML={{ __html: "if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion-ready');" }} />
        {supabaseHost && <link rel="preconnect" href={supabaseHost} crossOrigin="" />}
      </head>
      <body>
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
