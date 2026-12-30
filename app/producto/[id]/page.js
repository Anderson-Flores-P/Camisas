import { notFound } from 'next/navigation';
import DetalleClient from './DetalleClient';
import { getSupabase, isSupabaseConfigured } from '../../../lib/supabase';
import { mockProductos } from '../../../lib/mock';
import { opcionesTalla, TALLAS, COLORES_TELA } from '../../../lib/tallas';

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
  let product;
  if (!isSupabaseConfigured) {
    product = mockProductos.find((p) => String(p.id) === id);
  } else {
    const sb = getSupabase();
    const p = await sb.from('productos').select('id,nombre,precio,categoria,tela,corte,estampado,descripcion,fotos,color_base').eq('id', id).eq('activo', true).maybeSingle();
    if (p.error) throw new Error('No se pudo cargar la ficha del producto.');
    product = p.data;
  }
  if (!product) notFound();
  return <DetalleClient prod={product} initialVars={opcionesTalla([product])} initialColor={COLORES_TELA.some((color) => color.nombre === query.color) ? query.color : ''} initialTalla={TALLAS.includes(query.talla) ? query.talla : 'M'} desdeTienda={query.origen === 'tienda'} />;
}
