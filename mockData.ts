import { 
  Initiative, 
  User, 
  Area, 
  Status, 
  PipelinePhase, 
  PhaseChecklist,
  GestaoPhase,
  SubEtapa,
  DesenvolvimentoArea
} from '@/types/initiative';

export const mockUsers: User[] = [
  { id: '1', name: 'Carlos Silva', email: 'carlos.silva@empresa.com', role: 'admin' },
  { id: '2', name: 'Maria Santos', email: 'maria.santos@empresa.com', role: 'gestor' },
  { id: '3', name: 'João Oliveira', email: 'joao.oliveira@empresa.com', role: 'colaborador' },
  { id: '4', name: 'Ana Costa', email: 'ana.costa@empresa.com', role: 'gestor' },
  { id: '5', name: 'Pedro Almeida', email: 'pedro.almeida@empresa.com', role: 'colaborador' },
];

export const areas: Area[] = [
  'Offshore', 'Onshore', 'Digital/IT', 'Automação', 'Manutenção',
  'Energia', 'SMS', 'Logística', 'Suprimentos', 'ESG', 'Corporativo'
];

export const statuses: Status[] = [
  'Em Ideação', 'Em Análise', 'Aprovado', 'Em PoC', 'Em Piloto',
  'Em Implantação', 'Implantado', 'Pausado', 'Cancelado'
];

export const pipelinePhases: PipelinePhase[] = [
  'Ideia', 'Estudo', 'PoC', 'Piloto', 'Scale', 'Operação'
];

export const gestaoPhases: GestaoPhase[] = [
  'Funil de Ideias',
  'Análise e Levantamento',
  'Desenvolvimento'
];

export const phaseChecklists: PhaseChecklist[] = [
  {
    phase: 'Ideia',
    items: [
      { id: '1', label: 'Descrição do problema/oportunidade', required: true, completed: false },
      { id: '2', label: 'Alinhamento estratégico documentado', required: true, completed: false },
      { id: '3', label: 'Sponsor identificado', required: true, completed: false },
      { id: '4', label: 'Estimativa inicial de benefícios', required: false, completed: false },
    ]
  },
  {
    phase: 'Estudo',
    items: [
      { id: '5', label: 'Análise de viabilidade técnica', required: true, completed: false },
      { id: '6', label: 'Análise de viabilidade econômica', required: true, completed: false },
      { id: '7', label: 'Mapeamento de riscos', required: true, completed: false },
      { id: '8', label: 'Benchmark de mercado', required: false, completed: false },
      { id: '9', label: 'Proposta de solução', required: true, completed: false },
    ]
  },
  {
    phase: 'PoC',
    items: [
      { id: '10', label: 'Escopo do PoC definido', required: true, completed: false },
      { id: '11', label: 'Critérios de sucesso estabelecidos', required: true, completed: false },
      { id: '12', label: 'Ambiente de teste preparado', required: true, completed: false },
      { id: '13', label: 'Resultados documentados', required: true, completed: false },
    ]
  },
  {
    phase: 'Piloto',
    items: [
      { id: '14', label: 'Plano de piloto aprovado', required: true, completed: false },
      { id: '15', label: 'Unidade piloto selecionada', required: true, completed: false },
      { id: '16', label: 'KPIs de acompanhamento definidos', required: true, completed: false },
      { id: '17', label: 'Usuários treinados', required: true, completed: false },
      { id: '18', label: 'Relatório de resultados', required: true, completed: false },
    ]
  },
  {
    phase: 'Scale',
    items: [
      { id: '19', label: 'Business case atualizado', required: true, completed: false },
      { id: '20', label: 'Plano de rollout aprovado', required: true, completed: false },
      { id: '21', label: 'Recursos alocados', required: true, completed: false },
      { id: '22', label: 'Cronograma de implantação', required: true, completed: false },
    ]
  },
  {
    phase: 'Operação',
    items: [
      { id: '23', label: 'Handover para operação concluído', required: true, completed: false },
      { id: '24', label: 'Documentação técnica finalizada', required: true, completed: false },
      { id: '25', label: 'SLA definido', required: true, completed: false },
      { id: '26', label: 'Benefícios realizados documentados', required: true, completed: false },
    ]
  },
];

export const mockInitiatives: Initiative[] = [
  {
    id: '1',
    title: 'Digital Twin para Plataformas Offshore',
    description: 'Implementação de gêmeos digitais para monitoramento em tempo real de plataformas de petróleo, permitindo simulações preditivas e otimização de operações.',
    objectives: [
      'Reduzir tempo de parada não programada em 30%',
      'Melhorar eficiência operacional em 15%',
      'Antecipar falhas de equipamentos críticos'
    ],
    area: 'Offshore',
    status: 'Em PoC',
    pipelinePhase: 'PoC',
    gestaoPhase: 'Análise e Levantamento',
    subEtapa: 'Prototipação (se necessário)',
    sponsor: mockUsers[1],
    responsibles: [mockUsers[2], mockUsers[4]],
    budgetCapex: 2500000,
    budgetOpex: 450000,
    trlInitial: 4,
    trlCurrent: 6,
    roiExpected: 85,
    riskScore: 4,
    strategicUrgency: 9,
    progress: 45,
    kpis: [
      { id: 'k1', name: 'Uptime', target: 99.5, current: 97.2, unit: '%' },
      { id: 'k2', name: 'Previsões corretas', target: 90, current: 78, unit: '%' },
    ],
    risks: [
      { id: 'r1', description: 'Conectividade limitada em ambiente offshore', probability: 'média', impact: 'alto', mitigation: 'Implementar edge computing' },
    ],
    benefits: [
      { id: 'b1', description: 'Redução de custos de manutenção', type: 'financeiro', quantified: 1200000 },
      { id: 'b2', description: 'Aumento de disponibilidade operacional', type: 'operacional' },
    ],
    milestones: [
      { id: 'm1', title: 'Kickoff do projeto', date: new Date('2024-01-15'), completed: true },
      { id: 'm2', title: 'Integração de sensores', date: new Date('2024-03-01'), completed: true },
      { id: 'm3', title: 'Modelo digital validado', date: new Date('2024-05-15'), completed: false },
      { id: 'm4', title: 'Go-live piloto', date: new Date('2024-07-01'), completed: false },
    ],
    dependencies: ['2'],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-04-20'),
    startDate: new Date('2024-01-15'),
    endDate: new Date('2024-09-30'),
  },
  {
    id: '2',
    title: 'Automação de Inspeção com Drones',
    description: 'Utilização de drones autônomos equipados com IA para inspeção de estruturas e dutos, reduzindo riscos e tempo de inspeção manual.',
    objectives: [
      'Reduzir tempo de inspeção em 60%',
      'Eliminar exposição de pessoas a riscos',
      'Aumentar frequência de inspeções'
    ],
    area: 'Automação',
    status: 'Em Piloto',
    pipelinePhase: 'Piloto',
    gestaoPhase: 'Desenvolvimento',
    subEtapa: 'Desenvolvimento SDA',
    desenvolvimentoArea: 'Búzios',
    sponsor: mockUsers[3],
    responsibles: [mockUsers[4]],
    budgetCapex: 1800000,
    budgetOpex: 320000,
    trlInitial: 5,
    trlCurrent: 7,
    roiExpected: 72,
    riskScore: 3,
    strategicUrgency: 8,
    progress: 68,
    kpis: [
      { id: 'k3', name: 'Área inspecionada/dia', target: 500, current: 420, unit: 'm²' },
      { id: 'k4', name: 'Detecção de anomalias', target: 95, current: 89, unit: '%' },
    ],
    risks: [
      { id: 'r2', description: 'Regulamentação de espaço aéreo', probability: 'baixa', impact: 'alto', mitigation: 'Coordenação com autoridades' },
    ],
    benefits: [
      { id: 'b3', description: 'Redução de acidentes', type: 'operacional' },
      { id: 'b4', description: 'Economia em scaffolding', type: 'financeiro', quantified: 800000 },
    ],
    milestones: [
      { id: 'm5', title: 'Seleção de fornecedor', date: new Date('2024-02-01'), completed: true },
      { id: 'm6', title: 'Treinamento de operadores', date: new Date('2024-03-15'), completed: true },
      { id: 'm7', title: 'Piloto em refiniaria', date: new Date('2024-05-01'), completed: true },
      { id: 'm8', title: 'Avaliação de resultados', date: new Date('2024-06-30'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-05-10'),
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-08-31'),
  },
  {
    id: '3',
    title: 'Plataforma de Analytics ESG',
    description: 'Desenvolvimento de plataforma centralizada para coleta, análise e reporte de indicadores ESG, com dashboards executivos e conformidade regulatória.',
    objectives: [
      'Centralizar dados ESG de todas as unidades',
      'Automatizar geração de relatórios GRI',
      'Monitorar metas de carbono em tempo real'
    ],
    area: 'ESG',
    status: 'Aprovado',
    pipelinePhase: 'Estudo',
    gestaoPhase: 'Análise e Levantamento',
    subEtapa: 'Análise de Viabilidade',
    sponsor: mockUsers[0],
    responsibles: [mockUsers[2], mockUsers[3]],
    budgetCapex: 900000,
    budgetOpex: 180000,
    trlInitial: 3,
    trlCurrent: 4,
    roiExpected: 45,
    riskScore: 5,
    strategicUrgency: 10,
    progress: 25,
    kpis: [
      { id: 'k5', name: 'Indicadores automatizados', target: 100, current: 35, unit: '%' },
    ],
    risks: [
      { id: 'r3', description: 'Qualidade dos dados legados', probability: 'alta', impact: 'médio', mitigation: 'Projeto de data quality' },
    ],
    benefits: [
      { id: 'b5', description: 'Conformidade regulatória', type: 'estratégico' },
      { id: 'b6', description: 'Redução de emissões', type: 'ambiental' },
    ],
    milestones: [
      { id: 'm9', title: 'Levantamento de requisitos', date: new Date('2024-04-01'), completed: true },
      { id: 'm10', title: 'Arquitetura definida', date: new Date('2024-05-15'), completed: false },
      { id: 'm11', title: 'MVP desenvolvido', date: new Date('2024-08-01'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-04-25'),
    startDate: new Date('2024-04-01'),
    endDate: new Date('2024-12-31'),
  },
  {
    id: '4',
    title: 'IA para Otimização Logística',
    description: 'Sistema de inteligência artificial para otimização de rotas e alocação de recursos logísticos, incluindo embarcações de apoio e helicópteros.',
    objectives: [
      'Reduzir custos logísticos em 20%',
      'Otimizar utilização de embarcações',
      'Diminuir tempo de espera em bases'
    ],
    area: 'Logística',
    status: 'Em Análise',
    pipelinePhase: 'Estudo',
    gestaoPhase: 'Análise e Levantamento',
    subEtapa: 'Levantamento de Oportunidades',
    sponsor: mockUsers[1],
    responsibles: [mockUsers[4]],
    budgetCapex: 1200000,
    budgetOpex: 240000,
    trlInitial: 3,
    trlCurrent: 4,
    roiExpected: 65,
    riskScore: 4,
    strategicUrgency: 7,
    progress: 15,
    kpis: [
      { id: 'k6', name: 'Economia logística', target: 20, current: 0, unit: '%' },
    ],
    risks: [
      { id: 'r4', description: 'Integração com sistemas legados', probability: 'média', impact: 'médio', mitigation: 'APIs de integração' },
    ],
    benefits: [
      { id: 'b7', description: 'Redução de custos operacionais', type: 'financeiro', quantified: 2000000 },
    ],
    milestones: [
      { id: 'm12', title: 'Análise de viabilidade', date: new Date('2024-05-01'), completed: false },
      { id: 'm13', title: 'Seleção de parceiro', date: new Date('2024-06-15'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2024-04-10'),
    updatedAt: new Date('2024-04-28'),
    startDate: new Date('2024-05-01'),
    endDate: new Date('2025-03-31'),
  },
  {
    id: '5',
    title: 'Manutenção Preditiva com Machine Learning',
    description: 'Implementação de modelos de machine learning para predição de falhas em equipamentos críticos, integrando dados de sensores IoT.',
    objectives: [
      'Prever falhas com 7 dias de antecedência',
      'Reduzir manutenções não programadas em 40%',
      'Otimizar estoque de peças'
    ],
    area: 'Manutenção',
    status: 'Implantado',
    pipelinePhase: 'Operação',
    gestaoPhase: 'Desenvolvimento',
    subEtapa: 'Desenvolvimento TIC',
    desenvolvimentoArea: 'TIC',
    sponsor: mockUsers[3],
    responsibles: [mockUsers[2]],
    budgetCapex: 1500000,
    budgetOpex: 280000,
    trlInitial: 6,
    trlCurrent: 9,
    roiExpected: 92,
    riskScore: 2,
    strategicUrgency: 8,
    progress: 100,
    kpis: [
      { id: 'k7', name: 'Acurácia de predição', target: 85, current: 88, unit: '%' },
      { id: 'k8', name: 'Redução de paradas', target: 40, current: 45, unit: '%' },
    ],
    risks: [],
    benefits: [
      { id: 'b8', description: 'Economia em manutenção', type: 'financeiro', quantified: 3500000 },
      { id: 'b9', description: 'Aumento de disponibilidade', type: 'operacional' },
    ],
    milestones: [
      { id: 'm14', title: 'Projeto concluído', date: new Date('2024-01-31'), completed: true },
      { id: 'm15', title: 'Handover operação', date: new Date('2024-02-15'), completed: true },
    ],
    dependencies: [],
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2024-02-15'),
    startDate: new Date('2023-06-01'),
    endDate: new Date('2024-02-15'),
  },
  {
    id: '6',
    title: 'Blockchain para Rastreabilidade de Suprimentos',
    description: 'Uso de blockchain para garantir rastreabilidade e autenticidade de materiais críticos na cadeia de suprimentos.',
    objectives: [
      'Rastrear 100% dos materiais críticos',
      'Reduzir fraudes em fornecedores',
      'Automatizar compliance'
    ],
    area: 'Suprimentos',
    status: 'Em Ideação',
    pipelinePhase: 'Ideia',
    gestaoPhase: 'Funil de Ideias',
    subEtapa: 'Acenda sua Ideia',
    sponsor: mockUsers[0],
    responsibles: [mockUsers[3]],
    budgetCapex: 800000,
    budgetOpex: 150000,
    trlInitial: 2,
    trlCurrent: 2,
    roiExpected: 35,
    riskScore: 6,
    strategicUrgency: 5,
    progress: 5,
    kpis: [],
    risks: [
      { id: 'r5', description: 'Adoção por fornecedores', probability: 'alta', impact: 'alto', mitigation: 'Programa de incentivos' },
    ],
    benefits: [
      { id: 'b10', description: 'Transparência na cadeia', type: 'estratégico' },
    ],
    milestones: [
      { id: 'm16', title: 'Estudo de viabilidade', date: new Date('2024-07-01'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2024-04-25'),
    updatedAt: new Date('2024-04-28'),
    startDate: new Date('2024-07-01'),
    endDate: new Date('2025-06-30'),
  },
  {
    id: '7',
    title: 'Realidade Aumentada para Treinamento SMS',
    description: 'Desenvolvimento de módulos de treinamento em realidade aumentada para procedimentos de segurança e emergência.',
    objectives: [
      'Treinar 100% das equipes operacionais',
      'Reduzir acidentes em 25%',
      'Melhorar retenção de conhecimento'
    ],
    area: 'SMS',
    status: 'Em Implantação',
    pipelinePhase: 'Scale',
    gestaoPhase: 'Desenvolvimento',
    subEtapa: 'Trens Ágeis',
    desenvolvimentoArea: 'TIC',
    sponsor: mockUsers[1],
    responsibles: [mockUsers[4], mockUsers[2]],
    budgetCapex: 600000,
    budgetOpex: 120000,
    trlInitial: 5,
    trlCurrent: 8,
    roiExpected: 55,
    riskScore: 3,
    strategicUrgency: 9,
    progress: 78,
    kpis: [
      { id: 'k9', name: 'Colaboradores treinados', target: 2500, current: 1890, unit: 'pessoas' },
      { id: 'k10', name: 'Score médio de avaliação', target: 85, current: 91, unit: '%' },
    ],
    risks: [],
    benefits: [
      { id: 'b11', description: 'Redução de acidentes', type: 'operacional' },
      { id: 'b12', description: 'Cultura de segurança', type: 'estratégico' },
    ],
    milestones: [
      { id: 'm17', title: 'Conteúdo desenvolvido', date: new Date('2024-02-28'), completed: true },
      { id: 'm18', title: 'Rollout fase 1', date: new Date('2024-04-15'), completed: true },
      { id: 'm19', title: 'Rollout fase 2', date: new Date('2024-06-30'), completed: false },
      { id: 'm20', title: 'Rollout completo', date: new Date('2024-08-31'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2023-11-01'),
    updatedAt: new Date('2024-05-05'),
    startDate: new Date('2023-11-15'),
    endDate: new Date('2024-08-31'),
  },
  {
    id: '8',
    title: 'Sistema de Gestão de Energia Renovável',
    description: 'Plataforma para gestão integrada de ativos de energia renovável, incluindo solar, eólica e hidrogênio verde.',
    objectives: [
      'Centralizar gestão de 100% dos ativos renováveis',
      'Otimizar geração e armazenamento',
      'Suportar metas de transição energética'
    ],
    area: 'Energia',
    status: 'Pausado',
    pipelinePhase: 'Estudo',
    gestaoPhase: 'Funil de Ideias',
    subEtapa: 'Priorização e Mobilização de Recursos',
    sponsor: mockUsers[3],
    responsibles: [mockUsers[2]],
    budgetCapex: 2000000,
    budgetOpex: 350000,
    trlInitial: 4,
    trlCurrent: 5,
    roiExpected: 60,
    riskScore: 5,
    strategicUrgency: 7,
    progress: 30,
    kpis: [],
    risks: [
      { id: 'r6', description: 'Dependência de regulação', probability: 'média', impact: 'alto', mitigation: 'Acompanhamento regulatório' },
    ],
    benefits: [
      { id: 'b13', description: 'Suporte à transição energética', type: 'estratégico' },
      { id: 'b14', description: 'Redução de emissões', type: 'ambiental' },
    ],
    milestones: [
      { id: 'm21', title: 'Análise de requisitos', date: new Date('2024-03-01'), completed: true },
      { id: 'm22', title: 'Projeto suspenso - aguardando definições', date: new Date('2024-04-15'), completed: true },
    ],
    dependencies: ['3'],
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-04-15'),
    startDate: new Date('2024-03-01'),
    endDate: new Date('2025-06-30'),
  },
  {
    id: '9',
    title: 'Chatbot de Atendimento ao Colaborador',
    description: 'Assistente virtual baseado em IA para suporte ao colaborador em questões de RH, TI e processos internos.',
    objectives: [
      'Reduzir tempo de atendimento em 50%',
      'Disponibilizar suporte 24/7',
      'Liberar equipe de RH para atividades estratégicas'
    ],
    area: 'Corporativo',
    status: 'Em Ideação',
    pipelinePhase: 'Ideia',
    gestaoPhase: 'Funil de Ideias',
    subEtapa: 'Workshop de IA',
    sponsor: mockUsers[0],
    responsibles: [mockUsers[3]],
    budgetCapex: 400000,
    budgetOpex: 80000,
    trlInitial: 3,
    trlCurrent: 3,
    roiExpected: 40,
    riskScore: 3,
    strategicUrgency: 6,
    progress: 10,
    kpis: [],
    risks: [
      { id: 'r7', description: 'Adoção pelos usuários', probability: 'média', impact: 'médio', mitigation: 'Campanha de engajamento' },
    ],
    benefits: [
      { id: 'b15', description: 'Melhoria da experiência do colaborador', type: 'operacional' },
    ],
    milestones: [
      { id: 'm23', title: 'Workshop de descoberta', date: new Date('2024-06-15'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2024-05-01'),
    updatedAt: new Date('2024-05-15'),
    startDate: new Date('2024-06-01'),
    endDate: new Date('2024-12-31'),
  },
  {
    id: '10',
    title: 'Sensor IoT para Monitoramento de Corrosão',
    description: 'Desenvolvimento de sensores inteligentes para monitoramento contínuo de corrosão em dutos e estruturas metálicas.',
    objectives: [
      'Detectar corrosão em estágio inicial',
      'Reduzir custos de manutenção corretiva',
      'Aumentar vida útil dos ativos'
    ],
    area: 'Manutenção',
    status: 'Em Análise',
    pipelinePhase: 'Estudo',
    gestaoPhase: 'Análise e Levantamento',
    subEtapa: 'Estimativa de Esforço',
    sponsor: mockUsers[1],
    responsibles: [mockUsers[2], mockUsers[4]],
    budgetCapex: 1100000,
    budgetOpex: 200000,
    trlInitial: 4,
    trlCurrent: 5,
    roiExpected: 70,
    riskScore: 4,
    strategicUrgency: 8,
    progress: 35,
    kpis: [
      { id: 'k11', name: 'Pontos monitorados', target: 500, current: 150, unit: 'sensores' },
    ],
    risks: [
      { id: 'r8', description: 'Durabilidade em ambiente agressivo', probability: 'média', impact: 'alto', mitigation: 'Testes em campo acelerados' },
    ],
    benefits: [
      { id: 'b16', description: 'Prevenção de vazamentos', type: 'operacional' },
      { id: 'b17', description: 'Redução de impacto ambiental', type: 'ambiental' },
    ],
    milestones: [
      { id: 'm24', title: 'Protótipo desenvolvido', date: new Date('2024-04-30'), completed: true },
      { id: 'm25', title: 'Testes de campo', date: new Date('2024-07-31'), completed: false },
    ],
    dependencies: [],
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-05-10'),
    startDate: new Date('2024-03-01'),
    endDate: new Date('2024-12-31'),
  },
];
