export const profile = {
  name: 'Fransua León Sánchez',
  roles: ['Cloud AI Engineer', 'Systems Engineer at UNI', 'Artificial Intelligence Engineer at HYCU', 'Ssr. Cloud Engineer at Alicorp'],
  summary:
    'I build and ship generative AI to production: LLM agents with LangChain and LangGraph, RAG systems and MLOps pipelines on GCP, AWS and Azure. Today I lead AI and cloud initiatives, and I freelance in my spare time.',
  location: 'Lima, Peru',
  email: 'fransualeon2004@gmail.com',
  github: 'https://github.com/FransuaLeonSanchez',
  linkedin: 'https://www.linkedin.com/in/fransua-leon/',
  now: [
    '10+ awards in international hackathons',
    '3+ years shipping AI and cloud solutions to production',
    'Systems Engineering (UNI, Peru) and AI Engineering (Hanyang, Korea)',
  ],
}

export const experience = [
  {
    role: 'Semi-Senior Cloud Engineer',
    company: 'Alicorp',
    period: 'Feb 2026 – now',
    place: 'Lima, hybrid',
    points: [
      'Technical lead of two cloud initiatives, with two junior engineers.',
      'Own identity and access management across GCP under least privilege, keeping data secure and private.',
      'Govern the corporate platform on Google Cloud and GitHub: guidelines, reference architectures, high availability, SRE.',
      'Infrastructure as code with Terraform in a GitOps flow, with GitHub Actions pipelines that standardize deployments across teams.',
      'Drive generative AI and FinOps initiatives in the cloud: automated operations, right-sized resources and mandatory project tagging to allocate spend.',
    ],
  },
  {
    role: 'Cloud AI Engineer',
    company: 'Attach Consultores',
    period: 'Sep 2025 – Feb 2026',
    place: 'Lima, hybrid',
    points: [
      'Generative AI architectures on GCP with Vertex AI, Cloud Run and GKE, serving foundation models in production.',
      'Integrated Gemini, OpenAI, Claude and Perplexity models into client services, chosen by cost, latency and quality.',
      'Real-time voice agents with LiveKit, plus image and audio generation for client products.',
      'Secured AI endpoints with Shared VPC, load balancers, Cloud Armor and WAF; real-time agent observability that also cut GCP costs.',
      'Terraform provisioning and SonarQube in CI/CD; cost estimates and technical conversations directly with clients.',
    ],
  },
  {
    role: 'Software AI Engineer',
    company: 'Yavendió',
    period: 'Aug 2024 – Aug 2025',
    place: 'Remote',
    points: [
      'Promoted from AI Implementation Engineer in January 2025.',
      'Agents and agentic workflows with LangChain and LangGraph on Azure OpenAI and Azure AI Foundry, automating business operations.',
      'RAG with vector databases, plus prompt engineering and Azure Cache for Redis to cut response latency.',
      'AI microservices on AKS with autoscaling, validated with load tests against massive traffic spikes.',
      'MLOps and CI/CD pipelines in Azure DevOps that shortened the path to production.',
    ],
  },
  {
    role: 'Software Developer',
    company: 'Kybalion SAC',
    period: 'Jul 2023 – Jul 2024',
    place: 'Miraflores, Lima',
    points: [
      'FastAPI service for text analysis and Q&A with open-source LLMs on Ollama and Amazon Bedrock, with GPU and RAM monitoring.',
      'Voice AI: Whisper transcription with language detection and SRT subtitles, XTTS v2 voice cloning, in Docker on NVIDIA GPUs.',
      'Real-time transcription over video streams: RTSP to HLS with FFmpeg, results pushed over Server-Sent Events.',
      'Fine-tuned and deployed LLM and TTS models on on-premise GPUs; training pipelines on SageMaker and EC2 with S3 and RDS.',
      'YOLOv8 and OpenCV vision services on Amazon EKS, with private networking and AWS IAM access control.',
    ],
  },
]

export type Honor = {
  date: string
  place: string
  event: string
  org: string
  project?: string
  photo?: string
}

export const honors: Honor[] = [
  { date: 'Nov 2026', place: 'Speaker', event: 'XXXIV CLEIN Perú 2026', org: 'FIIS-UNI', project: 'GEMA, metabolic digital twin', photo: '/img/awards/clein-2026.webp' },
  { date: 'Jul 2026', place: '2nd place', event: 'FIIS Project Fair 2026-I', org: 'UNI', project: 'GEMA, metabolic digital twin', photo: '/img/awards/fiis-2026.webp' },
  { date: 'Oct 2025', place: '2nd place', event: 'Huawei Developer Competition LATAM, Brasília', org: 'Huawei', project: 'IntiTerra, AI and IoT for small farmers', photo: '/img/awards/huawei-latam-2025.webp' },
  { date: 'Aug 2025', place: '2nd place', event: 'Hackaizi Hackathon', org: 'Izipay', project: 'IziMetrics, AI reports for small shops', photo: '/img/awards/hackaizi-2025.webp' },
  { date: 'May 2025', place: '1st place', event: 'Blockchain IA Innovator Hackathon', org: 'NTT DATA', project: 'IziContract, smart contracts for freelancers', photo: '/img/awards/ntt-2025.webp' },
  { date: 'Dec 2024', place: '3rd place', event: 'Huawei Developer Competition, Mexico', org: 'Huawei', project: 'AIvendo, multichannel CRM', photo: '/img/awards/huawei-2024.webp' },
  { date: 'Oct 2024', place: 'Top 10 of 150+', event: 'LLM Hackathon, online from Spain', org: 'GuruSup, Mistral AI, CodeGPT', project: 'VirtualSellers, conversational CRM', photo: '/img/awards/llm-2024.webp' },
  { date: 'Oct 2024', place: '1st place', event: 'Citizen Security Hackathon', org: 'Tecsup', project: 'Perú Seguro', photo: '/img/awards/tecsup-2024.webp' },
  { date: 'Oct 2024', place: '3rd place', event: 'AI Hackathon “Sustainable solutions”', org: 'U. Científica del Sur', project: 'Aprendo, AI for teachers', photo: '/img/awards/cientifica-2024.webp' },
  { date: 'Jul 2024', place: '2nd place', event: 'FIIS Project Fair 2024-I', org: 'UNI', project: 'Copper investment system dynamics', photo: '/img/awards/fiis-2024.webp' },
  { date: 'Jun 2024', place: '1st place', event: 'RIMAC Hackathon, New Tech challenge', org: 'RIMAC Seguros', photo: '/img/awards/rimac-2024.webp' },
]

export const projects = [
  { name: 'GEMA', url: 'https://gema-metabolic-twin.vercel.app', text: 'Metabolic digital twin: glucose, activity, sleep, stress and nutrition become one interpretable load index with what-if scenarios.' },
  { name: 'HealthIA', url: 'https://healthia-ai.vercel.app', text: 'Wellness assistant for a Microsoft hackathon: health chat, meal analysis against the Harvard plate, meal plans.' },
]

export const education = [
  { school: 'Universidad Nacional de Ingeniería, Peru', degree: 'Systems Engineering', date: 'Apr 2021 – Dec 2025' },
  { school: 'Hanyang Cyber University, Korea', degree: 'Major in Artificial Intelligence, dual degree with UNI', date: 'Jul 2024 – Dec 2026' },
]

