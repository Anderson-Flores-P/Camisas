'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { animate, createScope, createTimeline, stagger } from 'animejs';
import StoreHeader from '../../StoreHeader';
import { getSupabase, isSupabaseConfigured } from '../../../lib/supabase';

const TALLAS = ['S', 'M', 'L', 'XL'];

function ProductArtwork({ product }) {
  return (
    <svg viewBox="0 0 440 440" className="campaign-shirt" role="img" aria-label={`Ilustración de ${product.nombre}`}>
      <path d="m148 62-54 25-44 71 54 24 19-32v184h194V150l19 32 54-24-44-71-54-25-31 25h-82z" fill={product.color_base || '#172d3b'} stroke="#172d3b" strokeWidth="4" strokeLinejoin="round" />
      <path d="m170 65 18 29 32 18 32-18 18-29m-50 47v195" fill="none" stroke="#c9f0fb" strokeWidth="3" opacity=".68" />
      <circle cx="220" cy="202" r="45" fill="#c9f0fb" />
      <path d="M194 202q26-31 52 0m-43 17q17 17 34 0" fill="none" stroke="#172d3b" strokeWidth="5" strokeLinecap="round" />
      <text x="220" y="300" textAnchor="middle" fill="#c9f0fb" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="3">{String(product.categoria || 'WAVE CLUB').toUpperCase().slice(0, 16)}</text>
      <text x="220" y="326" textAnchor="middle" fill="#c9f0fb" fontFamily="Arial, sans-serif" fontSize="8" letterSpacing="2">WAVE CLUB / DROP 01</text>
    </svg>
  );
}

export default function DetalleClient({ prod, initialVars = [] }) {
  const WHATSAPP_TIENDA = '50379588735';
  const [fotoIdx, setFotoIdx] = useState(0);
  const [talla, setTalla] = useState('M');
  const [colorElegido, setColorElegido] = useState('');
  const [nombre, setNombre] = useState('');
  const [wsp, setWsp] = useState('');
  const [msg, setMsg] = useState('');
  const animationRoot = useRef(null);
  const animationScope = useRef(null);

  useEffect(() => {
    const root = animationRoot.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    animationScope.current = createScope({ root }).add(() => {
      createTimeline({ defaults: { duration: 520, ease: 'outCubic' } })
        .add('.detail-back', { opacity: [0, 1], translateY: [8, 0] })
        .add('.detail-photo', { opacity: [0, 1], translateY: [18, 0] }, '-=370')
        .add('.detail-kicker', { opacity: [0, 1], translateY: [10, 0] }, '-=430')
        .add('.detail-info h1', { opacity: [0, 1], translateY: [16, 0] }, '-=430')
        .add('.detail-price, .detail-desc', { opacity: [0, 1], translateY: [10, 0] }, '-=390')
        .add('.detail-specs > div', { opacity: [0, 1], translateY: [12, 0], delay: stagger(65) }, '-=370')
        .add('.detail-size-label', { opacity: [0, 1], translateY: [10, 0] }, '-=300')
        .add('.detail-size', { opacity: [0, 1], scale: [.94, 1], delay: stagger(55) }, '-=310')
        .add('.size-picked', { opacity: [0, 1], translateY: [8, 0] }, '-=260')
        .add('.detail-form', { opacity: [0, 1], translateY: [14, 0] }, '-=280')
        .add('.stock-table', { opacity: [0, 1], translateY: [8, 0] }, '-=250');
    });

    return () => {
      animationScope.current?.revert();
      animationScope.current = null;
    };
  }, [prod?.id]);

  if (!prod) return <main className="detail-wrap"><p className="detail-kicker">Pieza no encontrada</p><h1>Volvamos a la colección.</h1><Link className="detail-back" href="/">← Ver camisas</Link></main>;
  const fotos = prod.fotos || [];
  const colores = [...new Set(initialVars.map((variant) => variant.color || 'Único'))];
  const color = colorElegido || colores[0] || 'Único';
  const variantesColor = initialVars.filter((variant) => (variant.color || 'Único') === color);
  const stockTalla = variantesColor.find((variant) => variant.talla === talla)?.stock ?? (initialVars.length ? 0 : null);

  async function pedir(event) {
    event.preventDefault();
    const payload = {
      nombre_cliente: nombre || 'sin nombre',
      whatsapp: wsp || '',
      items: [{ producto_id: prod.id, nombre: prod.nombre, talla, color, cantidad: 1 }],
      total: prod.precio,
      estado: 'anotado',
    };
    if (!isSupabaseConfigured) {
      setMsg(`Pedido anotado para ${prod.nombre}, talla ${talla}. Conecta Supabase para guardarlo.`);
      return;
    }
    const sb = getSupabase();
    const { error } = await sb.from('pedidos').insert(payload);
    setMsg(error ? `No se pudo guardar el pedido: ${error.message}` : 'Pedido recibido. Te escribiremos para confirmar.');
  }

  const whatsAppUrl = `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(`Hola, me interesa ${prod.nombre}, talla ${talla}, color ${color}.${nombre ? ` Soy ${nombre}.` : ''}${wsp ? ` Mi WhatsApp es ${wsp}.` : ''}`)}`;

  return (
    <>
      <StoreHeader />
      <main ref={animationRoot} className="detail-wrap">
        <Link className="detail-back" href="/#coleccion" prefetch><span aria-hidden="true">←</span> Volver a la colección</Link>
      <div className="detail-grid">
        <div className="detail-photo">
          <span className="detail-gallery-mark">WAVE CLUB · DROP 01</span>
          {fotos.length > 0 ? (
            <Image className="main" src={fotos[fotoIdx]} alt={`${prod.nombre}, foto ${fotoIdx + 1}`} width={900} height={900} priority fetchPriority="high" sizes="(max-width: 660px) 95vw, 58vw" />
          ) : <ProductArtwork product={prod} />}
          {fotos.length > 1 && <div className="thumbs" aria-label="Fotos del producto">{fotos.map((photo, index) => <button type="button" key={photo} className={index === fotoIdx ? 'active' : ''} onClick={() => setFotoIdx(index)} aria-label={`Ver foto ${index + 1}`}><Image src={photo} alt="" width={80} height={80} /></button>)}</div>}
        </div>

        <section className="detail-info" aria-labelledby="product-title">
          <p className="detail-kicker">{prod.categoria || 'Wave Club'} <span>·</span> Edición corta</p>
          <h1 id="product-title">{prod.nombre}</h1>
          <p className="detail-price">$ {Number(prod.precio).toFixed(2)}</p>
          <p className="detail-desc">{prod.descripcion || 'Una camisa de algodón con gráfico original, pensada para acompañar tu día y seguir viéndose bien con el uso.'}</p>
          <dl className="detail-specs">
            <div><dt>Material</dt><dd>{prod.tela || 'Algodón 220 g'}</dd></div>
            <div><dt>Corte</dt><dd>{prod.corte || 'Recto'}</dd></div>
            <div><dt>Impresión</dt><dd>{prod.estampado || 'Serigrafía'}</dd></div>
          </dl>
          {colores.length > 1 && <><p className="detail-size-label">Color de tela</p><div className="detail-sizes" role="group" aria-label="Color de tela">{colores.map((item) => <button type="button" key={item} className={color === item ? 'detail-size active' : 'detail-size'} aria-pressed={color === item} onClick={() => { setColorElegido(item); setMsg(''); }}>{item}</button>)}</div></>}
          <p className="detail-size-label">Selecciona tu talla <span>S — XL</span></p>
          <div className="detail-sizes" role="group" aria-label="Talla">
            {TALLAS.map((size) => {
              const stock = variantesColor.find((variant) => variant.talla === size)?.stock ?? (initialVars.length ? 0 : undefined);
              return <button type="button" key={size} className={talla === size ? 'detail-size active' : 'detail-size'} onClick={() => { setTalla(size); setMsg(''); }} aria-pressed={talla === size} title={stock === undefined ? size : `${size}: ${stock > 0 ? 'Disponible' : 'Agotado'}`}>{size}</button>;
            })}
          </div>
          <p className="size-picked" aria-live="polite">{stockTalla === null ? 'Disponibilidad bajo consulta' : stockTalla > 0 ? 'Disponible' : 'Agotado'}</p>
          <form onSubmit={pedir} className="detail-form">
            <label className="visually-hidden" htmlFor="detail-name">Tu nombre</label><input id="detail-name" className="input" placeholder="Tu nombre" autoComplete="name" value={nombre} onChange={(event) => setNombre(event.target.value)} />
            <label className="visually-hidden" htmlFor="detail-phone">Tu WhatsApp</label><input id="detail-phone" className="input" placeholder="Tu WhatsApp" autoComplete="tel" inputMode="tel" value={wsp} onChange={(event) => setWsp(event.target.value)} />
            <div className="detail-actions"><button className="submit-order" type="submit" disabled={stockTalla === 0}>Anotar pedido <span aria-hidden="true">↗</span></button>{stockTalla !== 0 && <a className="detail-whatsapp" target="_blank" rel="noreferrer" href={whatsAppUrl}>WhatsApp</a>}</div>
          </form>
          {msg && <p className="detail-message" role="status" aria-live="polite">{msg}</p>}
          {variantesColor.length > 0 && <table className="stock-table" aria-label="Disponibilidad por talla"><tbody>{variantesColor.map((variant) => <tr key={variant.id}><td>Talla {variant.talla}</td><td>{variant.stock > 0 ? 'Disponible' : 'Agotado'}</td></tr>)}</tbody></table>}
        </section>
      </div>
      </main>
    </>
  );
}
