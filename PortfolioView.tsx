import { useMemo, useState } from 'react';
import { Initiative, Area, Status, calculateCompositeScore, GestaoPhase, gestaoPhaseConfig } from '@/types/initiative';
import { InitiativeCard } from './InitiativeCard';
import { InitiativeDetailModal } from './InitiativeDetailModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { areas, statuses, gestaoPhases } from '@/data/mockData';
import { 
  Filter, 
  SortAsc, 
  SortDesc, 
  LayoutGrid, 
  List, 
  Search,
  X,
  ChevronRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGlobalSearch } from '@/hooks/useGlobalSearch';

interface PortfolioViewProps {
  initiatives: Initiative[];
}

type SortOption = 'score' | 'trl' | 'roi' | 'risk' | 'urgency' | 'progress' | 'title' | 'area';

export function PortfolioView({ initiatives }: PortfolioViewProps) {
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [gestaoPhaseFilter, setGestaoPhaseFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('score');
  const [sortDesc, setSortDesc] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const { searchQuery } = useGlobalSearch();

  const handleCardClick = (initiative: Initiative) => {
    setSelectedInitiative(initiative);
    setModalOpen(true);
  };

  const clearFilters = () => {
    setAreaFilter('all');
    setStatusFilter('all');
    setGestaoPhaseFilter('all');
    setLocalSearch('');
  };

  const hasActiveFilters = areaFilter !== 'all' || statusFilter !== 'all' || gestaoPhaseFilter !== 'all' || localSearch !== '';

  const filteredAndSorted = useMemo(() => {
    let result = [...initiatives];

    // Apply global search filter
    const query = (searchQuery || localSearch).toLowerCase();
    if (query) {
      result = result.filter(i => 
        i.title.toLowerCase().includes(query) ||
        i.description.toLowerCase().includes(query) ||
        i.area.toLowerCase().includes(query) ||
        i.status.toLowerCase().includes(query) ||
        i.gestaoPhase.toLowerCase().includes(query) ||
        i.subEtapa.toLowerCase().includes(query) ||
        i.sponsor?.name?.toLowerCase().includes(query) ||
        (i.responsibles && i.responsibles.length > 0 && i.responsibles.some(r => r.name?.toLowerCase().includes(query)))
      );
    }

    if (areaFilter !== 'all') {
      result = result.filter(i => i.area === areaFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(i => i.status === statusFilter);
    }
    if (gestaoPhaseFilter !== 'all') {
      result = result.filter(i => i.gestaoPhase === gestaoPhaseFilter);
    }

    result.sort((a, b) => {
      let valueA: number | string, valueB: number | string;
      switch (sortBy) {
        case 'score':
          valueA = calculateCompositeScore(a);
          valueB = calculateCompositeScore(b);
          break;
        case 'trl':
          valueA = a.trlCurrent;
          valueB = b.trlCurrent;
          break;
        case 'roi':
          valueA = a.roiExpected;
          valueB = b.roiExpected;
          break;
        case 'risk':
          valueA = a.riskScore;
          valueB = b.riskScore;
          break;
        case 'urgency':
          valueA = a.strategicUrgency;
          valueB = b.strategicUrgency;
          break;
        case 'progress':
          valueA = a.progress;
          valueB = b.progress;
          break;
        case 'title':
          valueA = a.title.toLowerCase();
          valueB = b.title.toLowerCase();
          break;
        case 'area':
          valueA = a.area;
          valueB = b.area;
          break;
        default:
          return 0;
      }
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        return sortDesc ? valueB.localeCompare(valueA) : valueA.localeCompare(valueB);
      }
      return sortDesc ? (valueB as number) - (valueA as number) : (valueA as number) - (valueB as number);
    });

    return result;
  }, [initiatives, areaFilter, statusFilter, gestaoPhaseFilter, sortBy, sortDesc, searchQuery, localSearch]);

  const getPhaseColor = (phase: GestaoPhase) => {
    const colors: Record<GestaoPhase, string> = {
      'Funil de Ideias': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
      'Análise e Levantamento': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      'Desenvolvimento': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
    };
    return colors[phase];
  };

  const getStatusColor = (status: Status) => {
    if (['Implantado'].includes(status)) return 'bg-success/10 text-success';
    if (['Cancelado'].includes(status)) return 'bg-destructive/10 text-destructive';
    if (['Pausado'].includes(status)) return 'bg-muted text-muted-foreground';
    return 'bg-primary/10 text-primary';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portfólio de Iniciativas</h1>
          <p className="text-muted-foreground">Gerencie e acompanhe todas as iniciativas do portfólio</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {filteredAndSorted.length} de {initiatives.length} iniciativas
        </Badge>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros e Busca
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                title="Visualização Grade"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                title="Visualização Tabela"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título, descrição, área, responsável..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="pl-10"
            />
            {localSearch && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                onClick={() => setLocalSearch('')}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={gestaoPhaseFilter} onValueChange={(value) => setGestaoPhaseFilter(value)}>
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Fase de Gestão" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={4}>
                <SelectItem value="all">Todas as Fases</SelectItem>
                {gestaoPhases.map((phase) => (
                  <SelectItem key={phase} value={phase}>{phase}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={areaFilter} onValueChange={(value) => setAreaFilter(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Área" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={4}>
                <SelectItem value="all">Todas as Áreas</SelectItem>
                {areas.map((area) => (
                  <SelectItem key={area} value={area}>{area}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={4}>
                <SelectItem value="all">Todos os Status</SelectItem>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score">Score Composto</SelectItem>
                <SelectItem value="title">Título</SelectItem>
                <SelectItem value="area">Área</SelectItem>
                <SelectItem value="trl">TRL</SelectItem>
                <SelectItem value="roi">ROI Esperado</SelectItem>
                <SelectItem value="risk">Risco</SelectItem>
                <SelectItem value="urgency">Urgência</SelectItem>
                <SelectItem value="progress">Progresso</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortDesc(!sortDesc)}
              title={sortDesc ? 'Ordem Decrescente' : 'Ordem Crescente'}
            >
              {sortDesc ? <SortDesc className="w-4 h-4" /> : <SortAsc className="w-4 h-4" />}
            </Button>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                <X className="w-4 h-4 mr-1" />
                Limpar filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table View */}
      {viewMode === 'list' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">Iniciativa</TableHead>
                  <TableHead>Fase</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Score</TableHead>
                  <TableHead className="text-center">TRL</TableHead>
                  <TableHead className="text-center">Risco</TableHead>
                  <TableHead>Progresso</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSorted.map((initiative) => {
                  const score = calculateCompositeScore(initiative);
                  return (
                    <TableRow 
                      key={initiative.id} 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleCardClick(initiative)}
                    >
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium line-clamp-1">{initiative.title}</span>
                          <span className="text-xs text-muted-foreground line-clamp-1">{initiative.subEtapa}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={cn("text-xs", getPhaseColor(initiative.gestaoPhase))}>
                          {initiative.gestaoPhase.split(' ')[0]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{initiative.area}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={cn("text-xs", getStatusColor(initiative.status))}>
                          {initiative.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={score >= 70 ? "default" : score >= 50 ? "secondary" : "outline"}>
                          {score}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn(
                          "font-medium",
                          initiative.trlCurrent <= 3 && "text-destructive",
                          initiative.trlCurrent > 3 && initiative.trlCurrent <= 6 && "text-warning",
                          initiative.trlCurrent > 6 && "text-success"
                        )}>
                          {initiative.trlCurrent}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          {initiative.riskScore >= 7 && <AlertTriangle className="w-3 h-3 text-destructive" />}
                          <span className={cn(
                            "font-medium",
                            initiative.riskScore >= 7 && "text-destructive",
                            initiative.riskScore >= 4 && initiative.riskScore < 7 && "text-warning",
                            initiative.riskScore < 4 && "text-success"
                          )}>
                            {initiative.riskScore}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[100px]">
                          <Progress value={initiative.progress} className="h-2 flex-1" />
                          <span className="text-xs text-muted-foreground w-8">{initiative.progress}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSorted.map((initiative, index) => (
            <div 
              key={initiative.id} 
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <InitiativeCard 
                initiative={initiative} 
                onClick={() => handleCardClick(initiative)}
              />
            </div>
          ))}
        </div>
      )}

      {filteredAndSorted.length === 0 && (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-3">
            <Search className="w-12 h-12 text-muted-foreground/50" />
            <div>
              <p className="font-medium text-foreground">Nenhuma iniciativa encontrada</p>
              <p className="text-sm text-muted-foreground mt-1">
                Tente ajustar os filtros ou termos de busca
              </p>
            </div>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpar filtros
              </Button>
            )}
          </div>
        </Card>
      )}

      <InitiativeDetailModal 
        initiative={selectedInitiative}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
