import HomeClient from './HomeClient';
import { isSupabaseConfigured } from '../lib/supabase';
import { readCatalog } from '../lib/catalog';
import { mockProductos, mockCategorias } from '../lib/mock';
import { opcionesTalla } from '../lib/tallas';
import { connection } from 'next/server';

function featuredId(products) {
  const eligible = products.filter((product) => product.mostrar_inicio !== false);
  const choices = eligible.length ? eligible : products;
  return choices[Math.floor(Math.random() * choices.length)]?.id || null;
}

export default async function Page() {
  await connection();
  if (!isSupabaseConfigured) return <HomeClient initialFeaturedId={featuredId(mockProductos)} initialProductos={mockProductos} initialVariantes={opcionesTalla(mockProductos)} initialCats={mockCategorias.map((c) => c.nombre)} />;
  try {
    const { products, variants } = await readCatalog();
    return <HomeClient initialFeaturedId={featuredId(products)} initialProductos={products} initialVariantes={variants} initialCats={[...new Set(products.map((p) => p.categoria).filter(Boolean))]} />;
  } catch {
    return <HomeClient initialUnavailable />;
  }
}
