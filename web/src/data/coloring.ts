export interface Region {
  id: string;
  /** Spoken and announced name. */
  name: string;
  /** SVG path, drawn in a 300×300 box. */
  d: string;
}

export interface Page {
  id: string;
  name: string;
  regions: Region[];
  /** Decorative lines that are not painted (eyes, smiles, antennae). */
  details: string;
}

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

const region = (id: string, name: string, d: string): Region => ({ id, name, d });

// Original line art made for this app. Regions are listed back to front.
export const PAGES: Page[] = [
  {
    id: 'flor',
    name: 'Flor',
    regions: [
      region('tallo', 'Tallo', rect(139, 165, 22, 125)),
      region('hoja-izq', 'Hoja izquierda', 'M139 245Q85 250 62 200Q120 190 139 245Z'),
      region('hoja-der', 'Hoja derecha', 'M161 225Q215 230 238 180Q180 170 161 225Z'),
      region('petalo-arriba', 'Pétalo de arriba', circle(150, 55, 42)),
      region('petalo-izq', 'Pétalo izquierdo', circle(88, 100, 42)),
      region('petalo-der', 'Pétalo derecho', circle(212, 100, 42)),
      region('petalo-abajo-izq', 'Pétalo de abajo a la izquierda', circle(112, 163, 42)),
      region('petalo-abajo-der', 'Pétalo de abajo a la derecha', circle(188, 163, 42)),
      region('centro', 'Centro', circle(150, 115, 42)),
    ],
    details: 'M135 105v8M165 105v8M133 127q17 16 34 0',
  },
  {
    id: 'pez',
    name: 'Pez',
    regions: [
      region('agua', 'Agua', rect(6, 6, 288, 288)),
      region('cola', 'Cola', 'M205 150L278 85Q262 150 278 215Z'),
      region('aleta-arriba', 'Aleta de arriba', 'M95 95Q130 35 180 92Z'),
      region('aleta-abajo', 'Aleta de abajo', 'M105 205Q130 262 172 208Z'),
      region('cuerpo', 'Cuerpo', 'M35 150Q120 45 215 150Q120 255 35 150Z'),
      region('raya', 'Raya', 'M128 99Q165 150 128 201Q108 150 128 99Z'),
      region('burbuja-1', 'Burbuja grande', circle(52, 68, 24)),
      region('burbuja-2', 'Burbuja chica', circle(92, 34, 17)),
    ],
    details: `${circle(78, 135, 6)}M44 160q14 8 24 2`,
  },
  {
    id: 'casa',
    name: 'Casa',
    regions: [
      region('cielo', 'Cielo', rect(6, 6, 288, 288)),
      region('pasto', 'Pasto', rect(6, 245, 288, 49)),
      region('sol', 'Sol', circle(248, 55, 32)),
      region('chimenea', 'Chimenea', rect(188, 72, 28, 60)),
      region('pared', 'Pared', rect(68, 140, 164, 125)),
      region('techo', 'Techo', 'M45 142L150 55L255 142Z'),
      region('puerta', 'Puerta', 'M125 265V205q25 -28 50 0v60Z'),
      region('ventana-izq', 'Ventana izquierda', rect(80, 160, 40, 40)),
      region('ventana-der', 'Ventana derecha', rect(180, 160, 40, 40)),
    ],
    details: 'M100 160v40M80 180h40M200 160v40M180 180h40M162 235h3',
  },
  {
    id: 'mariposa',
    name: 'Mariposa',
    regions: [
      region('ala-arriba-izq', 'Ala de arriba izquierda', 'M142 135Q40 10 20 90Q15 165 142 155Z'),
      region('ala-arriba-der', 'Ala de arriba derecha', 'M158 135Q260 10 280 90Q285 165 158 155Z'),
      region('ala-abajo-izq', 'Ala de abajo izquierda', 'M142 160Q35 160 55 230Q85 290 142 190Z'),
      region('ala-abajo-der', 'Ala de abajo derecha', 'M158 160Q265 160 245 230Q215 290 158 190Z'),
      region('mancha-izq', 'Mancha izquierda', circle(72, 100, 26)),
      region('mancha-der', 'Mancha derecha', circle(228, 100, 26)),
      region('punto-izq', 'Punto izquierdo', circle(88, 208, 19)),
      region('punto-der', 'Punto derecho', circle(212, 208, 19)),
      region('cuerpo', 'Cuerpo', 'M150 105q22 0 16 60t-16 80q-10 -20 -16 -80t16 -60Z'),
    ],
    details: 'M146 108Q130 60 108 52M154 108Q170 60 192 52M143 128v4M157 128v4M142 142q8 7 16 0',
  },
];

export const PALETTE = [
  { name: 'Rojo', hex: '#f2605c' },
  { name: 'Naranja', hex: '#ff9f43' },
  { name: 'Amarillo', hex: '#ffd93d' },
  { name: 'Verde', hex: '#6bcb77' },
  { name: 'Azul', hex: '#4d96ff' },
  { name: 'Morado', hex: '#9b72e8' },
  { name: 'Rosa', hex: '#ff8fc7' },
  { name: 'Café', hex: '#a9764f' },
];
