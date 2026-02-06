import { useMemo, useState } from 'react';
import { Initiative, GestaoPhase, gestaoPhaseConfig } from '@/types/initiative';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { 
  Lightbulb, 
  Search, 
  Code, 
  ChevronRight, 
  Users, 
  FileText, 
  Brain, 
  Calendar,
  Target,
  ClipboardCheck,
  TrendingDown,
  Wrench,
  Microscope,
  Calculator,
  CheckCircle,
  Layers,
  Monitor,
  Rocket,
  Building,
  Filter,
  ArrowDownRight
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface GestaoFunnelViewProps {
  initiatives: Initiative[];
  onInitiativeClick?: (initiative: Initiative) => void;
}

export function GestaoFunnelView({ initiatives, onInitiativeClick }: GestaoFunnelViewProps) {
  const [expandedPhase, setExpandedPhase] = useState<GestaoPhase | null>(null);

  const phaseData = useMemo(() => {
    const phases: Record<GestaoPhase, Initiative[]> = {
      'Funil de Ideias': [],
      'Análise e Levantamento': [],
      'Desenvolvimento': []
    };

    initiatives.forEach(i => {
      if (phases[i.gestaoPhase]) {
        phases[i.gestaoPhase].push(i);
      }
    });

    return phases;
  }, [initiatives]);

  const funilSubEtapas = [
    { name: 'Acenda sua Ideia', icon: Lightbulb },
    { name: 'Iniciativas Estratégicas', icon: Target },
    { name: 'Workshop de IA', icon: Brain },
    { name: 'Formulário', icon: FileText },
    { name: 'Agenda Digital', icon: Calendar },
    { name: 'Priorização e Mobilização de Recursos', icon: Users },
  ];

  const analiseSubEtapas = [
    { name: 'Levantamento de Oportunidades', icon: Search },
    { name: 'Análise de Viabilidade', icon: ClipboardCheck },
    { name: 'Análise de Abrangência', icon: Layers },
    { name: 'Prototipação (se necessário)', icon: Wrench },
    { name: 'Estimativa de Esforço', icon: Calculator },
    { name: 'Validação de Benefícios', icon: CheckCircle },
  ];

  const desenvolviAreaConfig = {
    'TIC': { 
      subEtapas: ['Desenvolvimento TIC', 'Trens Ágeis', 'CERD'],
      icon: Monitor
    },
    'Búzios': { 
      subEtapas: ['Desenvolvimento SDA', 'Desenvolvimento Local'],
      icon: Building
    },
    'CENPES': { 
      subEtapas: ['CAT Búzios'],
      icon: Microscope
    }
  };

  const totalInitiatives = initiatives.length;
  const phase1Count = phaseData['Funil de Ideias'].length;
  const phase2Count = phaseData['Análise e Levantamento'].length;
  const phase3Count = phaseData['Desenvolvimento'].length;

  // Calcular percentuais para mostrar a redução
  const phase1Percent = totalInitiatives > 0 ? (phase1Count / totalInitiatives) * 100 : 0;
  const phase2Percent = totalInitiatives > 0 ? (phase2Count / totalInitiatives) * 100 : 0;
  const phase3Percent = totalInitiatives > 0 ? (phase3Count / totalInitiatives) * 100 : 0;

  const getSubEtapaCount = (phase: GestaoPhase, subEtapa: string) => {
    return phaseData[phase].filter(init => init.subEtapa === subEtapa).length;
  };

  return (
    <div className="space-y-6">
      {/* Header com indicador de conversão */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <div>
            <h2 className="text-lg font-semibold text-foreground">Funil de Gestão do Portfólio</h2>
            <p className="text-sm text-muted-foreground">
              {totalInitiatives} iniciativas no portfólio • Taxa de conversão: {phase3Count > 0 ? Math.round((phase3Count / totalInitiatives) * 100) : 0}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <TrendingDown className="w-4 h-4" />
          <span>Redução natural por filtro de viabilidade</span>
        </div>
      </div>

      {/* Visualização Principal do Funil - Design Horizontal com Redução Clara */}
      <div className="relative bg-gradient-to-r from-muted/30 to-muted/10 rounded-2xl p-6 overflow-hidden">
        {/* Fundo com linhas de fluxo */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
          <defs>
            <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--warning))" />
              <stop offset="50%" stopColor="hsl(var(--info))" />
              <stop offset="100%" stopColor="hsl(var(--success))" />
            </linearGradient>
          </defs>
          <path 
            d="M0,50 Q200,20 400,60 T800,50" 
            fill="none" 
            stroke="url(#flowGradient)" 
            strokeWidth="3"
            strokeDasharray="10 5"
          />
          <path 
            d="M0,150 Q200,180 400,140 T800,150" 
            fill="none" 
            stroke="url(#flowGradient)" 
            strokeWidth="3"
            strokeDasharray="10 5"
          />
        </svg>

        <div className="relative grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-4 items-stretch">
          
          {/* FASE 1: Funil de Ideias */}
          <Card 
            className={cn(
              "border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer",
              expandedPhase === 'Funil de Ideias' && "ring-2 ring-amber-500"
            )}
            onClick={() => setExpandedPhase(expandedPhase === 'Funil de Ideias' ? null : 'Funil de Ideias')}
          >
            {/* Barra de proporção visual */}
            <div className="h-2 bg-amber-500 w-full" />
            
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-base text-amber-800 dark:text-amber-300">1. Funil de Ideias</CardTitle>
                    <p className="text-xs text-amber-600 dark:text-amber-400">Novas Oportunidades</p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Número Grande */}
              <div className="text-center py-3">
                <div className="text-5xl font-bold text-amber-600 dark:text-amber-400">{phase1Count}</div>
                <div className="text-sm text-amber-600/70 dark:text-amber-400/70">iniciativas</div>
                <div className="text-xs text-muted-foreground mt-1">{Math.round(phase1Percent)}% do total</div>
              </div>

              {/* Sub-etapas como lista compacta */}
              <div className="space-y-1.5">
                {funilSubEtapas.map((etapa) => {
                  const Icon = etapa.icon;
                  const count = getSubEtapaCount('Funil de Ideias', etapa.name);
                  return (
                    <Tooltip key={etapa.name}>
                      <TooltipTrigger asChild>
                        <div className="flex items-center justify-between py-1.5 px-2 rounded-md bg-white/50 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 transition-colors">
                          <div className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span className="text-xs text-foreground truncate max-w-[120px]">
                              {etapa.name.length > 20 ? etapa.name.substring(0, 20) + '...' : etapa.name}
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs h-5 bg-amber-200/50 dark:bg-amber-800/30 text-amber-700 dark:text-amber-300">
                            {count}
                          </Badge>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="font-medium">{etapa.name}</p>
                        <p className="text-xs text-muted-foreground">{count} iniciativas nesta etapa</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Seta de Transição 1→2 */}
          <div className="hidden lg:flex flex-col items-center justify-center gap-2 py-8">
            <div className="flex flex-col items-center">
              <ArrowDownRight className="w-6 h-6 text-muted-foreground rotate-[-45deg]" />
              <div className="text-xs text-muted-foreground text-center mt-1">
                <span className="font-medium text-amber-600 dark:text-amber-400">{phase1Count}</span>
                <span className="mx-1">→</span>
                <span className="font-medium text-blue-600 dark:text-blue-400">{phase2Count}</span>
              </div>
              {phase1Count > 0 && (
                <Badge variant="outline" className="mt-1 text-[10px]">
                  {Math.round((phase2Count / phase1Count) * 100) || 0}% passam
                </Badge>
              )}
            </div>
          </div>

          {/* FASE 2: Análise e Levantamento */}
          <Card 
            className={cn(
              "border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer",
              expandedPhase === 'Análise e Levantamento' && "ring-2 ring-blue-500"
            )}
            onClick={() => setExpandedPhase(expandedPhase === 'Análise e Levantamento' ? null : 'Análise e Levantamento')}
          >
            {/* Barra de proporção visual - mais curta que a anterior */}
            <div className="h-2 bg-blue-500" style={{ width: `${phase1Count > 0 ? (phase2Count / phase1Count) * 100 : 100}%` }} />
            
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <Search className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-base text-blue-800 dark:text-blue-300">2. Análise e Levantamento</CardTitle>
                    <p className="text-xs text-blue-600 dark:text-blue-400">De Oportunidades</p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Número Grande */}
              <div className="text-center py-3">
                <div className="text-5xl font-bold text-blue-600 dark:text-blue-400">{phase2Count}</div>
                <div className="text-sm text-blue-600/70 dark:text-blue-400/70">iniciativas</div>
                <div className="text-xs text-muted-foreground mt-1">{Math.round(phase2Percent)}% do total</div>
              </div>

              {/* Sub-etapas como lista compacta */}
              <div className="space-y-1.5">
                {analiseSubEtapas.map((etapa) => {
                  const Icon = etapa.icon;
                  const count = getSubEtapaCount('Análise e Levantamento', etapa.name);
                  return (
                    <Tooltip key={etapa.name}>
                      <TooltipTrigger asChild>
                        <div className="flex items-center justify-between py-1.5 px-2 rounded-md bg-white/50 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 transition-colors">
                          <div className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            <span className="text-xs text-foreground truncate max-w-[120px]">
                              {etapa.name.length > 20 ? etapa.name.substring(0, 20) + '...' : etapa.name}
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs h-5 bg-blue-200/50 dark:bg-blue-800/30 text-blue-700 dark:text-blue-300">
                            {count}
                          </Badge>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="font-medium">{etapa.name}</p>
                        <p className="text-xs text-muted-foreground">{count} iniciativas nesta etapa</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Seta de Transição 2→3 */}
          <div className="hidden lg:flex flex-col items-center justify-center gap-2 py-8">
            <div className="flex flex-col items-center">
              <ArrowDownRight className="w-6 h-6 text-muted-foreground rotate-[-45deg]" />
              <div className="text-xs text-muted-foreground text-center mt-1">
                <span className="font-medium text-blue-600 dark:text-blue-400">{phase2Count}</span>
                <span className="mx-1">→</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">{phase3Count}</span>
              </div>
              {phase2Count > 0 && (
                <Badge variant="outline" className="mt-1 text-[10px]">
                  {Math.round((phase3Count / phase2Count) * 100) || 0}% passam
                </Badge>
              )}
            </div>
          </div>

          {/* FASE 3: Desenvolvimento */}
          <Card 
            className={cn(
              "border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-800/10 overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer",
              expandedPhase === 'Desenvolvimento' && "ring-2 ring-emerald-500"
            )}
            onClick={() => setExpandedPhase(expandedPhase === 'Desenvolvimento' ? null : 'Desenvolvimento')}
          >
            {/* Barra de proporção visual - mais curta que as anteriores */}
            <div className="h-2 bg-emerald-500" style={{ width: `${phase1Count > 0 ? (phase3Count / phase1Count) * 100 : 100}%` }} />
            
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-500 rounded-lg">
                    <Code className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-base text-emerald-800 dark:text-emerald-300">3. Desenvolvimento</CardTitle>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">Acompanhamento</p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Número Grande */}
              <div className="text-center py-3">
                <div className="text-5xl font-bold text-emerald-600 dark:text-emerald-400">{phase3Count}</div>
                <div className="text-sm text-emerald-600/70 dark:text-emerald-400/70">iniciativas</div>
                <div className="text-xs text-muted-foreground mt-1">{Math.round(phase3Percent)}% do total</div>
              </div>

              {/* Áreas de Desenvolvimento */}
              <div className="space-y-2">
                {Object.entries(desenvolviAreaConfig).map(([area, config]) => {
                  const Icon = config.icon;
                  const areaInitiatives = phaseData['Desenvolvimento'].filter(
                    init => init.desenvolvimentoArea === area
                  );
                  return (
                    <div 
                      key={area}
                      className="flex items-center justify-between py-1.5 px-2 rounded-md bg-white/50 dark:bg-white/5"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-xs font-medium text-foreground">{area}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs h-5 bg-emerald-200/50 dark:bg-emerald-800/30 text-emerald-700 dark:text-emerald-300">
                        {areaInitiatives.length}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Indicador Visual de Funil - Barra de Progresso Comparativa */}
        <div className="mt-6 pt-4 border-t border-border/50">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Visualização da Conversão</span>
          </div>
          <div className="flex items-center gap-1 h-10">
            <Tooltip>
              <TooltipTrigger asChild>
                <div 
                  className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-l-lg flex items-center justify-center text-white text-sm font-bold transition-all hover:brightness-110 cursor-pointer"
                  style={{ width: `${phase1Percent}%`, minWidth: phase1Count > 0 ? '60px' : '0' }}
                >
                  {phase1Count > 0 && phase1Count}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Funil de Ideias: {phase1Count} iniciativas ({Math.round(phase1Percent)}%)</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div 
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-500 flex items-center justify-center text-white text-sm font-bold transition-all hover:brightness-110 cursor-pointer"
                  style={{ width: `${phase2Percent}%`, minWidth: phase2Count > 0 ? '60px' : '0' }}
                >
                  {phase2Count > 0 && phase2Count}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Análise e Levantamento: {phase2Count} iniciativas ({Math.round(phase2Percent)}%)</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div 
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-r-lg flex items-center justify-center text-white text-sm font-bold transition-all hover:brightness-110 cursor-pointer"
                  style={{ width: `${phase3Percent}%`, minWidth: phase3Count > 0 ? '60px' : '0' }}
                >
                  {phase3Count > 0 && phase3Count}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Desenvolvimento: {phase3Count} iniciativas ({Math.round(phase3Percent)}%)</p>
              </TooltipContent>
            </Tooltip>
          </div>
          
          {/* Legenda */}
          <div className="flex items-center justify-center gap-6 mt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-amber-500" />
              <span>Ideação</span>
            </div>
            <ChevronRight className="w-3 h-3" />
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-blue-500" />
              <span>Análise</span>
            </div>
            <ChevronRight className="w-3 h-3" />
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span>Desenvolvimento</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes da Fase Expandida */}
      {expandedPhase && (
        <Card className={cn(
          "animate-fade-in border-l-4",
          expandedPhase === 'Funil de Ideias' && "border-l-amber-500",
          expandedPhase === 'Análise e Levantamento' && "border-l-blue-500",
          expandedPhase === 'Desenvolvimento' && "border-l-emerald-500"
        )}>
          <CardHeader>
            <CardTitle className="text-lg">
              Iniciativas em {expandedPhase}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {phaseData[expandedPhase].length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Nenhuma iniciativa nesta fase
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {phaseData[expandedPhase].map((initiative) => (
                  <div
                    key={initiative.id}
                    onClick={() => onInitiativeClick?.(initiative)}
                    className={cn(
                      "p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md",
                      "bg-card hover:bg-accent/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-medium text-sm line-clamp-2">{initiative.title}</h4>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {initiative.subEtapa.split(' ').slice(0, 2).join(' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{initiative.area}</span>
                      <div className="flex items-center gap-1">
                        <span>Progresso:</span>
                        <span className="font-medium">{initiative.progress}%</span>
                      </div>
                    </div>
                    <Progress value={initiative.progress} className="h-1.5 mt-2" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
