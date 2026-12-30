'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import './tienda/tienda.css';

const CartContext = createContext(null);
const STORAGE_KEY = 'wave-club-tienda-carrito-v1';
const money = (n) => '$' + Number(n || 0).toFixed(2);
export const useCart = () => useContext(CartContext);

export default function CartProvider({ products, variants, demo = false, children }) {
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [customer, setCustomer] = useState('');
  const [notice, setNotice] = useState('');
  const dialog = useRef(null);
  const closeTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function closeBag() {
    if (closeTimer.current) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
      closeTimer.current = null;
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  }
  const productMap = useMemo(() => new Map(products.map((p) => [String(p.id), p])), [products]);
  const variantMap = useMemo(() => new Map(variants.map((v) => [String(v.id), v])), [variants]);
  const items = cart.flatMap((line) => {
    const variant = variantMap.get(line.id);
    const product = variant && productMap.get(String(variant.producto_id));
    const qty = Math.min(line.qty, variant ? (variant.stock == null ? 99 : Number(variant.stock)) : 0);
    return product && qty > 0 ? [{ variant, product, qty }] : [];
  });
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + Number(item.product.precio) * item.qty, 0);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setCart(saved.filter((x) => x && typeof x.id === 'string' && Number.isInteger(x.qty) && x.qty > 0));
    } catch { /* La bolsa puede funcionar sin almacenamiento local. */ }
    setReady(true);
    const show = () => setOpen(true);
    const url = new URL(window.location.href);
    if (url.searchParams.get('bolsa') === '1') {
      setOpen(true);
      url.searchParams.delete('bolsa');
      window.history.replaceState(null, '', url);
    }
    window.addEventListener('wave-club-open-bag', show);
    return () => window.removeEventListener('wave-club-open-bag', show);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch { /* Almacenamiento no disponible. */ }
  }, [cart, ready]);
  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  function changeQty(id, delta) {
    const key = String(id);
    const option = variantMap.get(key);
    const max = option ? (option.stock == null ? 99 : Number(option.stock)) : 0;
    if (max <= 0) return false;
    const current = Math.min(cart.find((line) => line.id === key)?.qty || 0, max);
    if (current + delta > max) { setNotice('Alcanzaste el límite de cantidad para esta solicitud.'); return false; }
    setNotice('');
    setCart((lines) => {
      const existing = lines.find((line) => line.id === key);
      if (!existing) return delta > 0 ? [...lines, { id: key, qty: Math.min(delta, max) }] : lines;
      return lines.map((line) => line.id === key ? { ...line, qty: Math.min(max, line.qty) + delta } : line).filter((line) => line.qty > 0);
    });
    return true;
  }
  function removeItem(id) {
    setCart((lines) => lines.filter((line) => line.id !== String(id)));
    setNotice('');
  }
  const message = ['Hola, quiero pedir estas camisas:', ...items.map(({ product, variant, qty }) =>
    qty + ' × ' + product.nombre + ' · Talla ' + variant.talla + (variant.color ? ' · ' + variant.color : '') + ' · ' + money(Number(product.precio) * qty)),
    'Total: ' + money(total), ...(customer.trim() ? ['Nombre: ' + customer.trim()] : [])].join('\n');
  const whatsapp = 'https://wa.me/50379588735?text=' + encodeURIComponent(message);
  return <CartContext.Provider value={{ add: (id) => changeQty(id, 1), openBag: () => { setNotice(''); setOpen(true); }, count }}>
    {children}
    <dialog className={`tienda-dialog${closing ? ' is-closing' : ''}`} aria-label="Tu bolsa" ref={dialog} onClose={() => setOpen(false)} onCancel={(e) => { e.preventDefault(); closeBag(); }} onClick={(e) => { if (e.target === e.currentTarget) closeBag(); }}>
      <div className="tienda-dialog-content">
        <div className="tienda-cart-head">
          <div><p className="bag-eyebrow">WAVE CLUB / STUDIO</p><h2>Tu bolsa <span>{count}</span></h2></div>
          <button type="button" onClick={closeBag} aria-label="Cerrar bolsa">×</button>
        </div>
        <div className="bag-caption"><span aria-hidden="true" /> Tu selección de camisas</div>
        <div className="tienda-cart-items">{items.length ? items.map(({ product, variant, qty }) => <div className="tienda-cart-item" key={variant.id}>
          <div className="bag-thumbnail">{product.fotos?.[0] ? <img src={product.fotos[0]} alt="" /> : <img className="bag-brand-image" src="/wave-club-bag.png" alt="" />}</div>
          <div className="bag-item-info"><strong>{product.nombre}</strong><small>Talla {variant.talla}{variant.color ? ` · ${variant.color}` : ''}</small>
            <div className="bag-item-controls"><div className="bag-stepper"><button type="button" onClick={() => changeQty(variant.id, -1)} aria-label={'Restar ' + product.nombre}>−</button><span>{qty}</span><button type="button" onClick={() => changeQty(variant.id, 1)} aria-label={'Sumar ' + product.nombre}>+</button></div><b>{money(Number(product.precio) * qty)}</b></div>
            <button className="bag-remove" type="button" onClick={() => removeItem(variant.id)}>Quitar</button>
          </div>
        </div>) : <div className="bag-empty"><img className="bag-empty-logo" src="/wave-club-bag.png" alt="Wave Club Urban Wear" /><strong>Tu bolsa está vacía</strong><p>Agrega una camisa de la colección para verla aquí.</p><button type="button" onClick={closeBag}>Seguir explorando</button></div>}</div>
        <form className="tienda-cart-bottom" onSubmit={(event) => { event.preventDefault(); if (customer.trim() && items.length && !demo) window.open(whatsapp, '_blank', 'noopener,noreferrer'); }}><div className="bag-summary"><span>{count} {count === 1 ? 'camisa' : 'camisas'}</span><strong>Total <span>{money(total)}</span></strong></div>
          <label><span>Tu nombre <span className="required-mark" aria-hidden="true">*</span></span><input required pattern={'.*\\S.*'} title="Escribe tu nombre" placeholder="¿Cómo te llamas?" value={customer} onChange={(e) => setCustomer(e.target.value)} autoComplete="name" /></label>
          {notice && <p role="status">{notice}</p>}
          {demo ? <p>La bolsa es de muestra. Conecta Supabase para recibir pedidos reales.</p> : items.length ? <button type="submit" className="tienda-checkout" disabled={!customer.trim()}>Pedir por WhatsApp ↗</button> : <button type="button" className="tienda-checkout" disabled>Agregar camisas primero</button>}
        </form>
      </div>
    </dialog>
  </CartContext.Provider>;
}
