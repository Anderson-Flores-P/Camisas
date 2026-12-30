'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { animate, createScope, createTimeline, onScroll } from 'animejs';
import StoreHeader from './StoreHeader';
import BrandLogo from './BrandLogo';
import StoreFooter from './StoreFooter';
import CartProvider from './CartProvider';
import QuickAdd from './QuickAdd';
import SizeGuide from './SizeGuide';
import { isSupabaseConfigured } from '../lib/supabase';
import { COLORES_TELA, TALLAS } from '../lib/tallas';
const PROPUESTA_FINAL = {
  id: '5',
  nombre: 'Denim clásico',
  colores: ['#C1DDF7', '#94BFDB', '#6D91B9', '#477092', '#2A4D67'],
};
const COLORES = [
  ...COLORES_TELA.map(({ nombre, hex }) => ({ name: nombre, hex })),
  { hex: '#172d3b', name: 'Azul noche' },
  { hex: '#f3f6f3', name: 'Nube' },
  { hex: '#86a3ce', name: 'Azul bruma' },
  { hex: '#263b4a', name: 'Grafito' },
];
function colorDeTela(name) {
  return COLORES.find((item) => item.name.toLowerCase() === String(name).toLowerCase()) || { name: name || 'Único', hex: '#86a3ce' };
}
function ShirtArtwork({ producto, color, palette }) {
  const category = producto?.categoria || 'Colección';
  return (
    <svg viewBox="0 0 440 440" className="campaign-shirt" role="img" aria-label={`Ilustración de camisa ${producto?.nombre || 'Wave Club'}`}>
      <ellipse cx="220" cy="388" rx="132" ry="18" fill="#334f69" opacity=".14" />
      <path d="m148 62-54 25-44 71 54 24 19-32v184h194V150l19 32 54-24-44-71-54-25-31 25h-82z" fill={color.hex} stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <path d="m170 65 18 29 32 18 32-18 18-29m-50 47v195" fill="none" stroke="var(--sky-100)" strokeWidth="3" opacity=".68" />
      <circle cx="220" cy="202" r="45" fill="var(--sky-100)" />
      <path d="M194 202q26-31 52 0m-43 17q17 17 34 0" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <text x="220" y="300" textAnchor="middle" fill="var(--sky-100)" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="3">{category.toUpperCase().slice(0, 16)}</text>
      <image href="/wave-club-logo.png" x="185" y="312" width="70" height="38" style={{ filter: 'brightness(0) invert(1)' }} />
    </svg>
  );
}

function ProductCard({ product, palette, variants }) {
  const category = product.categoria || 'General';
  return (
    <article className="shop-card">
      <Link className="product-visual" href={`/producto/${product.id}`} prefetch aria-label={`Ver ${product.nombre}`}>
        {product.fotos?.length ? (
          <Image src={product.fotos[0]} alt={product.nombre} fill sizes="(max-width: 680px) 90vw, (max-width: 1100px) 45vw, 30vw" className="shop-image" />
        ) : <ShirtArtwork producto={product} color={{ hex: product.color_base || '#172d3b' }} palette={palette} />}
        <span className="product-category">{category}</span>
        {product.mostrar_inicio !== false && <span className="product-flag">Selección</span>}
        <span className="product-open" aria-hidden="true">↗</span>
      </Link>
      <div className="product-copy">
        <div className="product-title-row"><h3><Link href={`/producto/${product.id}`} prefetch>{product.nombre}</Link></h3><strong>$ {Number(product.precio).toFixed(2)}</strong></div>
        <p>{product.tela || 'Algodón 220 g'} <span>·</span> {product.corte || 'Corte recto'}</p>
        <div className="product-foot"><span>Consulta disponibilidad</span><Link href={`/producto/${product.id}`}>Elegir talla <span aria-hidden="true">→</span></Link></div>
        <QuickAdd variants={variants} />
      </div>
    </article>
  );
}

export default function HomeClient({ initialProductos = [], initialVariantes = [], initialCats = [], initialFeaturedId = null, initialUnavailable = false, propuesta = PROPUESTA_FINAL }) {
  const [featuredId, setFeaturedId] = useState(initialFeaturedId);
  const [productos] = useState(initialProductos);
  const [variantes] = useState(initialVariantes);
  const [cats] = useState(initialCats);
  const [catalogError] = useState(initialUnavailable);
  const [talla, setTalla] = useState('M');
  const [colorElegido, setColor] = useState('');
  const [toast, setToast] = useState('');
  const [nombre, setNombre] = useState('');
  const [wsp, setWsp] = useState('');
  const [catTodoFiltro, setCatTodoFiltro] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [filtroColor, setFiltroColor] = useState('');
  const [filtroTalla, setFiltroTalla] = useState('');
  const criteriosAnimacion = JSON.stringify([busqueda, filtroColor, filtroTalla]);
  const toastTimer = useRef(null);
  const animationRoot = useRef(null);
  const animationScope = useRef(null);
  const productAnimationScope = useRef(null);

  useEffect(() => {
    const root = animationRoot.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let revealObserver;
    animationScope.current = createScope({ root }).add(() => {
      createTimeline({ defaults: { duration: 620, ease: 'outCubic' } })
        .add('.campaign-kicker', { opacity: [0, 1], translateY: [12, 0] })
        .add('.campaign h1', { opacity: [0, 1], translateY: [22, 0] }, '-=440')
        .add('.campaign-description', { opacity: [0, 1], translateY: [14, 0] }, '-=430')
        .add('.campaign-controls, .campaign-buy, .campaign-meta', { opacity: [0, 1], translateY: [12, 0], delay: 90 }, '-=420')
        .add('.campaign-visual', { opacity: [0, 1], translateY: [20, 0], scale: [.985, 1] }, '-=520');

      const revealItems = root.querySelectorAll('.qualities > div, .collection-heading, .studio-note, .order-intro, .order-form');
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealObserver.unobserve(entry.target);
          animationScope.current?.add(() => {
            animate(entry.target, {
              opacity: [0, 1],
              translateY: [18, 0],
              duration: 540,
              ease: 'outCubic',
            });
          });
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });
      revealItems.forEach((item) => revealObserver.observe(item));
    });

    return () => {
      revealObserver?.disconnect();
      animationScope.current?.revert();
      animationScope.current = null;
    };
  }, []);

  useEffect(() => {
    const root = animationRoot.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    productAnimationScope.current?.revert();
    productAnimationScope.current = createScope({ root }).add(() => {
      const cards = root.querySelectorAll('.shop-card');
      cards.forEach((card, index) => {
        animate(card, {
          opacity: [0, 1],
          translateY: [22, 0],
          delay: (index % 4) * 80,
          duration: 620,
          ease: 'outCubic',
          onComplete: () => card.style.removeProperty('transform'),
          autoplay: onScroll({ target: card, enter: 'bottom 92%' }),
        });
        const shirt = card.querySelector('.shop-image, .campaign-shirt');
        if (shirt) {
          animate(shirt, {
            scale: [.94, 1],
            duration: 700,
            ease: 'outCubic',
            onComplete: () => shirt.style.removeProperty('transform'),
            autoplay: onScroll({ target: card, enter: 'bottom 92%' }),
          });
        }
      });
    });

    return () => {
      productAnimationScope.current?.revert();
      productAnimationScope.current = null;
    };
  }, [productos, catTodoFiltro, criteriosAnimacion]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const eligible = initialProductos.filter((product) => product.mostrar_inicio !== false);
    const choices = eligible.length ? eligible : initialProductos;
    if (!initialFeaturedId || !choices.length) return;
    try {
      const key = 'wave-club-last-featured';
      const previous = sessionStorage.getItem(key);
      let selected = initialFeaturedId;
      if (String(selected) === previous && choices.length > 1) {
        const alternatives = choices.filter((product) => String(product.id) !== previous);
        selected = alternatives[Math.floor(Math.random() * alternatives.length)].id;
        setFeaturedId(selected);
      }
      sessionStorage.setItem(key, String(selected));
    } catch {
      // La selección del servidor sigue funcionando si el navegador bloquea el almacenamiento.
    }
  }, [initialFeaturedId, initialProductos]);

  const variantsByProduct = useMemo(() => {
    const map = new Map();
    for (const variant of variantes) {
      if (!map.has(variant.producto_id)) map.set(variant.producto_id, []);
      map.get(variant.producto_id).push(variant);
    }
    return map;
  }, [variantes]);
  const principal = productos.find((product) => product.id === featuredId) || productos.find((product) => product.mostrar_inicio !== false) || productos[0];
  const coloresPrincipal = [...new Set((variantsByProduct.get(principal?.id) || []).map((variant) => variant.color || 'Único'))].map(colorDeTela);
  const color = coloresPrincipal.find((item) => item.name === colorElegido) || coloresPrincipal[0] || colorDeTela('Único');
  const todasCats = useMemo(() => {
    const enUso = [...new Set(productos.map((product) => product.categoria || 'General'))];
    const orden = cats.filter((category) => enUso.includes(category));
    return [...orden, ...enUso.filter((category) => !orden.includes(category))];
  }, [productos, cats]);
  const coloresFiltro = useMemo(() => [...new Set(variantes.filter((variant) => variant.color).map((variant) => variant.color))].sort((a, b) => a.localeCompare(b, 'es')), [variantes]);
  const todosVisibles = useMemo(() => {
    const query = busqueda.trim().toLowerCase();
    return productos.filter((product) => {
      const categoryMatch = catTodoFiltro === 'Todas' || (product.categoria || 'General') === catTodoFiltro;
      const searchMatch = `${product.nombre} ${product.categoria || ''}`.toLowerCase().includes(query);
      const variantMatch = (!filtroColor && !filtroTalla) || (variantsByProduct.get(product.id) || []).some((variant) => (!filtroColor || variant.color === filtroColor) && (!filtroTalla || variant.talla === filtroTalla));
      return categoryMatch && searchMatch && variantMatch;
    });
  }, [productos, catTodoFiltro, busqueda, filtroColor, filtroTalla, variantsByProduct]);
  const stockActual = null;
  const temaStyle = propuesta ? {
    '--sky-100': propuesta.ui?.[0] || propuesta.colores[0], '--sky-200': propuesta.ui?.[1] || propuesta.colores[1],
    '--sky-300': propuesta.ui?.[2] || propuesta.colores[1], '--sky-400': propuesta.ui?.[2] || propuesta.colores[2], '--sky-500': propuesta.ui?.[3] || propuesta.colores[3], '--ink': propuesta.ui?.[4] || propuesta.colores[4] || propuesta.colores[3],
    '--muted': propuesta.ui?.[5] || propuesta.colores[4] || propuesta.colores[3], '--line': propuesta.ui?.[6] || propuesta.colores[2],
  } : undefined;

  function showToast(message) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }

  function enviarPedido(event) {
    event.preventDefault();
    if (!principal || !nombre.trim()) return;
    const message = `Hola, quiero consultar ${principal.nombre}, talla ${talla}, color ${color.name}. Soy ${nombre.trim()}.${wsp ? ` Mi WhatsApp es ${wsp}.` : ''}`;
    window.open(`https://wa.me/50379588735?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <CartProvider products={productos} variants={variantes} demo={!isSupabaseConfigured}>
    <div ref={animationRoot} className={`storefront${propuesta ? ' has-color-proposal' : ''}`} style={temaStyle}>
      <StoreHeader onOpenBag={() => window.dispatchEvent(new Event('wave-club-open-bag'))} />

      <main>
        <section className="campaign" id="inicio">
          <div className="campaign-copy">
            <p className="campaign-kicker"><span /> Diseño independiente · Colección 01</p>
            <h1>La camisa que dice algo <i>de ti.</i></h1>
            <p className="campaign-description">Gráficos originales, algodón cómodo y una forma distinta de llevar lo que te gusta.</p>
            <div className="campaign-controls">
              <fieldset className="color-select"><legend>Color de tela</legend><div>{coloresPrincipal.map((item) => <button key={item.name} type="button" title={item.name} aria-label={item.name} aria-pressed={color.name === item.name} className={color.name === item.name ? 'swatch is-selected' : 'swatch'} style={{ '--swatch': item.hex }} onClick={() => setColor(item.name)} />)}</div><span>{color.name}</span></fieldset>
              <fieldset className="size-select"><legend>Tu talla</legend><div>{TALLAS.map((item) => <button key={item} type="button" aria-pressed={talla === item} className={talla === item ? 'is-selected' : ''} onClick={() => setTalla(item)}>{item}</button>)}</div><span>{stockActual == null ? 'Consulta disponibilidad' : stockActual > 0 ? 'Disponible' : 'Agotado'}</span></fieldset>
            </div>
            <div className="campaign-buy"><div><span>Desde</span><strong>$ {Number(principal?.precio || 0).toFixed(2)}</strong></div><a href="#coleccion" className="shop-cta">Descubrir la colección <span aria-hidden="true">↗</span></a></div>
            <div className="campaign-meta"><BrandLogo className="brand-logo-small" /><span>Hecho con intención, para usarlo mucho.</span></div>
          </div>
          <div className="campaign-visual">
            <div className="visual-topline">
              <svg className="featured-badge" viewBox="0 0 80 80" role="img" aria-label="Selección Wave Club">
                <defs>
                  <path id="badge-top" d="M 15,40 A 25,25 0 0,1 65,40" />
                  <path id="badge-bottom" d="M 10,40 A 30,30 0 0,0 70,40" />
                </defs>
                <circle cx="40" cy="40" r="38" fill="#dcebf6" stroke="#2a4d67" strokeWidth="1.5" />
                <circle cx="40" cy="40" r="33" fill="none" stroke="#2a4d67" strokeWidth=".8" opacity=".7" />
                <g fill="#2a4d67" fontFamily="Arial, Helvetica, sans-serif" fontSize="7.5" fontWeight="800" letterSpacing="1">
                  <text><textPath href="#badge-top" startOffset="50%" textAnchor="middle">WAVE CLUB</textPath></text>
                  <text><textPath href="#badge-bottom" startOffset="50%" textAnchor="middle">SELECCIÓN</textPath></text>
                </g>
                <image href="/wave-club-mark.png" x="20" y="30" width="40" height="20" preserveAspectRatio="xMidYMid meet" />
              </svg>
            </div>
            <div className="visual-image">
              {principal?.fotos?.length ? <Image src={principal.fotos[0]} alt={principal.nombre} fill priority sizes="(max-width: 800px) 95vw, 52vw" className="campaign-image" /> : <ShirtArtwork producto={principal} color={color} palette={propuesta?.colores} />}
            </div>
            <div className="visual-caption"><span>{principal?.nombre || 'Colección'}</span><Link href={principal ? `/producto/${principal.id}` : '#coleccion'}>{principal ? 'Ver pieza' : 'Ver colección'} <span aria-hidden="true">↗</span></Link></div>
          </div>
        </section>

        <section className="qualities" aria-label="Detalles de Wave Club"><div><span>01</span><strong>Algodón con cuerpo</strong><small>Comodidad que se nota</small></div><div><span>02</span><strong>Gráficos originales</strong><small>Diseñados en el estudio</small></div><div><span>03</span><strong>Series pequeñas</strong><small>Impresión cuidada</small></div></section>

        <section className="collection-section" id="coleccion">
          <div className="collection-heading"><div><p className="section-eyebrow">PIEZAS PARA TU ROTACIÓN</p><h2>Elige tu favorita.</h2></div><p>Diseños de edición corta, pensados para combinar con lo que ya te gusta usar.</p></div>
          {catalogError && <p role="status">No pudimos actualizar el catálogo. Intenta recargar la página.</p>}
          <div className="collection-tools"><div className="category-tabs" aria-label="Filtrar por categoría"><button className={catTodoFiltro === 'Todas' ? 'selected' : ''} onClick={() => setCatTodoFiltro('Todas')}>Todo <span>{productos.length}</span></button>{todasCats.map((category) => <button key={category} className={catTodoFiltro === category ? 'selected' : ''} onClick={() => setCatTodoFiltro(category)}>{category}<span>{productos.filter((product) => (product.categoria || 'General') === category).length}</span></button>)}</div><label className="search-box"><span aria-hidden="true">⌕</span><input id="buscar" type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar diseño" aria-label="Buscar diseño" /></label></div>
          <div className="collection-filters" aria-label="Filtros de disponibilidad">
            <label>Color <select value={filtroColor} onChange={(event) => setFiltroColor(event.target.value)}><option value="">Todos los colores</option>{coloresFiltro.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            <label>Talla <select value={filtroTalla} onChange={(event) => setFiltroTalla(event.target.value)}><option value="">Todas las tallas</option>{TALLAS.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            {(filtroColor || filtroTalla || busqueda || catTodoFiltro !== 'Todas') && <button type="button" onClick={() => { setFiltroColor(''); setFiltroTalla(''); setBusqueda(''); setCatTodoFiltro('Todas'); }}>Limpiar filtros</button>}
            <span role="status">{todosVisibles.length} {todosVisibles.length === 1 ? 'resultado' : 'resultados'}</span>
          </div>
          <div className="shop-grid">{todosVisibles.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} palette={propuesta?.colores} variants={variantsByProduct.get(product.id) || []} />)}{todosVisibles.length === 0 && <p className="empty-results">No encontramos camisas con esos filtros. Prueba otra combinación.</p>}</div>
          <div className="collection-more"><Link className="shop-cta" href="/tienda">Ver todas las camisas <span aria-hidden="true">↗</span></Link></div>
        </section>

        <section className="how-to-order" id="como-pedir" aria-labelledby="how-to-title">
          <div className="how-to-heading"><div><p className="section-eyebrow">PEDIDOS / WAVE CLUB</p><h2 id="how-to-title">Cómo pedir</h2><p>Elige tu camisa y coordinamos contigo por WhatsApp.</p></div>
          <a className="shop-cta" href="#coleccion">Ver colección <span aria-hidden="true">↗</span></a></div>
          <ol>{[
            ['Elige un diseño', 'Entra a la ficha desde la colección.'],
            ['Selecciona color y talla', 'Consulta la disponibilidad y la guía de medidas.'],
            ['Escríbenos por WhatsApp', 'Envía tu selección para confirmar el pedido y coordinar la entrega.'],
          ].map(([title, description], index) => <li key={title}><span className="how-to-number" aria-hidden="true">0{index + 1}</span><strong>{title}</strong><span>{description}</span></li>)}</ol>
          <SizeGuide />
        </section>

        <section className="studio-note" id="nosotros"><div className="studio-label"><BrandLogo className="studio-brand-logo" /></div><div className="studio-message"><p className="section-eyebrow">MENOS MASIVO, MÁS TUYO</p><h2>Pequeños detalles.<br /><i>Otra actitud.</i></h2></div><p className="studio-copy">Diseñamos para quienes encuentran su estilo en las cosas que eligen, mezclan y hacen propias. Cada gráfica empieza aquí y se imprime con cuidado en nuestro taller.</p></section>

        <section className="order-section" id="pedido">
          <div className="order-intro"><p className="section-eyebrow">TU PRÓXIMO FAVORITO</p><h2>Cuéntanos qué<br />te gustaría llevar.</h2><p>Envía tu selección por WhatsApp para confirmar el diseño, la talla y la disponibilidad.</p><div className="order-steps"><span><b>01</b> Elige</span><span><b>02</b> Anota tu talla</span><span><b>03</b> Coordinamos</span></div></div>
          <form className="order-form" onSubmit={enviarPedido}>
            <div className="form-selected"><span>Camisa de muestra</span><strong>{principal?.nombre || 'Explora la colección'}</strong><small>Talla {talla} · {color.name}</small></div>
            <p className="sample-note">Esta es la camisa destacada del inicio. <a href="#coleccion">Explora la colección</a> para elegir otro diseño.</p>
            <label><span>Tu nombre <span className="required-mark" aria-hidden="true">*</span></span><input required pattern={'.*\\S.*'} title="Escribe tu nombre" value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="¿Cómo te llamas?" autoComplete="name" /></label>
            <label>WhatsApp<input value={wsp} onChange={(event) => setWsp(event.target.value)} placeholder="Número con código de país" autoComplete="tel" inputMode="tel" /></label>
            <button type="submit" className="submit-order" disabled={!principal || stockActual === 0 || !nombre.trim()}>Solicitar por WhatsApp <span aria-hidden="true">↗</span></button><small>Sin pago por adelantado. Confirmamos cada pedido contigo.</small>
          </form>
        </section>
      </main>

      <StoreFooter />
      {toast && <div className="store-toast" role="status" aria-live="polite">{toast}</div>}
    </div>
    </CartProvider>
  );
}
