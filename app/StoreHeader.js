'use client';

import { useState } from 'react';

export default function StoreHeader({ count = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: '/#coleccion', label: 'Colección' },
    { href: '/#nosotros', label: 'El estudio' },
    { href: '/#pedido', label: 'Cómo pedir' },
  ];

  return (
    <>
      <div className="store-announcement"><span>DROP 01</span><span>Gráficos originales · algodón de alto gramaje</span><a href="/#pedido">Pide la tuya <span aria-hidden="true">↗</span></a></div>
      <header className="store-header">
        <a className="store-logo" href="/" aria-label="Wave Club, inicio">wave club<span>estudio independiente</span></a>
        <nav className="store-nav" aria-label="Navegación principal">{links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>
        <div className="header-actions">
          <a className="bag-link" href="/#pedido" aria-label={`${count} camisas anotadas`}>Anotados <span>{String(count).padStart(2, '0')}</span></a>
          <button className="mobile-nav-toggle" aria-expanded={menuOpen} aria-controls="store-mobile-nav" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? 'Cerrar' : 'Menú'}</button>
        </div>
        {menuOpen && <nav id="store-mobile-nav" className="mobile-nav" aria-label="Navegación móvil">{links.map((link) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>)}</nav>}
      </header>
    </>
  );
}
