import { notFound } from 'next/navigation';
import DetalleClient from './DetalleClient';
import { getSupabase, isSupabaseConfigured } from '../../../lib/supabase';
import { mockProductos } from '../../../lib/mock';
import { opcionesTalla, TALLAS, COLORES_TELA } from '../../../lib/tallas';
import { readCatalog } from '../../../lib/catalog';

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (!isSupabaseConfigured) return mockProductos.map((p) => ({ id: String(p.id) }));
  const { data } = await getSupabase().from('productos').select('id').eq('activo', true).limit(100);
  return (data || []).map((p) => ({ id: String(p.id) }));
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const { products, variants } = isSupabaseConfigured
    ? await readCatalog()
    : { products: mockProductos, variants: opcionesTalla(mockProductos) };
  const product = products.find((p) => String(p.id) === id);
  if (!product) notFound();
  const cartProducts = products.map(({ id, nombre, precio, fotos }) => ({ id, nombre, precio, fotos: fotos?.slice(0, 1) }));
  return <DetalleClient prod={product} cartProducts={cartProducts} cartVariants={variants} demo={!isSupabaseConfigured} initialVars={variants.filter((v) => String(v.producto_id) === id)} initialColor={COLORES_TELA.some((color) => color.nombre === query.color) ? query.color : ''} initialTalla={TALLAS.includes(query.talla) ? query.talla : 'M'} desdeTienda={query.origen === 'tienda'} />;
}
