'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { sePuedeSolicitar } from '../../lib/tallas';
import './tienda.css';

const sizes = ['S', 'M', 'L', 'XL'];
const money = (value) => '$' + Number(value || 0).toFixed(2);
const colorName = (variant) => variant.color || 'Único';

function ShirtPlaceholder({ color }) {
  return <svg viewBox="0 0 300 300" className="tienda-placeholder" role="img" aria-label="Ilustración de camisa">
    <path d="M105 43 57 61 24 116 65 138 85 105 85 258 215 258 215 105 235 138 276 116 243 61 195 43 174 61 126 61Z" fill={color || '#87a3c5'} stroke="#294458" strokeWidth="3" strokeLinejoin="round" />
    <path d="M105 43 126 77 150 87 174 77 195 43 M150 87v155" fill="none" stroke="#294458" strokeWidth="2" opacity=".55" />
  </svg>;
}

export function ProductTile({ product, variants, onAdd }) {
  const colors = [...new Set(variants.map(colorName))];
  const first = variants.find(sePuedeSolicitar);
  const [color, setColor] = useState(first ? colorName(first) : colors[0] || '');
  const [size, setSize] = useState(first?.talla || '');
  const colorVariants = variants.filter((v) => colorName(v) === color);
  const selected = colorVariants.find((v) => v.talla === size);
  const available = sePuedeSolicitar(selected);
  const detailUrl = '/producto/' + product.id + '?' + new URLSearchParams({ origen: 'tienda', ...(color ? { color } : {}), ...(size ? { talla: size } : {}) }).toString();
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function changeColor(value) {
    setColor(value);
    const next = variants.find((v) => colorName(v) === value && sePuedeSolicitar(v));
    setSize(next?.talla || '');
    setAdded(false);
  }

  function add() {
    if (!available) return;
    if (!onAdd(selected.id)) { setMessage('Disponibilidad máxima alcanzada.'); return; }
    setMessage('');
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
  }

  return <article className="tienda-card">
    <Link className="tienda-card-image" href={detailUrl} aria-label={'Ver detalles de ' + product.nombre}>
      {product.fotos?.[0] ? <img src={product.fotos[0]} alt={product.nombre} loading="lazy" /> : <ShirtPlaceholder color={product.color_base} />}
      <span className="tienda-category">{product.categoria || 'Colección'}</span>
    </Link>
    <div className="tienda-card-body">
      <div className="tienda-card-title"><h3><Link href={detailUrl}>{product.nombre}</Link></h3><strong>{money(product.precio)}</strong></div>
          <p>{[product.tela, product.corte].filter(Boolean).join(' · ') || 'Camisa de algodón'}</p>
      {product.descripcion && <p className="tienda-description">{product.descripcion}</p>}
      {product.estampado && <p>Estampado · {product.estampado}</p>}
      <Link className="tienda-detail-link" href={detailUrl}>Ver información completa ↗</Link>
      <div className="tienda-options">
        <label>Color<select value={color} onChange={(e) => changeColor(e.target.value)} disabled={!colors.length}>
          {!colors.length && <option value="">Sin variantes</option>}
          {colors.map((c) => <option key={c} value={c}>{c}</option>)}
        </select></label>
        <label>Talla<select value={size} onChange={(e) => { setSize(e.target.value); setAdded(false); }} disabled={!colorVariants.length}>
          {!size && <option value="">Elige talla</option>}
          {[...colorVariants].sort((a, b) => sizes.indexOf(a.talla) - sizes.indexOf(b.talla)).map((v) => <option key={v.id} value={v.talla} disabled={!sePuedeSolicitar(v)}>{v.talla}{!sePuedeSolicitar(v) ? ' · Agotado' : ''}</option>)}
        </select></label>
      </div>
      <button className="tienda-add" type="button" disabled={!available} onClick={add}>{added ? 'Añadida a la bolsa ✓' : available ? 'Añadir a la bolsa +' : 'No disponible'}</button>
      {message && <small role="status">{message}</small>}
    </div>
  </article>;
}

