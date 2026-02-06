import { useMemo, useState } from 'react';
import { format, differenceInDays, isAfter, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Initiative, Milestone } from '@/types/initiative';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Target,
  BarChart3,
  Search,
  LayoutGrid,
  List,
  Milestone as MilestoneIcon,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { areas } from '@/data/mockData';
import { InitiativeExecutionCard } from './InitiativeExecutionCard';

interface ExecutionViewProps {
  initiatives: Initiative[];
}

export function ExecutionView({ initiatives }: ExecutionViewProps) {
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [sortBy, setSortBy] = useState<'progress' | 'date' | 'name'>('date');

  const filteredInitiatives = useMemo(() => {
    return initiatives.filter(i => {
      if (areaFilter !== 'all' && i.area !== areaFilter) return false;
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      if (searchQuery && !i.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return i.status !== 'Cancelado' && i.status !== 'Implantado';
    });
  }, [initiatives, areaFilter, statusFilter, searchQuery]);

  const timelineData = useMemo(() => {
    const now = new Date();

    return filteredInitiatives
      .filter(i => i.startDate && i.endDate)
      .map(initiative => {
        const start = initiative.startDate!;
        const end = initiative.endDate!;
        const totalDays = differenceInDays(end, start);
        const elapsedDays = differenceInDays(now, start);
        const timeProgress = Math.max(0, Math.min(100, (elapsedDays / totalDays) * 100));
        const isDelayed = initiative.progress < timeProgress - 10;
        const isAhead = initiative.progress > timeProgress + 10;

        return {
          ...initiative,
          totalDays,
          elapsedDays,
          timeProgress,
          isDelayed,
          isAhead,
          upcomingMilestones: initiative.milestones
            .filter(m => !m.completed && isAfter(m.date, now))
            .sort((a, b) => a.date.getTime() - b.date.getTime())
            .slice(0, 3),
        };
      })
      .sort((a, b) => {
        if (sortBy === 'progress') return b.progress - a.progress;
        if (sortBy === 'name') return a.title.localeCompare(b.title);
        return a.endDate!.getTime() - b.endDate!.getTime();
      });
  }, [filteredInitiatives, sortBy]);

  const kpis = useMemo(() => {
    const activeCount = filteredInitiatives.length;
    const onTrack = timelineData.filter(i => !i.isDelayed && !i.isAhead).length;
    const delayed = timelineData.filter(i => i.isDelayed).length;
    const avgProgress = Math.round(
      filteredInitiatives.reduce((sum, i) => sum + i.progress, 0) / activeCount || 0
    );
    const totalMilestones = filteredInitiatives.reduce((sum, i) => sum + i.milestones.length, 0);
    const completedMilestones = filteredInitiatives.reduce(
      (sum, i) => sum + i.milestones.filter(m => m.completed).length,
      0
    );

    return { activeCount, onTrack, delayed, avgProgress, totalMilestones, completedMilestones };
  }, [filteredInitiatives, timelineData]);

  const upcomingMilestones = useMemo(() => {
    const now = new Date();
    const allMilestones: Array<{ initiative: Initiative; milestone: Milestone }> = [];

    filteredInitiatives.forEach(initiative => {
      initiative.milestones
        .filter(m => !m.completed && isAfter(m.date, now))
        .forEach(milestone => {
          allMilestones.push({ initiative, milestone });
        });
    });

    return allMilestones
      .sort((a, b) => a.milestone.date.getTime() - b.milestone.date.getTime())
      .slice(0, 8);
  }, [filteredInitiatives]);

  const uniqueStatuses = useMemo(() => {
    const statuses = new Set(initiatives.map(i => i.status));
    return Array.from(statuses).filter(s => s !== 'Cancelado' && s !== 'Implantado');
  }, [initiatives]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="metric-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{kpis.activeCount}</p>
              <p className="text-xs text-muted-foreground">Em Execução</p>
            </div>
          </div>
        </Card>

        <Card className="metric-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/10">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{kpis.onTrack}</p>
              <p className="text-xs text-muted-foreground">No Prazo</p>
            </div>
          </div>
        </Card>

        <Card className="metric-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500/10">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{kpis.delayed}</p>
              <p className="text-xs text-muted-foreground">Atrasados</p>
            </div>
          </div>
        </Card>

        <Card className="metric-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10">
              <BarChart3 className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{kpis.avgProgress}%</p>
              <p className="text-xs text-muted-foreground">Progresso Médio</p>
            </div>
          </div>
        </Card>

        <Card className="metric-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-500/10">
              <MilestoneIcon className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {kpis.completedMilestones}/{kpis.totalMilestones}
              </p>
              <p className="text-xs text-muted-foreground">Marcos</p>
            </div>
          </div>
        </Card>

        <Card className="metric-card">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-cyan-500/10">
              <TrendingUp className="w-5 h-5 text-cyan-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {Math.round((kpis.completedMilestones / kpis.totalMilestones) * 100 || 0)}%
              </p>
              <p className="text-xs text-muted-foreground">Taxa Conclusão</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar iniciativa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select value={areaFilter} onValueChange={setAreaFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Áreas</SelectItem>
                {areas.map((area) => (
                  <SelectItem key={area} value={area}>{area}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                {uniqueStatuses.map((status) => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Por Data</SelectItem>
                <SelectItem value="progress">Por Progresso</SelectItem>
                <SelectItem value="name">Por Nome</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1 bg-muted rounded-lg p-1 ml-auto">
              <Button
                variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setViewMode('cards')}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            <Badge variant="secondary">
              {timelineData.length} iniciativas
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Initiative Cards */}
        <div className="lg:col-span-2 space-y-4">
          {timelineData.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  Nenhuma iniciativa encontrada com os filtros selecionados.
                </p>
              </CardContent>
            </Card>
          ) : (
            timelineData.map((initiative) => (
              <InitiativeExecutionCard
                key={initiative.id}
                initiative={initiative}
                timeProgress={initiative.timeProgress}
                isDelayed={initiative.isDelayed}
                isAhead={initiative.isAhead}
              />
            ))
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Milestones */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MilestoneIcon className="w-4 h-4 text-primary" />
                Próximos Marcos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingMilestones.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum marco próximo
                  </p>
                ) : (
                  upcomingMilestones.map(({ initiative, milestone }) => {
                    const daysUntil = differenceInDays(milestone.date, new Date());
                    const isUrgent = daysUntil <= 7;

                    return (
                      <div 
                        key={milestone.id}
                        className={cn(
                          'p-3 rounded-lg border',
                          isUrgent ? 'border-amber-500/50 bg-amber-500/5' : 'border-border'
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            'flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold',
                            isUrgent ? 'bg-amber-500/20 text-amber-500' : 'bg-primary/10 text-primary'
                          )}>
                            {format(milestone.date, 'dd')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm line-clamp-1">
                              {milestone.title}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {initiative.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {daysUntil === 0 ? 'Hoje' : daysUntil === 1 ? 'Amanhã' : `Em ${daysUntil} dias`}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Status Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Status Semanal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Concluídos esta semana</span>
                  </div>
                  <span className="font-bold text-green-500">3</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/10">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="text-sm">Em andamento</span>
                  </div>
                  <span className="font-bold text-blue-500">{kpis.activeCount}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-500/10">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="text-sm">Requerem atenção</span>
                  </div>
                  <span className="font-bold text-amber-500">{kpis.delayed}</span>
                </div>
              </div>

              <Button variant="outline" className="w-full mt-4">
                Gerar Relatório Semanal
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Calendar className="w-4 h-4" />
                Ver Calendário
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <BarChart3 className="w-4 h-4" />
                Exportar Relatório
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
