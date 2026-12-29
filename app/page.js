import HomeClient from './HomeClient';
import { isSupabaseConfigured } from '../lib/supabase';
import { readCatalog } from '../lib/catalog';
import { mockProductos, mockCategorias } from '../lib/mock';
import { opcionesTalla } from '../lib/tallas';

export const revalidate = 30;

export default async function Page() {
  if (!isSupabaseConfigured) return <HomeClient initialProductos={mockProductos} initialVariantes={opcionesTalla(mockProductos)} initialCats={mockCategorias.map((c) => c.nombre)} />;
  try {
    const { products, variants } = await readCatalog();
    return <HomeClient initialProductos={products} initialVariantes={variants} initialCats={[...new Set(products.map((p) => p.categoria).filter(Boolean))]} />;
  } catch {
    return <HomeClient initialUnavailable />;
  }
}
