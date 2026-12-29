'use client';

import { useState } from 'react';
import { useCart } from './CartProvider';
import { sePuedeSolicitar } from '../lib/tallas';

export default function QuickAdd({ variants }) {
  const cart = useCart();
  const available = variants.filter(sePuedeSolicitar);
  const colors = [...new Set(available.map((v) => v.color || 'Único'))];
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [message, setMessage] = useState('');
  const chosenColor = colors.includes(color) ? color : colors[0] || '';
  const options = available.filter((v) => (v.color || 'Único') === chosenColor);
  const chosen = options.find((v) => v.talla === size) || options[0];
  if (!available.length) return null;
  return <details className="quick-add">
    <summary>Añadir a la bolsa</summary>
    <div className="tienda-options">
      <label>Color<select value={chosenColor} onChange={(e) => { setColor(e.target.value); setSize(''); setMessage(''); }}>{colors.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Talla<select value={chosen?.talla || ''} onChange={(e) => { setSize(e.target.value); setMessage(''); }}>{options.map((v) => <option key={v.id} value={v.talla}>{v.talla}</option>)}</select></label>
    </div>
    <button type="button" className="tienda-add" onClick={() => setMessage(cart.add(chosen.id) ? 'Añadida a la bolsa' : 'Disponibilidad máxima alcanzada')}>Añadir +</button>
    {message && <small role="status">{message}</small>}
  </details>;
}
