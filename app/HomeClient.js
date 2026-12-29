'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { animate, createScope, createTimeline, onScroll } from 'animejs';
import StoreHeader from './StoreHeader';
import CartProvider from './CartProvider';
import QuickAdd from './QuickAdd';
import SizeGuide from './SizeGuide';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import { readCatalog } from '../lib/catalog';

const TALLAS = ['S', 'M', 'L', 'XL'];
const PROPUESTA_FINAL = {
  id: '5',
  nombre: 'Denim clásico',
  colores: ['#C1DDF7', '#94BFDB', '#6D91B9', '#477092', '#2A4D67'],
};
const COLORES = [
  { hex: '#172d3b', name: 'Azul noche' },
  { hex: '#f3f6f3', name: 'Nube' },
  { hex: '#86a3ce', name: 'Azul bruma' },
  { hex: '#263b4a', name: 'Grafito' },
  { hex: '#ffffff', name: 'Blanco' },
  { hex: '#171717', name: 'Negro' },
  { hex: '#2865a8', name: 'Azul' },
  { hex: '#b52b35', name: 'Rojo' },
];
function colorDeTela(name) {
  return COLORES.find((item) => item.name.toLowerCase() === String(name).toLowerCase()) || { name: name || 'Único', hex: '#86a3ce' };
}
function ShirtArtwork({ producto, color, palette }) {
  const category = producto?.categoria || 'WAVE CLUB';
  return (
    <svg viewBox="0 0 440 440" className="campaign-shirt" role="img" aria-label={`Ilustración de camisa ${producto?.nombre || 'Wave Club'}`}>
      <ellipse cx="220" cy="388" rx="132" ry="18" fill="#334f69" opacity=".14" />
      <path d="m148 62-54 25-44 71 54 24 19-32v184h194V150l19 32 54-24-44-71-54-25-31 25h-82z" fill={color.hex} stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <path d="m170 65 18 29 32 18 32-18 18-29m-50 47v195" fill="none" stroke="var(--sky-100)" strokeWidth="3" opacity=".68" />
      <circle cx="220" cy="202" r="45" fill="var(--sky-100)" />
      <path d="M194 202q26-31 52 0m-43 17q17 17 34 0" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <text x="220" y="300" textAnchor="middle" fill="var(--sky-100)" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="3">{category.toUpperCase().slice(0, 16)}</text>
      <text x="220" y="326" textAnchor="middle" fill="var(--sky-100)" fontFamily="Arial, sans-serif" fontSize="8" letterSpacing="2">WAVE CLUB / DROP 01</text>
    </svg>
  );
}

function ProductCard({ product, stockMap, palette, variants }) {
  const category = product.categoria || 'General';
  const available = TALLAS.reduce((sum, size) => sum + (stockMap.get(`${product.id}|${size}`) || 0), 0);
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
        <div className="product-foot"><span>{available > 0 ? 'Disponible' : 'Agotado'}</span><Link href={`/producto/${product.id}`}>Elegir talla <span aria-hidden="true">→</span></Link></div>
        <QuickAdd variants={variants} />
      </div>
    </article>
  );
}

export default function HomeClient({ initialProductos = [], initialVariantes = [], initialCats = [], initialUnavailable = false, propuesta = PROPUESTA_FINAL }) {
  const [productos, setProductos] = useState(initialProductos);
  const [variantes, setVariantes] = useState(initialVariantes);
  const [cats, setCats] = useState(initialCats);
  const [catalogError, setCatalogError] = useState(initialUnavailable);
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
  const criteriosCatalogo = JSON.stringify([busqueda, filtroColor, filtroTalla, variantes]);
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

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let vivo = true;
    async function refresh() {
      try {
        const { products, variants } = await readCatalog();
        if (!vivo) return;
        setProductos(products);
        setVariantes(variants);
        setCats([...new Set(products.map((p) => p.categoria).filter(Boolean))]);
        setCatalogError(false);
      } catch { if (vivo) setCatalogError(true); }
    }
    refresh();
    return () => { vivo = false; };
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const stockMap = useMemo(() => {
    const map = new Map();
    for (const variant of variantes) {
      const key = `${variant.producto_id}|${variant.talla}`;
      map.set(key, (map.get(key) || 0) + Number(variant.stock || 0));
    }
    return map;
  }, [variantes]);
  const principal = productos.find((product) => product.mostrar_inicio !== false) || productos[0];
  const coloresPrincipal = [...new Set(variantes.filter((variant) => variant.producto_id === principal?.id).map((variant) => variant.color || 'Único'))].map(colorDeTela);
  const color = coloresPrincipal.find((item) => item.name === colorElegido) || coloresPrincipal[0] || colorDeTela('Único');
  const todasCats = useMemo(() => {
    const enUso = [...new Set(productos.map((product) => product.categoria || 'General'))];
    const orden = cats.filter((category) => enUso.includes(category));
    return [...orden, ...enUso.filter((category) => !orden.includes(category))];
  }, [productos, cats]);
  const coloresFiltro = useMemo(() => [...new Set(variantes.filter((variant) => Number(variant.stock) > 0 && variant.color).map((variant) => variant.color))].sort((a, b) => a.localeCompare(b, 'es')), [variantes]);
  const todosVisibles = useMemo(() => productos.filter((product) => {
    const categoryMatch = catTodoFiltro === 'Todas' || (product.categoria || 'General') === catTodoFiltro;
    const searchMatch = `${product.nombre} ${product.categoria || ''}`.toLowerCase().includes(busqueda.trim().toLowerCase());
    const variantMatch = (!filtroColor && !filtroTalla) || variantes.some((variant) => variant.producto_id === product.id && Number(variant.stock) > 0 && (!filtroColor || variant.color === filtroColor) && (!filtroTalla || variant.talla === filtroTalla));
    return categoryMatch && searchMatch && variantMatch;
  }), [productos, catTodoFiltro, criteriosCatalogo]);
  const varianteActual = variantes.find((variant) => variant.producto_id === principal?.id && variant.talla === talla && (variant.color || 'Único') === color.name);
  const stockActual = varianteActual?.stock ?? (coloresPrincipal.length ? 0 : null);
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

  async function enviarPedido(event) {
    event.preventDefault();
    if (!principal || stockActual === 0) return;
    const payload = {
      nombre_cliente: nombre || 'sin nombre',
      whatsapp: wsp || '',
      items: [{ producto_id: principal.id, nombre: principal.nombre, talla, color: color.name, cantidad: 1 }],
      total: principal.precio,
      estado: 'anotado',
    };
    if (!isSupabaseConfigured) {
      showToast(`Pedido anotado · ${principal.nombre} · talla ${talla}`);
      return;
    }
    const sb = getSupabase();
    const { error } = await sb.from('pedidos').insert(payload);
    showToast(error ? `No se pudo guardar el pedido: ${error.message}` : 'Pedido recibido. Te escribiremos para confirmar.');
  }

  return (
    <CartProvider products={productos} variants={variantes} demo={!isSupabaseConfigured}>
    <div ref={animationRoot} className={`storefront${propuesta ? ' has-color-proposal' : ''}`} style={temaStyle}>
      <StoreHeader onOpenBag={() => window.dispatchEvent(new Event('wave-club-open-bag'))} />

      <main>
        <section className="campaign" id="inicio">
          <div className="campaign-copy">
            <p className="campaign-kicker"><span /> Diseño independiente · Drop 01</p>
            <h1>La camisa que dice algo <i>de ti.</i></h1>
            <p className="campaign-description">Gráficos originales, algodón cómodo y una forma distinta de llevar lo que te gusta.</p>
            <div className="campaign-controls">
              <fieldset className="color-select"><legend>Color de tela</legend><div>{coloresPrincipal.map((item) => <button key={item.name} type="button" title={item.name} aria-label={item.name} aria-pressed={color.name === item.name} className={color.name === item.name ? 'swatch is-selected' : 'swatch'} style={{ '--swatch': item.hex }} onClick={() => setColor(item.name)} />)}</div><span>{color.name}</span></fieldset>
              <fieldset className="size-select"><legend>Tu talla</legend><div>{TALLAS.map((item) => <button key={item} type="button" aria-pressed={talla === item} className={talla === item ? 'is-selected' : ''} onClick={() => setTalla(item)}>{item}</button>)}</div><span>{stockActual == null ? 'Consulta disponibilidad' : stockActual > 0 ? 'Disponible' : 'Agotado'}</span></fieldset>
            </div>
            <div className="campaign-buy"><div><span>Desde</span><strong>$ {Number(principal?.precio || 0).toFixed(2)}</strong></div><a href="#coleccion" className="shop-cta">Descubrir la colección <span aria-hidden="true">↗</span></a></div>
            <div className="campaign-meta"><span>WAVE CLUB</span><span>Hecho con intención, para usarlo mucho.</span></div>
          </div>
          <div className="campaign-visual">
            <div className="visual-topline"><span>WAVE CLUB / STUDIO</span><span>CAMISA Nº 001</span></div>
            <div className="visual-image">
              {principal?.fotos?.length ? <Image src={principal.fotos[0]} alt={principal.nombre} fill priority sizes="(max-width: 800px) 95vw, 52vw" className="campaign-image" /> : <ShirtArtwork producto={principal} color={color} palette={propuesta?.colores} />}
              <span className="visual-index">DROP<br />01</span>
            </div>
            <div className="visual-caption"><span>{principal?.nombre || 'Wave Club · Drop 01'}</span><Link href={principal ? `/producto/${principal.id}` : '#coleccion'}>Ver pieza <span aria-hidden="true">↗</span></Link></div>
            <span className="visual-side-note">SERIGRAFÍA · ALGODÓN · DISEÑO LOCAL</span>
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
          <div className="shop-grid">{todosVisibles.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} stockMap={stockMap} palette={propuesta?.colores} variants={variantes.filter((v) => v.producto_id === product.id)} />)}{todosVisibles.length === 0 && <p className="empty-results">No encontramos camisas con esos filtros. Prueba otra combinación.</p>}</div>
          <div className="collection-more"><Link className="shop-cta" href="/tienda">Ver todas las camisas <span aria-hidden="true">↗</span></Link></div>
        </section>

        <section className="how-to-order" id="como-pedir" aria-labelledby="how-to-title">
          <div><p className="section-eyebrow">PEDIDOS WAVE CLUB</p><h2 id="how-to-title">Cómo pedir</h2><p>Elige tu camisa y coordinamos contigo por WhatsApp.</p></div>
          <ol><li><strong>Elige un diseño</strong><span>Entra a la ficha desde la colección.</span></li><li><strong>Selecciona color y talla</strong><span>Consulta la disponibilidad y la guía de medidas.</span></li><li><strong>Escríbenos por WhatsApp</strong><span>Envía tu selección para confirmar el pedido y coordinar la entrega.</span></li></ol>
          <a className="shop-cta" href="#coleccion">Ver colección <span aria-hidden="true">↗</span></a>
          <SizeGuide />
        </section>

        <section className="studio-note" id="nosotros"><div className="studio-label"><span>W / C</span><span>DESDE EL ESTUDIO</span></div><div className="studio-message"><p className="section-eyebrow">MENOS MASIVO, MÁS TUYO</p><h2>Pequeños detalles.<br /><i>Otra actitud.</i></h2></div><p className="studio-copy">Diseñamos para quienes encuentran su estilo en las cosas que eligen, mezclan y hacen propias. Cada gráfica empieza aquí y se imprime con cuidado en nuestro taller.</p></section>

        <section className="order-section" id="pedido"><div className="order-intro"><p className="section-eyebrow">TU PRÓXIMO FAVORITO</p><h2>Cuéntanos qué<br />te gustaría llevar.</h2><p>Deja tus datos y te escribiremos para confirmar el diseño, la talla y la disponibilidad.</p><div className="order-steps"><span><b>01</b> Elige</span><span><b>02</b> Anota tu talla</span><span><b>03</b> Coordinamos</span></div></div><form className="order-form" onSubmit={enviarPedido}><div className="form-selected"><span>Tu selección</span><strong>{principal?.nombre || 'Explora la colección'}</strong><small>Talla {talla} · {color.name}</small></div><label>Tu nombre<input value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="¿Cómo te llamas?" autoComplete="name" /></label><label>WhatsApp<input value={wsp} onChange={(event) => setWsp(event.target.value)} placeholder="Número con código de país" autoComplete="tel" inputMode="tel" /></label><button type="submit" className="submit-order" disabled={!principal || stockActual === 0}>Anotar pedido <span aria-hidden="true">↗</span></button>{stockActual !== 0 && <a className="detail-whatsapp" target="_blank" rel="noreferrer" href={`https://wa.me/50379588735?text=${encodeURIComponent(`Hola, me interesa ${principal?.nombre}, talla ${talla}, color ${color.name}.${nombre ? ` Soy ${nombre}.` : ""}${wsp ? ` Mi WhatsApp es ${wsp}.` : ""}`)}`}>Pedir por WhatsApp</a>}<small>Sin pago por adelantado. Confirmamos cada pedido contigo.</small></form></section>
      </main>

      <footer className="store-footer"><a className="store-logo" href="#inicio">wave club<span>estudio independiente</span></a><p>Camisas para elegirlas una y otra vez.</p><span>© WAVE CLUB · DROP 01</span></footer>
      {toast && <div className="store-toast" role="status" aria-live="polite">{toast}</div>}
    </div>
    </CartProvider>
  );
}
