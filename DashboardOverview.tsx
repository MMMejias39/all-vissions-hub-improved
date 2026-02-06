import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Initiative, calculateCompositeScore, getStatusColor, GestaoPhase } from '@/types/initiative';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { InitiativeDetailModal } from '@/components/portfolio/InitiativeDetailModal';
import { GestaoFunnelView } from '@/components/gestao/GestaoFunnelView';
import { GovernanceSummary } from '@/components/governance/GovernanceSummary';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Wallet, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Users,
  Calendar,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { pipelinePhases, areas, gestaoPhases, mockInitiatives } from '@/data/mockData';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardOverviewProps {
  initiatives: Initiative[];
}

export function DashboardOverview({ initiatives }: DashboardOverviewProps) {
  const navigate = useNavigate();
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleInitiativeClick = (initiative: Initiative) => {
    setSelectedInitiative(initiative);
    setModalOpen(true);
  };

  const metrics = useMemo(() => {
    const total = initiatives.length;
    const active = initiatives.filter(i => 
      !['Implantado', 'Cancelado', 'Pausado'].includes(i.status)
    ).length;
    const avgScore = Math.round(
      initiatives.reduce((sum, i) => sum + calculateCompositeScore(i), 0) / total
    );
    const totalCapex = initiatives.reduce((sum, i) => sum + i.budgetCapex, 0);
    const totalOpex = initiatives.reduce((sum, i) => sum + i.budgetOpex, 0);
    const highRisk = initiatives.filter(i => i.riskScore >= 7).length;
    const highRiskInitiatives = initiatives.filter(i => i.riskScore >= 7);
    const completed = initiatives.filter(i => i.status === 'Implantado').length;
    const completedInitiatives = initiatives.filter(i => i.status === 'Implantado');
    const avgProgress = Math.round(
      initiatives.reduce((sum, i) => sum + i.progress, 0) / total
    );
    const paused = initiatives.filter(i => i.status === 'Pausado').length;
    const cancelled = initiatives.filter(i => i.status === 'Cancelado').length;

    return { 
      total, active, avgScore, totalCapex, totalOpex, 
      highRisk, highRiskInitiatives, completed, completedInitiatives, 
      avgProgress, paused, cancelled 
    };
  }, [initiatives]);

  const byPhase = useMemo(() => {
    return pipelinePhases.map(phase => ({
      phase,
      count: initiatives.filter(i => i.pipelinePhase === phase).length,
      initiatives: initiatives.filter(i => i.pipelinePhase === phase),
    }));
  }, [initiatives]);

  const byArea = useMemo(() => {
    const counts: Record<string, { count: number; initiatives: Initiative[] }> = {};
    initiatives.forEach(i => {
      if (!counts[i.area]) {
        counts[i.area] = { count: 0, initiatives: [] };
      }
      counts[i.area].count++;
      counts[i.area].initiatives.push(i);
    });
    return Object.entries(counts)
      .map(([area, data]) => ({ area, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [initiatives]);

  const topInitiatives = useMemo(() => {
    return [...initiatives]
      .map(i => ({ ...i, score: calculateCompositeScore(i) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [initiatives]);

  const recentActivity = useMemo(() => {
    return [...initiatives]
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 5);
  }, [initiatives]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do portfólio de iniciativas</p>
        </div>
        <Badge variant="outline" className="text-sm">
          Última atualização: Hoje
        </Badge>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <HoverCard>
          <HoverCardTrigger asChild>
            <Card className="metric-card cursor-pointer hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold">{metrics.total}</p>
                  <p className="text-sm text-muted-foreground">Total Iniciativas</p>
                </div>
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
                  <LayoutDashboard className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-success">
                <ArrowUpRight className="w-3 h-3" />
                <span>{metrics.active} ativas</span>
              </div>
            </Card>
          </HoverCardTrigger>
          <HoverCardContent className="w-80">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5 text-primary" />
                <h4 className="font-semibold">Resumo das Iniciativas</h4>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 rounded bg-success/10">
                  <p className="font-medium text-success">{metrics.active}</p>
                  <p className="text-xs text-muted-foreground">Ativas</p>
                </div>
                <div className="p-2 rounded bg-info/10">
                  <p className="font-medium text-info">{metrics.completed}</p>
                  <p className="text-xs text-muted-foreground">Concluídas</p>
                </div>
                <div className="p-2 rounded bg-warning/10">
                  <p className="font-medium text-warning">{metrics.paused}</p>
                  <p className="text-xs text-muted-foreground">Pausadas</p>
                </div>
                <div className="p-2 rounded bg-destructive/10">
                  <p className="font-medium text-destructive">{metrics.cancelled}</p>
                  <p className="text-xs text-muted-foreground">Canceladas</p>
                </div>
              </div>
              <button 
                className="w-full text-xs text-primary hover:underline flex items-center justify-center gap-1"
                onClick={() => navigate('/portfolio')}
              >
                Ver portfólio completo <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </HoverCardContent>
        </HoverCard>

        <HoverCard>
          <HoverCardTrigger asChild>
            <Card className="metric-card cursor-pointer hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold">{metrics.avgScore}</p>
                  <p className="text-sm text-muted-foreground">Score Médio</p>
                </div>
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-success/10">
                  <Target className="w-6 h-6 text-success" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3" />
                <span>TRL + ROI + Risco + Urgência</span>
              </div>
            </Card>
          </HoverCardTrigger>
          <HoverCardContent className="w-80">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-success" />
                <h4 className="font-semibold">Composição do Score</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">TRL (Maturidade)</span>
                  <Badge variant="outline">25%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">ROI Esperado</span>
                  <Badge variant="outline">30%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Risco (invertido)</span>
                  <Badge variant="outline">20%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Urgência Estratégica</span>
                  <Badge variant="outline">25%</Badge>
                </div>
              </div>
              <div className="pt-2 border-t text-xs text-muted-foreground">
                Score máximo possível: 100 pontos
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>

        <HoverCard>
          <HoverCardTrigger asChild>
            <Card className="metric-card cursor-pointer hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold">
                    {(metrics.totalCapex / 1000000).toFixed(1)}M
                  </p>
                  <p className="text-sm text-muted-foreground">CAPEX Total</p>
                </div>
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-info/10">
                  <Wallet className="w-6 h-6 text-info" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                <span>OPEX: {(metrics.totalOpex / 1000000).toFixed(1)}M</span>
              </div>
            </Card>
          </HoverCardTrigger>
          <HoverCardContent className="w-80">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-info" />
                <h4 className="font-semibold">Visão Financeira</h4>
              </div>
              <div className="space-y-2">
                <div className="p-3 rounded bg-info/10">
                  <p className="text-xs text-muted-foreground">CAPEX Total</p>
                  <p className="text-xl font-bold text-info">
                    R$ {(metrics.totalCapex / 1000000).toFixed(2)}M
                  </p>
                </div>
                <div className="p-3 rounded bg-warning/10">
                  <p className="text-xs text-muted-foreground">OPEX Anual Total</p>
                  <p className="text-xl font-bold text-warning">
                    R$ {(metrics.totalOpex / 1000000).toFixed(2)}M
                  </p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                Média por iniciativa: R$ {(metrics.totalCapex / metrics.total / 1000000).toFixed(2)}M
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>

        <HoverCard>
          <HoverCardTrigger asChild>
            <Card className="metric-card cursor-pointer hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold">{metrics.avgProgress}%</p>
                  <p className="text-sm text-muted-foreground">Progresso Médio</p>
                </div>
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10">
                  <Zap className="w-6 h-6 text-accent-foreground" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-success">
                <CheckCircle2 className="w-3 h-3" />
                <span>{metrics.completed} concluídas</span>
              </div>
            </Card>
          </HoverCardTrigger>
          <HoverCardContent className="w-80">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent-foreground" />
                <h4 className="font-semibold">Progresso do Portfólio</h4>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progresso médio</span>
                  <span className="font-medium">{metrics.avgProgress}%</span>
                </div>
                <Progress value={metrics.avgProgress} className="h-3" />
              </div>
              {metrics.completedInitiatives.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Últimas concluídas:</p>
                  {metrics.completedInitiatives.slice(0, 2).map(init => (
                    <div 
                      key={init.id} 
                      className="text-xs p-2 rounded bg-success/10 cursor-pointer hover:bg-success/20"
                      onClick={() => handleInitiativeClick(init)}
                    >
                      <p className="font-medium truncate">{init.title}</p>
                      <p className="text-muted-foreground">{init.area}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>

      {/* Gestão do Portfólio - Funnel View */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Gestão do Portfólio Digital
          </CardTitle>
        </CardHeader>
        <CardContent>
          <GestaoFunnelView 
            initiatives={initiatives} 
            onInitiativeClick={handleInitiativeClick}
          />
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribuição por Fase</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {byPhase.map((item) => {
                const percentage = Math.round((item.count / metrics.total) * 100);
                return (
                  <HoverCard key={item.phase}>
                    <HoverCardTrigger asChild>
                      <div className="space-y-2 cursor-pointer hover:bg-muted/50 p-2 -mx-2 rounded-lg transition-colors">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{item.phase}</span>
                          <span className="text-muted-foreground">{item.count} ({percentage}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-72">
                      <div className="space-y-3">
                        <h4 className="font-semibold">Fase: {item.phase}</h4>
                        {item.initiatives.length > 0 ? (
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {item.initiatives.map(init => (
                              <div 
                                key={init.id} 
                                className="p-2 rounded bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
                                onClick={() => handleInitiativeClick(init)}
                              >
                                <p className="text-sm font-medium truncate">{init.title}</p>
                                <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                                  <span>{init.area}</span>
                                  <Badge variant="outline" className="text-[10px]">{init.progress}%</Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Nenhuma iniciativa nesta fase</p>
                        )}
                        <button 
                          className="w-full text-xs text-primary hover:underline flex items-center justify-center gap-1"
                          onClick={() => navigate('/pipeline')}
                        >
                          Ver pipeline completo <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* By Area */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Iniciativas por Área</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {byArea.map((item) => (
                <HoverCard key={item.area}>
                  <HoverCardTrigger asChild>
                    <div className="p-3 rounded-lg bg-muted/50 flex items-center justify-between cursor-pointer hover:bg-muted transition-colors">
                      <span className="text-sm font-medium truncate">{item.area}</span>
                      <Badge variant="secondary">{item.count}</Badge>
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-72">
                    <div className="space-y-3">
                      <h4 className="font-semibold">{item.area}</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {item.initiatives.map(init => (
                          <div 
                            key={init.id} 
                            className="p-2 rounded bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
                            onClick={() => handleInitiativeClick(init)}
                          >
                            <p className="text-sm font-medium truncate">{init.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge 
                                className={cn('text-[10px] text-primary-foreground', getStatusColor(init.status))}
                              >
                                {init.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{init.progress}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Governance Summary */}
        <GovernanceSummary initiatives={initiatives} />

        {/* Top Initiatives */}
        {/* Top Initiatives */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent-foreground" />
              Top Iniciativas por Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topInitiatives.map((initiative, index) => (
                <HoverCard key={initiative.id}>
                  <HoverCardTrigger asChild>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <div className={cn(
                        'flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm',
                        index === 0 ? 'bg-yellow-500/20 text-yellow-600' :
                        index === 1 ? 'bg-slate-400/20 text-slate-500' :
                        index === 2 ? 'bg-amber-600/20 text-amber-700' :
                        'bg-muted text-muted-foreground'
                      )}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{initiative.title}</p>
                        <p className="text-xs text-muted-foreground">{initiative.area}</p>
                      </div>
                      <Badge 
                        variant="outline"
                        className={cn(
                          'font-bold',
                          initiative.score >= 75 ? 'border-success text-success' :
                          initiative.score >= 50 ? 'border-warning text-warning' :
                          'border-destructive text-destructive'
                        )}
                      >
                        {initiative.score}
                      </Badge>
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80" onClick={() => handleInitiativeClick(initiative)}>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold">{initiative.title}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {initiative.description}
                        </p>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">TRL</p>
                          <p className="font-bold">{initiative.trlCurrent}/9</p>
                        </div>
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">ROI</p>
                          <p className="font-bold">{initiative.roiExpected}%</p>
                        </div>
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Risco</p>
                          <p className="font-bold">{initiative.riskScore}/10</p>
                        </div>
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Urgência</p>
                          <p className="font-bold">{initiative.strategicUrgency}/10</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Users className="w-3 h-3" />
                          Sponsor: {initiative.sponsor.name.split(' ')[0]}
                        </div>
                        <Badge className={cn('text-[10px] text-primary-foreground', getStatusColor(initiative.status))}>
                          {initiative.status}
                        </Badge>
                      </div>
                      <button className="w-full text-xs text-primary hover:underline">
                        Clique para ver detalhes completos
                      </button>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent-foreground" />
              Atividade Recente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((initiative) => (
                <HoverCard key={initiative.id}>
                  <HoverCardTrigger asChild>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{initiative.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            className={cn('text-[10px] text-primary-foreground', getStatusColor(initiative.status))}
                          >
                            {initiative.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(initiative.updatedAt, 'dd/MM/yyyy', { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                      <Progress value={initiative.progress} className="w-16 h-2" />
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80" onClick={() => handleInitiativeClick(initiative)}>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold">{initiative.title}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {initiative.description}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progresso</span>
                          <span className="font-medium">{initiative.progress}%</span>
                        </div>
                        <Progress value={initiative.progress} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs">
                            {format(initiative.updatedAt, "dd MMM yyyy", { locale: ptBR })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Target className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs">TRL {initiative.trlCurrent}/9</span>
                        </div>
                      </div>
                      {initiative.milestones.length > 0 && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground mb-1">Próximo marco:</p>
                          <p className="text-sm">
                            {initiative.milestones.find(m => !m.completed)?.title || 'Todos concluídos'}
                          </p>
                        </div>
                      )}
                      <button className="w-full text-xs text-primary hover:underline">
                        Clique para ver detalhes completos
                      </button>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Alert */}
      {metrics.highRisk > 0 && (
        <HoverCard>
          <HoverCardTrigger asChild>
            <Card className="border-warning/50 bg-warning/5 cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  <p className="text-sm">
                    <span className="font-medium">{metrics.highRisk} iniciativa{metrics.highRisk > 1 ? 's' : ''}</span>
                    {' '}com alto nível de risco requer{metrics.highRisk > 1 ? 'em' : ''} atenção.
                  </p>
                </div>
              </CardContent>
            </Card>
          </HoverCardTrigger>
          <HoverCardContent className="w-80">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <h4 className="font-semibold">Iniciativas de Alto Risco</h4>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {metrics.highRiskInitiatives.map(init => (
                  <div 
                    key={init.id} 
                    className="p-2 rounded bg-warning/10 cursor-pointer hover:bg-warning/20 transition-colors"
                    onClick={() => handleInitiativeClick(init)}
                  >
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-medium">{init.title}</p>
                      <Badge variant="destructive" className="text-[10px]">
                        Risco {init.riskScore}/10
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{init.area}</p>
                  </div>
                ))}
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      )}

      {/* Initiative Detail Modal */}
      <InitiativeDetailModal 
        initiative={selectedInitiative}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
