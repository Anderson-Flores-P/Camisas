export const TALLAS = ['S', 'M', 'L', 'XL'];
export const COLORES_TELA = [
  { nombre: 'Negro', hex: '#171717' },
  { nombre: 'Blanco', hex: '#ffffff' },
  { nombre: 'Azul', hex: '#2865a8' },
  { nombre: 'Celeste', hex: '#87ceeb' },
  { nombre: 'Rojo', hex: '#b52b35' },
];

export function sePuedeSolicitar(opcion) {
  return Boolean(opcion && (opcion.stock == null || Number(opcion.stock) > 0));
}

// Estas opciones existen solo en la aplicación y no crean filas en Supabase.
export function opcionesTalla(productos) {
  return productos.flatMap((producto) => COLORES_TELA.flatMap(({ nombre }) => TALLAS.map((talla) => ({
    id: `${producto.id}:${nombre}:${talla}`,
    producto_id: producto.id,
    talla,
    color: nombre,
    stock: null,
  }))));
}
