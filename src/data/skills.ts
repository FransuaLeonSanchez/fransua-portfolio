// Knowledge graph for the Stack section (skills list + sphere graph).
// Every skill below comes from my CVs or LinkedIn; edges point to the job or
// school where it was used. University projects (GEMA, HealthIA,
// GDSC UNI) are folded into UNI; the AI major's coursework into HYCU.
// The graph must be connected: the check at the bottom fails the build otherwise.

import type { Lang } from '../i18n'

export const clusters = [
  { id: 'cloud', label: { en: 'Cloud and DevOps', es: 'Cloud y DevOps' } },
  { id: 'genai', label: { en: 'Generative AI and agents', es: 'IA generativa y agentes' } },
  { id: 'mlops', label: { en: 'ML and MLOps', es: 'ML y MLOps' } },
  { id: 'data', label: { en: 'Data', es: 'Datos' } },
  { id: 'code', label: { en: 'Languages and frameworks', es: 'Lenguajes y frameworks' } },
  { id: 'lead', label: { en: 'Leadership', es: 'Liderazgo' } },
] as const

type ClusterId = (typeof clusters)[number]['id']

export type GraphNode = {
  id: string
  title: string
  /** 1 = place (job or school), 3 = skill. */
  tier: 1 | 3
  cluster: ClusterId
  /** Spanish title, only for plain-language concepts (tool names stay as-is). */
  es?: string
}

// UI strings of the Stack component.
export const stackText = {
  en: {
    usedAt: 'Where I used them',
    more: (n: number, group: string) => `Show ${n} more in ${group}`,
    moreList: (group: string) => `More in ${group}`,
  },
  es: {
    usedAt: 'Dónde los usé',
    more: (n: number, group: string) => `Ver ${n} más en ${group}`,
    moreList: (group: string) => `Más en ${group}`,
  },
} satisfies Record<Lang, unknown>

/** Chips shown per cluster before collapsing the rest into a "+k" chip. */
export const VISIBLE_PER_CLUSTER = 6

const skill = (cluster: ClusterId, ...titles: (string | [string, string])[]): GraphNode[] =>
  titles.map((t) => {
    const [title, es] = Array.isArray(t) ? t : [t, undefined]
    return { id: `skill:${title}`, title, tier: 3, cluster, ...(es ? { es } : {}) }
  })

// Order = importance: the first VISIBLE_PER_CLUSTER of each cluster are always visible.
export const graphNodes: GraphNode[] = [
  ...skill('cloud',
    'GCP', 'AWS', 'Azure', 'Kubernetes', 'Terraform', 'GitHub Actions',
    'Docker', 'Azure DevOps', 'GitOps', 'IAM', 'Cloud Run', 'GKE', 'AKS', 'EKS', 'EC2',
    'Shared VPC', 'Cloud Armor', 'SonarQube', 'SRE', 'FinOps', 'Linux', 'WAF', ['Load testing', 'Pruebas de carga']),
  ...skill('genai',
    'LangChain', 'LangGraph', 'RAG', 'Vertex AI', 'Azure OpenAI', 'Amazon Bedrock',
    'Gemini', 'Claude', 'OpenAI', 'MCP', 'Azure AI Foundry', 'Ollama',
    ['AI agents', 'Agentes de IA'], 'Prompt engineering', 'Fine-tuning', 'LiveKit', 'Perplexity', 'Copilot Studio'),
  ...skill('mlops',
    'PyTorch', 'SageMaker', 'Whisper', 'XTTS', 'YOLO', ['Observability', 'Observabilidad'], 'OpenCV', 'Model CI/CD', 'FFmpeg', ['Predictive analytics', 'Analítica predictiva']),
  ...skill('data',
    'Vector DBs', 'Redis', 'SQL', 'Neo4j', 'Airflow', 'Amazon S3',
    'Pinecone', 'Milvus', 'NoSQL', 'Databricks', 'RDS', 'SQL Server'),
  ...skill('code',
    'Python', 'TypeScript', 'FastAPI', 'Go', 'React', 'Java', 'Bash', 'Server-Sent Events'),
  ...skill('lead',
    ['Tech leadership', 'Liderazgo técnico'], ['Mentoring', 'Mentoría'], 'Scrum', 'ServiceNow'),
  { id: 'role:alicorp', title: 'Alicorp', tier: 1, cluster: 'cloud' },
  { id: 'role:attach', title: 'Attach Consultores', tier: 1, cluster: 'genai' },
  { id: 'role:yavendio', title: 'Yavendió', tier: 1, cluster: 'genai' },
  { id: 'role:kybalion', title: 'Kybalion SAC', tier: 1, cluster: 'mlops' },
  { id: 'school:uni', title: 'UNI', tier: 1, cluster: 'lead' },
  { id: 'school:hycu', title: 'HYCU', tier: 1, cluster: 'code' },
]

const L = (from: string, ...to: string[]) => to.map((t) => ({ from, to: `skill:${t}` }))
export const graphEdges = [
  // Alicorp: IAM on GCP, Terraform + GitOps, GitHub Actions, SRE, FinOps (ES CV), tech lead of 2 initiatives;
  // ITSM on ServiceNow, Scrum and mentoring (ES CV, management list)
  ...L('role:alicorp', 'GCP', 'Terraform', 'GitHub Actions', 'IAM', 'GitOps', 'SRE', 'FinOps', 'Tech leadership',
    'ServiceNow', 'Scrum', 'Mentoring'),
  // Attach: Vertex AI, Cloud Run, GKE; Gemini/OpenAI/Claude; Shared VPC, Cloud Armor, WAF; Terraform, SonarQube;
  // agent observability; LiveKit voice agents, Perplexity, Copilot Studio assistants;
  // multi-cloud deployments on Azure and AWS (LinkedIn)
  ...L('role:attach', 'GCP', 'Vertex AI', 'Cloud Run', 'GKE', 'Kubernetes', 'Terraform', 'Gemini', 'OpenAI', 'Claude',
    'Shared VPC', 'Cloud Armor', 'SonarQube', 'Observability', 'AI agents', 'LiveKit', 'Perplexity',
    'WAF', 'Copilot Studio', 'Azure', 'AWS'),
  // Yavendió: LangChain/LangGraph agents on Azure OpenAI + AI Foundry, RAG + Redis, AKS, MLOps CI/CD in Azure DevOps,
  // load testing, infrastructure on AWS and Azure (LinkedIn)
  ...L('role:yavendio', 'Azure', 'Azure OpenAI', 'Azure AI Foundry', 'LangChain', 'LangGraph', 'RAG', 'Redis', 'Vector DBs',
    'AKS', 'Kubernetes', 'Azure DevOps', 'Model CI/CD', 'AI agents', 'Python', 'Load testing', 'AWS'),
  // Kybalion: FastAPI + Ollama/Bedrock, Whisper/XTTS in Docker, FFmpeg RTSP->HLS + SSE, SageMaker on EC2 with S3/RDS,
  // YOLOv8 (PyTorch) + OpenCV on EKS + AWS IAM; model metadata in Neo4j and SQL Server (LinkedIn)
  ...L('role:kybalion', 'AWS', 'Amazon Bedrock', 'Ollama', 'Whisper', 'XTTS', 'YOLO', 'SageMaker', 'Docker', 'FastAPI', 'Python',
    'SQL', 'FFmpeg', 'Server-Sent Events', 'EC2', 'Amazon S3', 'RDS', 'EKS', 'IAM', 'OpenCV', 'PyTorch', 'SQL Server', 'Neo4j'),
  // UNI, Systems Engineering: Java/SQL/Bash coursework, Linux (CTIC UNI) and Scrum certs, Azure AI Fundamentals
  // (Microsoft and UNI), Predictive Analytics (UNI), GDSC UNI Head of Technology (strategy, mentoring),
  // HealthIA for the Microsoft hackathon (React, TypeScript)
  ...L('school:uni', 'Java', 'SQL', 'Bash', 'Linux', 'Scrum', 'Azure', 'Predictive analytics', 'Tech leadership', 'Mentoring',
    'React', 'TypeScript', 'Python'),
  // HYCU, AI major: model work in Python, fine-tuning and prompt engineering, predictive analytics, Databricks
  ...L('school:hycu', 'Python', 'Fine-tuning', 'Prompt engineering', 'Predictive analytics', 'Databricks', 'YOLO'),
  // places, in the order they happened: UNI and HYCU are one dual degree
  { from: 'school:uni', to: 'school:hycu' },
  { from: 'school:uni', to: 'role:kybalion' },
  { from: 'role:kybalion', to: 'role:yavendio' },
  { from: 'role:yavendio', to: 'role:attach' },
  { from: 'role:attach', to: 'role:alicorp' },
  // tool-to-tool relations
  ...L('skill:LangGraph', 'LangChain'),
  ...L('skill:RAG', 'Vector DBs'),
  ...L('skill:Pinecone', 'Vector DBs'),
  ...L('skill:Milvus', 'Vector DBs'),
  ...L('skill:MCP', 'Claude'),
  ...L('skill:Airflow', 'GCP'),
  ...L('skill:Neo4j', 'RAG'),
  ...L('skill:Go', 'Kubernetes'),
  ...L('skill:GKE', 'Kubernetes'),
  ...L('skill:AKS', 'Kubernetes'),
  ...L('skill:EKS', 'Kubernetes'),
  ...L('skill:Prompt engineering', 'Vertex AI'),
  ...L('skill:Bash', 'Linux'),
  ...L('skill:NoSQL', 'SQL'),
  ...L('skill:OpenCV', 'YOLO'),
  ...L('skill:PyTorch', 'YOLO'),
  ...L('skill:SQL Server', 'SQL'),
]

// Fail the build if a node has no edge or the graph splits into islands.
{
  const ids = new Set(graphNodes.map((n) => n.id))
  const adj = new Map<string, string[]>([...ids].map((id) => [id, []]))
  for (const e of graphEdges) {
    if (!ids.has(e.from) || !ids.has(e.to)) throw new Error(`skills.ts: edge to unknown node ${e.from} -> ${e.to}`)
    adj.get(e.from)!.push(e.to); adj.get(e.to)!.push(e.from)
  }
  const seen = new Set<string>(), stack = [graphNodes[0].id]
  while (stack.length) { const id = stack.pop()!; if (seen.has(id)) continue; seen.add(id); stack.push(...adj.get(id)!) }
  const loose = [...ids].filter((id) => !seen.has(id))
  if (loose.length) throw new Error(`skills.ts: not connected to the rest: ${loose.join(', ')}`)
}
