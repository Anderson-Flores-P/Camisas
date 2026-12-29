const medidasReferencia = [
  ['S', 48, 68],
  ['M', 51, 71],
  ['L', 54, 74],
  ['XL', 57, 77],
];

export default function SizeGuide() {
  return (
    <details className="size-guide">
      <summary>Guía de tallas y medidas</summary>
      <p>Extiende una camisa que te quede bien. Mide el ancho de axila a axila y el largo desde el hombro hasta el borde inferior.</p>
      <div className="size-guide-scroll"><table>
        <caption>Ejemplo de medidas de prenda en cm</caption>
        <thead><tr><th scope="col">Talla</th><th scope="col">Ancho</th><th scope="col">Largo</th></tr></thead>
        <tbody>{medidasReferencia.map(([talla, ancho, largo]) => <tr key={talla}><th scope="row">{talla}</th><td>{ancho}</td><td>{largo}</td></tr>)}</tbody>
      </table></div>
      <p>Los valores son ilustrativos y aún no están verificados para nuestras camisas. Confirma las medidas del modelo por WhatsApp antes de pedir.</p>
    </details>
  );
}
