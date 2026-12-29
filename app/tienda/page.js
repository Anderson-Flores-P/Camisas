import CatalogClient from './CatalogClient';
import { readCatalog } from '../../lib/catalog';
import { isSupabaseConfigured } from '../../lib/supabase';
import { mockProductos } from '../../lib/mock';
import { opcionesTalla } from '../../lib/tallas';

export const metadata = { title: 'Todas las camisas | Wave Club' };
export const revalidate = 30;

export default async function TiendaPage() {
  if (!isSupabaseConfigured) return <CatalogClient products={mockProductos} variants={opcionesTalla(mockProductos)} demo />;
  try {
    const { products, variants } = await readCatalog();
    return <CatalogClient products={products} variants={variants} />;
  } catch {
    return <CatalogClient products={[]} variants={[]} unavailable />;
  }
}
