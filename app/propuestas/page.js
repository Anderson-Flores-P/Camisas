import Link from 'next/link';

const propuestas = [
  { id: '5', nombre: 'Denim clásico', nota: 'Una lectura sobria y versátil, cercana al universo denim.', colores: ['#C1DDF7', '#94BFDB', '#6D91B9', '#477092', '#2A4D67'] },
];

export default function PropuestasPage() {
  return <main className="proposals-page"><a className="proposal-back" href="/">← Volver a la tienda</a><p className="section-eyebrow">WAVE CLUB · ESTUDIO VISUAL</p><h1>La dirección elegida<br /><i>para la colección.</i></h1><p className="proposals-lead">La propuesta Denim clásico, aplicada a la tienda Wave Club.</p><div className="proposals-grid">{propuestas.map((item) => <article className="proposal-card" key={item.id} style={{ '--proposal-0': item.colores[0], '--proposal-1': item.colores[1], '--proposal-2': item.colores[2], '--proposal-3': item.colores[3], '--proposal-4': item.colores[4] || item.colores[3], '--proposal-surface': item.colores[0], '--proposal-ink': item.colores[4] || item.colores[3], '--proposal-muted': item.colores[3], '--proposal-line': item.colores[2] }}><Link href={`/propuestas/${item.id}`} className="proposal-card-link"><div className="proposal-art" style={{ '--proposal-wash': item.colores[0], '--proposal-accent': item.colores[1], '--proposal-mid': item.colores[2], '--proposal-deep': item.colores[4] || item.colores[3] }}><span>WAVE<br />CLUB</span><div className="proposal-shirt">W</div><small>DROP 01</small></div><div className="proposal-card-copy"><span>OPCIÓN {item.id}</span><h2>{item.nombre}</h2><p>{item.nota}</p><div className="proposal-swatches">{item.colores.map((hex) => <i key={hex} style={{ backgroundColor: hex }} />)}</div><strong>Ver esta propuesta <b>↗</b></strong></div></Link></article>)}</div></main>;
}
