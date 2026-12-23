import { notFound } from 'next/navigation';
import HomeClient from '../../HomeClient';
import { mockProductos, mockVariantes, mockCategorias } from '../../../lib/mock';

const propuestas = [
  { id: '5', nombre: 'Denim clásico', colores: ['#C1DDF7', '#94BFDB', '#6D91B9', '#477092', '#2A4D67'] },
];

export function generateStaticParams() {
  return propuestas.map(({ id }) => ({ id }));
}

export default function PropuestaPage({ params }) {
  const propuesta = propuestas.find((item) => item.id === params.id);
  if (!propuesta) notFound();
  return <HomeClient initialProductos={mockProductos} initialVariantes={mockVariantes} initialCats={mockCategorias.map((item) => item.nombre)} propuesta={propuesta} />;
}
