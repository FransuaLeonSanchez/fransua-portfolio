export type Lang = 'en' | 'es'

export const ui = {
  en: {
    htmlLang: 'en',
    title: 'Fransua León Sánchez · Cloud AI Engineer',
    description: 'Fransua León Sánchez, Cloud AI Engineer in Lima: LLM agents, RAG and MLOps in production on GCP, Azure and AWS.',
    nav: { top: 'Home', experience: 'Experience', stack: 'Stack', honors: 'Honors', contact: 'Contact', label: 'Main' },
    rightNow: 'Highlights',
    cta: { connect: "Let's connect", cv: 'Download CV', cvMeta: 'PDF' },
    portraitAlt: 'Portrait of Fransua León Sánchez',
    sections: {
      experience: { title: 'Experience', lede: 'Three years taking AI from notebook to production, now on the platform side of a large company.' },
      stack: { title: 'Stack', lede: 'The tools I work with, wired to the jobs and studies where I used them.' },
      honors: { title: 'Honors', lede: 'Hackathons and competitions in Peru, Mexico, Brazil and online.' },
      projects: { title: 'Projects' },
      education: { title: 'Education' },
    },
    at: 'at',
    more: { show: 'Show more', hide: 'Show less' },
    noPhoto: 'No photo yet',
    switches: { lang: 'Language', theme: 'Dark mode' },
    footer: {
      note: 'Built in Lima, one commit at a time.',
      catAlt: 'A pixel cat waiting patiently.',
      updated: 'Site updated',
      locale: 'en-US',
      poke: 'Poke Tortu, the turtle',
      lines: ['Hey!', 'I live down here now.', 'Rude.', '…', 'Slow is a lifestyle.', 'OK fine, hi.'],
      shy: 'Too many pokes. Hiding in my shell for a bit.',
    },
  },
  es: {
    htmlLang: 'es',
    title: 'Fransua León Sánchez · Cloud AI Engineer',
    description: 'Fransua León Sánchez, Cloud AI Engineer en Lima: agentes LLM, RAG y MLOps en producción sobre GCP, Azure y AWS.',
    nav: { top: 'Inicio', experience: 'Experiencia', stack: 'Stack', honors: 'Premios', contact: 'Contacto', label: 'Principal' },
    rightNow: 'Destacados',
    cta: { connect: 'Conectemos', cv: 'Descargar CV', cvMeta: 'PDF' },
    portraitAlt: 'Retrato de Fransua León Sánchez',
    sections: {
      experience: { title: 'Experiencia', lede: 'Tres años llevando IA del notebook a producción; hoy, del lado de la plataforma en una gran empresa.' },
      stack: { title: 'Stack', lede: 'Las herramientas con las que trabajo, conectadas a los trabajos y estudios donde las usé.' },
      honors: { title: 'Premios', lede: 'Hackathons y competencias en Perú, México, Brasil y en línea.' },
      projects: { title: 'Proyectos' },
      education: { title: 'Educación' },
    },
    at: 'en',
    more: { show: 'Ver más', hide: 'Ver menos' },
    noPhoto: 'Sin foto aún',
    switches: { lang: 'Idioma', theme: 'Modo oscuro' },
    footer: {
      note: 'Hecho en Lima, un commit a la vez.',
      catAlt: 'Un gato pixelado esperando con paciencia.',
      updated: 'Actualizado el',
      locale: 'es-PE',
      poke: 'Tocar a Tortu, la tortuga',
      lines: ['¡Hola!', 'Ahora vivo aquí abajo.', 'Qué grosero.', '…', 'Lento es un estilo de vida.', 'Ya, hola.'],
      shy: 'Demasiados toques. Me escondo un rato en mi caparazón.',
    },
  },
} as const

/** Path of the same page in each language. */
export const langPath: Record<Lang, string> = { en: '/', es: '/es/' }

const MONTHS_ES: Record<string, string> = {
  Jan: 'Ene', Feb: 'Feb', Mar: 'Mar', Apr: 'Abr', May: 'May', Jun: 'Jun',
  Jul: 'Jul', Aug: 'Ago', Sep: 'Set', Oct: 'Oct', Nov: 'Nov', Dec: 'Dic',
}

/** 'Feb 2026 – now' -> 'Feb 2026 – actualidad', 'Aug 2024' -> 'Ago 2024'. */
export const esDate = (s: string) => s.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => MONTHS_ES[m]).replace(/\bnow\b/, 'actualidad')
