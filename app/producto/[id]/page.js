import { notFound } from 'next/navigation';
import DetalleClient from './DetalleClient';
import { getSupabase, isSupabaseConfigured } from '../../../lib/supabase';
import { mockProductos, mockVariantes } from '../../../lib/mock';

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
  let variants;
  if (!isSupabaseConfigured) {
    product = mockProductos.find((p) => String(p.id) === id);
    variants = mockVariantes.filter((v) => String(v.producto_id) === id);
  } else {
    const sb = getSupabase();
    const [p, v] = await Promise.all([
      sb.from('productos').select('id,nombre,precio,categoria,tela,corte,estampado,descripcion,fotos,color_base').eq('id', id).eq('activo', true).maybeSingle(),
      sb.from('variantes').select('id,talla,color,stock').eq('producto_id', id).order('talla'),
    ]);
    if (p.error || v.error) throw new Error('No se pudo cargar la ficha del producto.');
    product = p.data;
    variants = v.data || [];
  }
  if (!product) notFound();
  const selected = variants.find((v) => v.color === query.color && v.talla === query.talla);
  return <DetalleClient prod={product} initialVars={variants} initialColor={selected?.color || ''} initialTalla={selected?.talla || 'M'} desdeTienda={query.origen === 'tienda'} />;
}
