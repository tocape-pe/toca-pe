// Vista: quién es cada fuente y cómo se le escribe. Está escrito a mano, con lo que cada una dice en su propio sitio
// (visto el 27 de diciembre de 2026): si cambia su proceso, se cambia aquí. Una fuente nueva sin texto no falla.
const FUENTES = {
  WUF: {
    quien: 'ONG que apoya a albergues de Lima y provincias. Se postula con un formulario y una videollamada.',
    escribir: () => 'En su ficha se empieza con un formulario y después te entrevistan por videollamada. Ten a mano estas preguntas para esa conversación.',
  },
  'Voz Animal': {
    quien: 'Asociación sin fines de lucro con albergue propio. Se postula con un formulario.',
    escribir: () => 'En su ficha, “adóptalo” abre su formulario. Si prefieres preguntar antes, pega el mensaje en la página Contacto de su sitio.',
  },
  'Ángeles Peludos': {
    quien: 'Organización de rescate en Pueblo Libre, Lima. Atiende por formulario y por WhatsApp.',
    escribir: ({ nombre }) => `Al final de su ficha está el formulario “Adopta a ${nombre}”. Pega ahí el mensaje, con tu nombre y tu teléfono.`,
  },
  'Fundación Vako': {
    quien: 'Fundación con refugio en El Porvenir, Trujillo. Recibe solicitudes en su sitio y dudas por WhatsApp.',
    escribir: () => 'En su ficha, “Quiero adoptarlo” abre la solicitud. Para preguntar antes, toca WhatsApp en su sitio y pega el mensaje.',
  },
  'Callejeritos sin hogar': {
    quien: 'Rescata perros y gatos en el Perú. Cada animal tiene su formulario para adoptar.',
    escribir: ({ nombre }) => `En su lista, busca a ${nombre} y toca “Aplicación para adoptar”: abre un formulario. Ten a mano estas preguntas para cuando te respondan.`,
  },
  Wukta: {
    quien: 'Aquí publican personas, no un albergue. Se le escribe a cada una por WhatsApp.',
    escribir: () => 'En su aviso, toca “Quiero adoptar” y deja tu nombre para ver el WhatsApp de quien publicó. Pega ahí el mensaje.',
  },
};
export const quienEs = fuente => FUENTES[fuente]?.quien || '';
export const comoEscribir = animal => FUENTES[animal.fuente]?.escribir(animal) || 'En su publicación verás cómo contactar a quien lo cuida.';
