'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { animate, createScope, createTimeline, stagger } from 'animejs';
import StoreHeader from '../../StoreHeader';
import StoreFooter from '../../StoreFooter';
import BrandLogo from '../../BrandLogo';
import BackLink from '../../BackLink';
import SizeGuide from '../../SizeGuide';
import { COLORES_TELA } from '../../../lib/tallas';

const TALLAS = ['S', 'M', 'L', 'XL'];

function ProductArtwork({ product, color }) {
  return (
    <svg viewBox="0 0 440 440" className="campaign-shirt" role="img" aria-label={`Ilustración de ${product.nombre}`}>
      <path d="m148 62-54 25-44 71 54 24 19-32v184h194V150l19 32 54-24-44-71-54-25-31 25h-82z" fill={COLORES_TELA.find((item) => item.nombre === color)?.hex || product.color_base || '#172d3b'} stroke="#172d3b" strokeWidth="4" strokeLinejoin="round" />
      <path d="m170 65 18 29 32 18 32-18 18-29m-50 47v195" fill="none" stroke="#c9f0fb" strokeWidth="3" opacity=".68" />
      <circle cx="220" cy="202" r="45" fill="#c9f0fb" />
      <path d="M194 202q26-31 52 0m-43 17q17 17 34 0" fill="none" stroke="#172d3b" strokeWidth="5" strokeLinecap="round" />
      <text x="220" y="300" textAnchor="middle" fill="#c9f0fb" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="3">{String(product.categoria || 'Colección').toUpperCase().slice(0, 16)}</text>
      <image href="/wave-club-logo.png" x="185" y="312" width="70" height="38" style={{ filter: 'brightness(0) invert(1)' }} />
    </svg>
  );
}

export default function DetalleClient({ prod, initialVars = [], initialColor = '', initialTalla = 'M', desdeTienda = false }) {
  const WHATSAPP_TIENDA = '50379588735';
  const [fotoIdx, setFotoIdx] = useState(0);
  const [talla, setTalla] = useState(initialTalla);
  const [colorElegido, setColorElegido] = useState(initialColor);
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
        .add('.detail-form', { opacity: [0, 1], translateY: [14, 0] }, '-=280');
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

  function pedir(event) {
    event.preventDefault();
    window.open(whatsAppUrl, '_blank', 'noopener,noreferrer');
    setMsg('Envía el mensaje en WhatsApp para confirmar tu solicitud.');
  }

  const whatsAppUrl = `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(`Hola, me interesa ${prod.nombre}, talla ${talla}, color ${color}.${nombre ? ` Soy ${nombre}.` : ''}${wsp ? ` Mi WhatsApp es ${wsp}.` : ''}`)}`;

  return (
    <>
      <StoreHeader />
      <main ref={animationRoot} className="detail-wrap">
        <BackLink className="detail-back" href={desdeTienda ? '/tienda' : '/#coleccion'}>{desdeTienda ? 'Volver a la tienda' : 'Volver a la colección'}</BackLink>
      <div className="detail-grid">
        <div className="detail-photo">
          <span className="detail-gallery-mark"><BrandLogo className="brand-logo-small" /></span>
          {fotos.length > 0 ? (
            <Image className="main" src={fotos[fotoIdx]} alt={`${prod.nombre}, foto ${fotoIdx + 1}`} width={900} height={900} priority fetchPriority="high" sizes="(max-width: 660px) 95vw, 58vw" />
          ) : <ProductArtwork product={prod} color={color} />}
          {fotos.length > 1 && <div className="thumbs" aria-label="Fotos del producto">{fotos.map((photo, index) => <button type="button" key={photo} className={index === fotoIdx ? 'active' : ''} onClick={() => setFotoIdx(index)} aria-label={`Ver foto ${index + 1}`}><Image src={photo} alt="" width={80} height={80} /></button>)}</div>}
        </div>

        <section className="detail-info" aria-labelledby="product-title">
          <p className="detail-kicker">{prod.categoria || 'Colección'} <span>·</span> Edición corta</p>
          <h1 id="product-title">{prod.nombre}</h1>
          <p className="detail-price">$ {Number(prod.precio).toFixed(2)}</p>
          <p className="detail-desc">{prod.descripcion || 'Una camisa de algodón con gráfico original, pensada para acompañar tu día y seguir viéndose bien con el uso.'}</p>
          <dl className="detail-specs">
            <div><dt>Material</dt><dd>{prod.tela || 'Algodón 220 g'}</dd></div>
            <div><dt>Corte</dt><dd>{prod.corte || 'Recto'}</dd></div>
            <div><dt>Impresión</dt><dd>{prod.estampado || 'Serigrafía'}</dd></div>
          </dl>
          {colores.length > 1 && <div className="detail-color-picker"><p className="detail-size-label">Color de tela <span>{color}</span></p><div className="detail-color-options" role="group" aria-label="Color de tela">{colores.map((item) => <button type="button" key={item} className="detail-color-swatch" style={{ '--swatch': COLORES_TELA.find((option) => option.nombre === item)?.hex || prod.color_base || '#86a3ce' }} title={item} aria-label={item} aria-pressed={color === item} onClick={() => { setColorElegido(item); setMsg(''); }} />)}</div></div>}
          <p className="detail-size-label">Selecciona tu talla <span>S — XL</span></p>
          <div className="detail-sizes" role="group" aria-label="Talla">
            {TALLAS.map((size) => {
              return <button type="button" key={size} className={talla === size ? 'detail-size active' : 'detail-size'} onClick={() => { setTalla(size); setMsg(''); }} aria-pressed={talla === size}>{size}</button>;
            })}
          </div>
          <p className="size-picked" aria-live="polite">Disponibilidad bajo confirmación por WhatsApp</p>
          <SizeGuide />
          <form onSubmit={pedir} className="detail-form">
            <label className="visually-hidden" htmlFor="detail-name">Tu nombre</label><input id="detail-name" className="input" placeholder="Tu nombre" autoComplete="name" value={nombre} onChange={(event) => setNombre(event.target.value)} />
            <label className="visually-hidden" htmlFor="detail-phone">Tu WhatsApp</label><input id="detail-phone" className="input" placeholder="Tu WhatsApp" autoComplete="tel" inputMode="tel" value={wsp} onChange={(event) => setWsp(event.target.value)} />
            <div className="detail-actions"><button className="submit-order" type="submit">Solicitar por WhatsApp <span aria-hidden="true">↗</span></button></div>
          </form>
          {msg && <p className="detail-message" role="status" aria-live="polite">{msg}</p>}
        </section>
      </div>
      </main>
      <StoreFooter />
    </>
  );
}
