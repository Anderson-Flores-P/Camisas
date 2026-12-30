'use client';

import { useMemo, useRef, useState } from 'react';
import StoreHeader from '../StoreHeader';
import StoreFooter from '../StoreFooter';
import BackLink from '../BackLink';
import CartProvider, { useCart } from '../CartProvider';
import { ProductTile } from './TiendaClient';
import useCatalogMotion from './useCatalogMotion';
import { sePuedeSolicitar, TALLAS } from '../../lib/tallas';

function CatalogContent({ products, variants, unavailable, demo }) {
  const cart = useCart();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const catalogRef = useRef(null);
  const categories = useMemo(() => [...new Set(products.map((p) => p.categoria).filter(Boolean))].sort(), [products]);
  const { variantsByProduct, colors } = useMemo(() => {
    const variantsByProduct = new Map();
    const colors = new Set();
    for (const variant of variants) {
      const key = String(variant.producto_id);
      if (!variantsByProduct.has(key)) variantsByProduct.set(key, []);
      variantsByProduct.get(key).push(variant);
      if (sePuedeSolicitar(variant) && variant.color) colors.add(variant.color);
    }
    return { variantsByProduct, colors: [...colors].sort() };
  }, [variants]);
  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => (!category || product.categoria === category) &&
      (product.nombre + ' ' + (product.categoria || '')).toLowerCase().includes(query) &&
      ((!color && !size) || (variantsByProduct.get(String(product.id)) || []).some((variant) =>
        sePuedeSolicitar(variant) && (!color || variant.color === color) && (!size || variant.talla === size))));
  }, [products, category, search, color, size, variantsByProduct]);
  const filterKey = JSON.stringify([search, category, color, size, visible.map((p) => p.id)]);
  useCatalogMotion(catalogRef, filterKey, cart.count);
  return <div className="storefront tienda-page">
    <StoreHeader onOpenBag={cart.openBag} />
    <main>
      <section className="tienda-catalog" id="catalogo" ref={catalogRef}>
        <div className="catalog-intro">
          <p className="tienda-eyebrow">CATÁLOGO COMPLETO</p>
          <div className="tienda-catalog-heading"><h1>Todas las camisas</h1><button type="button" className="tienda-bag" onClick={cart.openBag}>Bolsa <span>{cart.count}</span></button></div>
        </div>
        {demo && <p className="tienda-note">Productos de muestra. Conecta Supabase para ver el inventario real.</p>}
        {unavailable && <p className="tienda-note" role="status">No pudimos cargar el catálogo. Intenta recargar la página.</p>}
        <div className="tienda-tools">
          <label>Buscar<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre o categoría" /></label>
          <label>Categoría<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Todas</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Color<select value={color} onChange={(e) => setColor(e.target.value)}><option value="">Todos</option>{colors.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Talla<select value={size} onChange={(e) => setSize(e.target.value)}><option value="">Todas</option>{TALLAS.map((s) => <option key={s}>{s}</option>)}</select></label>
          {(search || category || color || size) && <button type="button" onClick={() => { setSearch(''); setCategory(''); setColor(''); setSize(''); }}>Limpiar</button>}
          <span role="status">{visible.length} camisas</span>
        </div>
        <div className="tienda-grid">{visible.map((p) => <ProductTile key={p.id} product={p} variants={variantsByProduct.get(String(p.id)) || []} onAdd={cart.add} />)}</div>
        {!visible.length && !unavailable && <p>No hay camisas para mostrar con estos filtros.</p>}
        <div className="collection-more"><BackLink href="/">Volver al inicio</BackLink></div>
      </section>
    </main>
    <StoreFooter />
  </div>;
}

export default function CatalogClient({ products, variants, demo = false, unavailable = false }) {
  return <CartProvider products={products} variants={variants} demo={demo}>
    <CatalogContent products={products} variants={variants} demo={demo} unavailable={unavailable} />
  </CartProvider>;
}
