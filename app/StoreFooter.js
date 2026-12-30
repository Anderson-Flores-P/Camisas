import BrandLogo from './BrandLogo';

export default function StoreFooter() {
  return (
    <footer className="store-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="/" className="footer-logo" aria-label="Wave Club, inicio"><BrandLogo /></a>
            <p>Camisas con gráficos originales, hechas en series pequeñas para llevarlas una y otra vez.</p>
          </div>
          <nav aria-label="Explorar la tienda" className="footer-links">
            <h2>Explorar</h2>
            <a href="/tienda">Todas las camisas</a>
            <a href="/#nosotros">El estudio</a>
          </nav>
          <nav aria-label="Ayuda con pedidos" className="footer-links">
            <h2>Pedidos</h2>
            <a href="/#como-pedir">Cómo pedir y tallas</a>
            <a href="/#pedido">Solicitar un pedido</a>
          </nav>
          <div className="footer-contact">
            <h2>Hablemos</h2>
            <p>Consulta diseños y disponibilidad.</p>
            <a href="https://wa.me/50379588735" target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} WAVE CLUB Studio</span>
          <a href="#top" className="footer-top">Volver arriba <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
