export const TALLAS = ['S', 'M', 'L', 'XL'];

export function sePuedeSolicitar(opcion) {
  return Boolean(opcion && (opcion.stock == null || Number(opcion.stock) > 0));
}

// Estas opciones existen solo en la aplicación y no crean filas en Supabase.
export function opcionesTalla(productos) {
  return productos.flatMap((producto) => TALLAS.map((talla) => ({
    id: `${producto.id}:${talla}`,
    producto_id: producto.id,
    talla,
    color: 'Único',
    stock: null,
  })));
}
