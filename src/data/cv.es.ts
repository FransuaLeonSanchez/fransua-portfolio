// Spanish copy of cv.ts. Links, photos and organizations come from the English
// data; only the words change, matched by position.
import * as en from './cv'
import { esDate } from '../i18n'

export const profile = {
  ...en.profile,
  roles: ['Cloud AI Engineer', 'Ingeniero de Sistemas en la UNI', 'Ingeniero de IA en HYCU', 'Ssr. Cloud Engineer en Alicorp'],
  summary:
    'Construyo y llevo a producción IA generativa: agentes LLM con LangChain y LangGraph, sistemas RAG y pipelines de MLOps en GCP, Azure y AWS. Hoy lidero iniciativas cloud y la gestión de identidades y accesos de la plataforma GCP en Alicorp.',
  location: 'Lima, Perú',
  now: [
    'Liderando dos iniciativas cloud en Alicorp',
    'Ponente en el XXXIV CLEIN Perú 2026 con GEMA',
    'Terminando la carrera de IA en Hanyang Cyber University',
  ],
}

const jobs = [
  {
    place: 'Lima, híbrido',
    points: [
      'Líder técnico de dos iniciativas cloud, con dos ingenieros junior a cargo.',
      'Responsable de la gestión de identidades y accesos en GCP bajo mínimo privilegio, cuidando la seguridad y privacidad de los datos.',
      'Gobierno de la plataforma corporativa en Google Cloud y GitHub: lineamientos, arquitecturas de referencia, alta disponibilidad, SRE.',
      'Infraestructura como código con Terraform en un flujo GitOps, con pipelines en GitHub Actions que estandarizan los despliegues entre equipos.',
      'Impulso iniciativas de IA generativa y FinOps en la nube: operación automatizada, recursos optimizados y etiquetado obligatorio de proyectos para asignar el gasto.',
    ],
  },
  {
    place: 'Lima, híbrido',
    points: [
      'Arquitecturas de IA generativa en GCP con Vertex AI, Cloud Run y GKE, sirviendo modelos fundacionales en producción.',
      'Integración de modelos Gemini, OpenAI, Claude y Perplexity en servicios para clientes, elegidos por costo, latencia y calidad.',
      'Agentes de voz en tiempo real con LiveKit, y generación de imagen y audio para productos de clientes.',
      'Endpoints de IA protegidos con Shared VPC, balanceadores, Cloud Armor y WAF; observabilidad de agentes en tiempo real que además bajó los costos en GCP.',
      'Aprovisionamiento con Terraform y SonarQube en CI/CD; estimación de costos y comunicación técnica directa con clientes.',
    ],
  },
  {
    place: 'Remoto',
    points: [
      'Ascendido desde AI Implementation Engineer en enero de 2025.',
      'Agentes y flujos agénticos con LangChain y LangGraph sobre Azure OpenAI y Azure AI Foundry, automatizando procesos del negocio.',
      'RAG con bases de datos vectoriales, prompt engineering y Azure Cache for Redis para bajar la latencia de respuesta.',
      'Microservicios de IA en AKS con autoescalado, validados con pruebas de carga ante picos masivos de tráfico.',
      'Pipelines de MLOps y CI/CD en Azure DevOps que acortaron el paso a producción.',
    ],
  },
  {
    role: 'Desarrollador de Software',
    place: 'Miraflores, Lima',
    points: [
      'Servicio en FastAPI para análisis de texto y preguntas y respuestas con LLMs open source en Ollama y Amazon Bedrock, con monitoreo de GPU y RAM.',
      'IA de voz: transcripción con Whisper con detección de idioma y subtítulos SRT, clonación de voz con XTTS v2, en Docker sobre GPUs NVIDIA.',
      'Transcripción en tiempo real sobre video: RTSP a HLS con FFmpeg y resultados enviados por Server-Sent Events.',
      'Fine-tuning y despliegue de modelos LLM y TTS en GPUs on-premise; pipelines de entrenamiento en SageMaker y EC2 con S3 y RDS.',
      'Servicios de visión con YOLOv8 y OpenCV en Amazon EKS, con redes privadas y control de acceso con AWS IAM.',
    ],
  },
]
export const experience = en.experience.map((job, i) => ({ ...job, ...jobs[i], period: esDate(job.period) }))

const PLACE: Record<string, string> = {
  'Speaker': 'Ponente',
  '1st place': '1.er puesto',
  '2nd place': '2.º puesto',
  '3rd place': '3.er puesto',
  'Top 10 of 150+': 'Top 10 de 150+',
}
const honorText: { event: string; project?: string }[] = [
  { event: 'XXXIV CLEIN Perú 2026', project: 'GEMA, gemelo digital metabólico' },
  { event: 'Feria de Proyectos FIIS 2026-I', project: 'GEMA, gemelo digital metabólico' },
  { event: 'Huawei Developer Competition LATAM, Brasilia', project: 'IntiTerra, IA e IoT para pequeños agricultores' },
  { event: 'Hackaizi Hackathon', project: 'IziMetrics, reportes con IA para pequeños negocios' },
  { event: 'Blockchain IA Innovator Hackathon', project: 'IziContract, contratos inteligentes para freelancers' },
  { event: 'Huawei Developer Competition, México', project: 'AIvendo, CRM multicanal' },
  { event: 'LLM Hackathon, en línea desde España', project: 'VirtualSellers, CRM conversacional' },
  { event: 'Hackathon de Seguridad Ciudadana', project: 'Perú Seguro' },
  { event: 'IA Hackathon “Soluciones sostenibles”', project: 'Aprendo, IA para docentes' },
  { event: 'Feria de Proyectos FIIS 2024-I', project: 'Dinámica de sistemas para la inversión en cobre' },
  { event: 'Hackathon RIMAC, reto New Tech' },
]
export const honors: en.Honor[] = en.honors.map((h, i) => ({
  ...h,
  ...honorText[i],
  date: esDate(h.date),
  place: PLACE[h.place] ?? h.place,
}))

const projectText = [
  'Gemelo digital metabólico: glucosa, actividad, sueño, estrés y nutrición se combinan en un índice de carga interpretable, con escenarios hipotéticos.',
  'Asistente de bienestar para una hackathon de Microsoft: chat de salud, análisis de comidas según el plato de Harvard y planes de comida.',
]
export const projects = en.projects.map((p, i) => ({ ...p, text: projectText[i] }))

const educationText = [
  { school: 'Universidad Nacional de Ingeniería, Perú', degree: 'Ingeniería de Sistemas' },
  { school: 'Hanyang Cyber University, Corea', degree: 'Carrera de Inteligencia Artificial, doble titulación con la UNI' },
]
export const education = en.education.map((e, i) => ({ ...e, ...educationText[i], date: esDate(e.date) }))

// Fail the build if an English entry is added without its Spanish twin.
const synced: [unknown[], unknown[]][] = [
  [jobs, en.experience],
  [honorText, en.honors],
  [projectText, en.projects],
  [educationText, en.education],
]
if (synced.some(([es, source]) => es.length !== source.length)) throw new Error('cv.es.ts is out of sync with cv.ts')
