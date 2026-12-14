export interface Place {
  to: string;
  label: string;
  blurb: string;
  hue: number;
  art: string;
  needsAccount?: boolean;
}

export const art = (name: string) => `/capys/${name}.webp`;

export const PLACES: Place[] = [
  {
    to: '/music',
    label: 'Música',
    blurb: 'Busca canciones, escucha la vista previa y guarda tus favoritas.',
    hue: 25,
    art: art('music'),
  },
  {
    to: '/colors',
    label: 'Colores',
    blurb: 'Explora paletas a partir de un tono.',
    hue: 300,
    art: art('colors'),
  },
  {
    to: '/avatar',
    label: 'Avatar',
    blurb: 'Elige el atuendo de tu capibara y ponle nombre.',
    hue: 150,
    art: art('avatar'),
  },
  {
    to: '/makeup',
    label: 'Maquillaje',
    blurb: 'Tutoriales paso a paso.',
    hue: 350,
    art: art('makeup'),
    needsAccount: true,
  },
  {
    to: '/tips',
    label: 'Tips',
    blurb: 'Un consejo nuevo cada día.',
    hue: 85,
    art: art('tips'),
    needsAccount: true,
  },
  {
    to: '/instruments',
    label: 'Instrumentos',
    blurb: 'Afina tu ukulele sopranino con el micrófono.',
    hue: 220,
    art: art('instruments'),
  },
];
