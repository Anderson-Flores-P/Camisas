import { getSupabase } from './supabase';
import { opcionesTalla } from './tallas';

async function readAll(table, columns, activeOnly = false) {
  const rows = [];
  const sb = getSupabase();
  for (let start = 0; ; start += 1000) {
    let query = sb.from(table).select(columns);
    if (table === 'productos') query = query.order('created_at');
    query = query.order('id').range(start, start + 999);
    if (activeOnly) query = query.eq('activo', true);
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) return rows;
  }
}

export async function readCatalog() {
  const products = await readAll('productos', '*', true);
  return { products, variants: opcionesTalla(products) };
}
