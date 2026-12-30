'use client';

import { useState } from 'react';
import BrandLogo from './BrandLogo';

export default function StoreHeader({ onOpenBag }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: '/#coleccion', label: 'Colección' },
    { href: '/#buscar', label: 'Buscar' },
    { href: '/#nosotros', label: 'El estudio' },
    { href: '/#como-pedir', label: 'Cómo pedir' },
  ];

  return (
    <>
      <div className="store-announcement"><span>WAVE CLUB</span><span>Gráficos originales · algodón de alto gramaje</span><a href="/#pedido">Pide la tuya <span aria-hidden="true">↗</span></a></div>
      <header className="store-header">
        <a className="store-logo" href="/" aria-label="Wave Club, inicio"><BrandLogo /></a>
        <nav className="store-nav" aria-label="Navegación principal">{links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>
        <div className="header-actions">
          {onOpenBag
            ? <button type="button" className="bag-link" onClick={onOpenBag}>Bolsa <span aria-hidden="true">↗</span></button>
            : <a className="bag-link" href="/?bolsa=1#coleccion">Bolsa <span aria-hidden="true">↗</span></a>}
          <button className="mobile-nav-toggle" aria-expanded={menuOpen} aria-controls="store-mobile-nav" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? 'Cerrar' : 'Menú'}</button>
        </div>
        {menuOpen && <nav id="store-mobile-nav" className="mobile-nav" aria-label="Navegación móvil">{links.map((link) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>)}</nav>}
      </header>
    </>
  );
}
