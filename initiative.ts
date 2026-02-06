export type Area = 
  | 'Offshore' 
  | 'Onshore' 
  | 'Digital/IT' 
  | 'Automação' 
  | 'Manutenção' 
  | 'Energia' 
  | 'SMS' 
  | 'Logística' 
  | 'Suprimentos' 
  | 'ESG' 
  | 'Corporativo';

// Fases principais do sistema de gestão
export type GestaoPhase = 
  | 'Funil de Ideias' 
  | 'Análise e Levantamento' 
  | 'Desenvolvimento';

// Sub-etapas do Funil de Ideias
export type FunilSubEtapa = 
  | 'Acenda sua Ideia'
  | 'Iniciativas Estratégicas'
  | 'Workshop de IA'
  | 'Formulário'
  | 'Agenda Digital'
  | 'Priorização e Mobilização de Recursos';

// Sub-etapas de Análise e Levantamento de Oportunidades
export type AnaliseSubEtapa = 
  | 'Levantamento de Oportunidades'
  | 'Análise de Viabilidade'
  | 'Análise de Abrangência'
  | 'Prototipação (se necessário)'
  | 'Estimativa de Esforço'
  | 'Validação de Benefícios';

// Sub-etapas de Desenvolvimento
export type DesenvolvimentoSubEtapa = 
  | 'Desenvolvimento TIC'
  | 'Trens Ágeis'
  | 'CERD'
  | 'Desenvolvimento SDA'
  | 'Desenvolvimento Local'
  | 'CAT Búzios';

// Áreas de desenvolvimento
export type DesenvolvimentoArea = 'TIC' | 'Búzios' | 'CENPES';

export type SubEtapa = FunilSubEtapa | AnaliseSubEtapa | DesenvolvimentoSubEtapa;

// Status mantido para compatibilidade
export type Status = 
  | 'Em Ideação' 
  | 'Em Análise' 
  | 'Aprovado' 
  | 'Em PoC' 
  | 'Em Piloto' 
  | 'Em Implantação' 
  | 'Implantado' 
  | 'Pausado' 
  | 'Cancelado';

export type PipelinePhase = 
  | 'Ideia' 
  | 'Estudo' 
  | 'PoC' 
  | 'Piloto' 
  | 'Scale' 
  | 'Operação';

export type UserRole = 'admin' | 'gestor' | 'colaborador' | 'visualizador';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Initiative {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  area: Area;
  status: Status;
  pipelinePhase: PipelinePhase;
  // Novas propriedades do sistema de gestão
  gestaoPhase: GestaoPhase;
  subEtapa: SubEtapa;
  desenvolvimentoArea?: DesenvolvimentoArea;
  sponsor: User;
  responsibles: User[];
  budgetCapex: number;
  budgetOpex: number;
  trlInitial: number;
  trlCurrent: number;
  roiExpected: number;
  riskScore: number;
  strategicUrgency: number;
  kpis: KPI[];
  risks: Risk[];
  benefits: Benefit[];
  milestones: Milestone[];
  dependencies: string[];
  createdAt: Date;
  updatedAt: Date;
  startDate?: Date;
  endDate?: Date;
  progress: number;
}

export interface KPI {
  id: string;
  name: string;
  target: number;
  current: number;
  unit: string;
}

export interface Risk {
  id: string;
  description: string;
  probability: 'baixa' | 'média' | 'alta';
  impact: 'baixo' | 'médio' | 'alto';
  mitigation: string;
}

export interface Benefit {
  id: string;
  description: string;
  type: 'financeiro' | 'operacional' | 'estratégico' | 'ambiental';
  quantified?: number;
}

export interface Milestone {
  id: string;
  title: string;
  date: Date;
  completed: boolean;
  description?: string;
}

export interface ChangeHistoryEntry {
  id: string;
  initiativeId: string;
  timestamp: Date;
  userId: string;
  userName: string;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  changeType: 'create' | 'update' | 'phase_change' | 'checklist' | 'approval';
}

export interface CapturedValue {
  id: string;
  initiativeId: string;
  type: 'financeiro' | 'operacional' | 'estratégico' | 'ambiental';
  description: string;
  expectedValue?: number;
  capturedValue?: number;
  capturedDate?: Date;
  evidenceUrl?: string;
  status: 'pendente' | 'em_validacao' | 'validado';
}

export interface GateApproval {
  id: string;
  initiativeId: string;
  fromPhase: PipelinePhase;
  toPhase: PipelinePhase;
  approvedBy?: User;
  approvedAt?: Date;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  checklistCompleted: boolean;
}

export interface Decision {
  id: string;
  initiativeId: string;
  date: Date;
  decision: string;
  rationale: string;
  decidedBy: User;
  gate?: PipelinePhase;
}

export interface Comment {
  id: string;
  initiativeId: string;
  author: User;
  content: string;
  createdAt: Date;
}

export interface Document {
  id: string;
  initiativeId: string;
  name: string;
  type: string;
  url: string;
  uploadedBy: User;
  uploadedAt: Date;
}

export interface PhaseChecklist {
  phase: PipelinePhase;
  items: ChecklistItem[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  required: boolean;
  completed: boolean;
}

// Configuração das fases e sub-etapas
export const gestaoPhaseConfig = {
  'Funil de Ideias': {
    color: 'bg-amber-500',
    textColor: 'text-amber-700',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-300',
    subEtapas: [
      'Acenda sua Ideia',
      'Iniciativas Estratégicas',
      'Workshop de IA',
      'Formulário',
      'Agenda Digital',
      'Priorização e Mobilização de Recursos'
    ] as FunilSubEtapa[]
  },
  'Análise e Levantamento': {
    color: 'bg-blue-500',
    textColor: 'text-blue-700',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-300',
    subEtapas: [
      'Levantamento de Oportunidades',
      'Análise de Viabilidade',
      'Análise de Abrangência',
      'Prototipação (se necessário)',
      'Estimativa de Esforço',
      'Validação de Benefícios'
    ] as AnaliseSubEtapa[]
  },
  'Desenvolvimento': {
    color: 'bg-emerald-500',
    textColor: 'text-emerald-700',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
    areas: {
      'TIC': ['Desenvolvimento TIC', 'Trens Ágeis', 'CERD'] as DesenvolvimentoSubEtapa[],
      'Búzios': ['Desenvolvimento SDA', 'Desenvolvimento Local'] as DesenvolvimentoSubEtapa[],
      'CENPES': ['CAT Búzios'] as DesenvolvimentoSubEtapa[]
    }
  }
};

export function calculateCompositeScore(initiative: Initiative): number {
  const trlWeight = 0.25;
  const roiWeight = 0.30;
  const riskWeight = 0.20;
  const urgencyWeight = 0.25;

  const trlScore = (initiative.trlCurrent / 9) * 100;
  const roiScore = Math.min(initiative.roiExpected, 100);
  const riskScore = (10 - initiative.riskScore) * 10;
  const urgencyScore = initiative.strategicUrgency * 10;

  return Math.round(
    trlScore * trlWeight +
    roiScore * roiWeight +
    riskScore * riskWeight +
    urgencyScore * urgencyWeight
  );
}

export function getStatusColor(status: Status): string {
  const colors: Record<Status, string> = {
    'Em Ideação': 'bg-status-ideation',
    'Em Análise': 'bg-status-analysis',
    'Aprovado': 'bg-status-approved',
    'Em PoC': 'bg-status-poc',
    'Em Piloto': 'bg-status-pilot',
    'Em Implantação': 'bg-status-implementation',
    'Implantado': 'bg-status-implemented',
    'Pausado': 'bg-status-paused',
    'Cancelado': 'bg-status-cancelled',
  };
  return colors[status];
}

export function getGestaoPhaseColor(phase: GestaoPhase): string {
  return gestaoPhaseConfig[phase].color;
}

export function getGestaoPhaseInfo(phase: GestaoPhase) {
  return gestaoPhaseConfig[phase];
}

export function getTRLColor(trl: number): string {
  if (trl <= 3) return 'text-trl-low';
  if (trl <= 6) return 'text-trl-medium';
  return 'text-trl-high';
}

export function getTRLBgColor(trl: number): string {
  if (trl <= 3) return 'bg-trl-low';
  if (trl <= 6) return 'bg-trl-medium';
  return 'bg-trl-high';
}
