export interface Look {
  key: string;
  title: string;
  meta: string;
  steps: [string, ...string[]];
  /** Photo or video for the look, served from web/public. Empty until the owner adds it. */
  media?: string;
}

export const LOOKS: [Look, ...Look[]] = [
  {
    key: 'natural',
    title: 'Natural de día',
    meta: '5 pasos · 10 min',
    steps: [
      'Hidrata la piel y deja que absorba un minuto.',
      'Aplica una base ligera solo donde la necesites.',
      'Rubor en crema sobre las mejillas, difuminado hacia arriba.',
      'Peina las cejas con gel transparente.',
      'Termina con bálsamo con color en los labios.',
    ],
  },
  {
    key: 'glow',
    title: 'Glow de fiesta',
    meta: '4 pasos · 15 min',
    steps: [
      'Prepara con un primer iluminador.',
      'Iluminador en pómulos, nariz y arco de Cupido.',
      'Sombra dorada en el párpado móvil.',
      'Delineado fino y máscara de pestañas.',
    ],
  },
  {
    key: 'bold',
    title: 'Labio intenso',
    meta: '3 pasos · 8 min',
    steps: [
      'Exfolia los labios suavemente.',
      'Perfila con un lápiz del mismo tono.',
      'Rellena con labial y retira el exceso con un pañuelo.',
    ],
  },
];
