import { useMemo, useState } from 'react';
import { Initiative, PipelinePhase, getStatusColor } from '@/types/initiative';
import { pipelinePhases, phaseChecklists } from '@/data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Lightbulb, 
  Search, 
  FlaskConical, 
  Rocket, 
  TrendingUp, 
  CheckCircle2,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { InitiativeEditModal } from '@/components/initiative/InitiativeEditModal';

interface PipelineViewProps {
  initiatives: Initiative[];
}

const phaseIcons: Record<PipelinePhase, React.ComponentType<{ className?: string }>> = {
  'Ideia': Lightbulb,
  'Estudo': Search,
  'PoC': FlaskConical,
  'Piloto': Rocket,
  'Scale': TrendingUp,
  'Operação': CheckCircle2,
};

const phaseColors: Record<PipelinePhase, string> = {
  'Ideia': 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
  'Estudo': 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
  'PoC': 'from-amber-500/20 to-amber-600/20 border-amber-500/30',
  'Piloto': 'from-orange-500/20 to-orange-600/20 border-orange-500/30',
  'Scale': 'from-cyan-500/20 to-cyan-600/20 border-cyan-500/30',
  'Operação': 'from-green-500/20 to-green-600/20 border-green-500/30',
};

const phaseIconColors: Record<PipelinePhase, string> = {
  'Ideia': 'text-purple-500 bg-purple-500/10',
  'Estudo': 'text-blue-500 bg-blue-500/10',
  'PoC': 'text-amber-500 bg-amber-500/10',
  'Piloto': 'text-orange-500 bg-orange-500/10',
  'Scale': 'text-cyan-500 bg-cyan-500/10',
  'Operação': 'text-green-500 bg-green-500/10',
};

export function PipelineView({ initiatives }: PipelineViewProps) {
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const groupedByPhase = useMemo(() => {
    const groups: Record<PipelinePhase, Initiative[]> = {
      'Ideia': [],
      'Estudo': [],
      'PoC': [],
      'Piloto': [],
      'Scale': [],
      'Operação': [],
    };

    initiatives.forEach(initiative => {
      groups[initiative.pipelinePhase].push(initiative);
    });

    return groups;
  }, [initiatives]);

  const handleInitiativeClick = (initiative: Initiative) => {
    setSelectedInitiative(initiative);
    setEditModalOpen(true);
  };

  const conversionRates = useMemo(() => {
    const rates: Record<string, number> = {};
    for (let i = 0; i < pipelinePhases.length - 1; i++) {
      const current = groupedByPhase[pipelinePhases[i]].length;
      const next = groupedByPhase[pipelinePhases[i + 1]].length;
      const rate = current > 0 ? Math.round((next / current) * 100) : 0;
      rates[`${pipelinePhases[i]}-${pipelinePhases[i + 1]}`] = Math.min(rate, 100);
    }
    return rates;
  }, [groupedByPhase]);

  const totalByPhase = useMemo(() => {
    return pipelinePhases.map(phase => ({
      phase,
      count: groupedByPhase[phase].length,
    }));
  }, [groupedByPhase]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Funnel Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            Funil de Inovação
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between overflow-x-auto pb-4">
            {pipelinePhases.map((phase, index) => {
              const Icon = phaseIcons[phase];
              const count = groupedByPhase[phase].length;
              const isLast = index === pipelinePhases.length - 1;
              const conversionKey = !isLast ? `${phase}-${pipelinePhases[index + 1]}` : null;

              return (
                <div key={phase} className="flex items-center">
                  <div className="funnel-stage min-w-[120px]">
                    <div className={cn(
                      'flex items-center justify-center w-12 h-12 rounded-xl mb-2',
                      phaseIconColors[phase]
                    )}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="font-medium text-sm">{phase}</p>
                    <p className="text-2xl font-bold text-primary">{count}</p>
                    <p className="text-xs text-muted-foreground">
                      {count === 1 ? 'iniciativa' : 'iniciativas'}
                    </p>
                  </div>

                  {!isLast && (
                    <div className="flex flex-col items-center mx-2 min-w-[60px]">
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      <Badge variant="outline" className="mt-1 text-xs">
                        {conversionRates[conversionKey!]}%
                      </Badge>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Phase Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {pipelinePhases.map((phase) => {
          const Icon = phaseIcons[phase];
          const phaseInitiatives = groupedByPhase[phase];
          const checklist = phaseChecklists.find(c => c.phase === phase);

          return (
            <Card 
              key={phase} 
              className={cn(
                'bg-gradient-to-b border-2',
                phaseColors[phase]
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'flex items-center justify-center w-8 h-8 rounded-lg',
                      phaseIconColors[phase]
                    )}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <CardTitle className="text-sm">{phase}</CardTitle>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {phaseInitiatives.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {phaseInitiatives.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    Nenhuma iniciativa
                  </p>
                ) : (
                  phaseInitiatives.map((initiative) => (
                    <Tooltip key={initiative.id}>
                      <TooltipTrigger asChild>
                        <div 
                          className="p-3 rounded-lg bg-card hover:bg-muted/50 cursor-pointer transition-colors border border-border/50"
                          onClick={() => handleInitiativeClick(initiative)}
                        >
                          <p className="font-medium text-xs line-clamp-2 mb-2">
                            {initiative.title}
                          </p>
                          <div className="flex items-center justify-between">
                            <Badge 
                              variant="outline" 
                              className="text-[10px] px-1.5 py-0"
                            >
                              {initiative.area}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">
                              TRL {initiative.trlCurrent}
                            </span>
                          </div>
                          <Progress 
                            value={initiative.progress} 
                            className="h-1 mt-2" 
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="font-medium">{initiative.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {initiative.description}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {initiative.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            Progresso: {initiative.progress}%
                          </Badge>
                        </div>
                        <p className="text-xs text-primary mt-2">Clique para editar</p>
                      </TooltipContent>
                    </Tooltip>
                  ))
                )}

                {checklist && (
                  <div className="pt-3 border-t border-border/50">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">
                      Checklist do Gate
                    </p>
                    <div className="space-y-1">
                      {checklist.items.slice(0, 3).map((item) => (
                        <div 
                          key={item.id} 
                          className="flex items-center gap-1.5 text-[10px] text-muted-foreground"
                        >
                          <div className={cn(
                            'w-3 h-3 rounded-sm border flex items-center justify-center',
                            item.required ? 'border-primary' : 'border-muted-foreground/30'
                          )}>
                            {item.completed && <CheckCircle2 className="w-2 h-2 text-success" />}
                          </div>
                          <span className="line-clamp-1">{item.label}</span>
                        </div>
                      ))}
                      {checklist.items.length > 3 && (
                        <p className="text-[10px] text-muted-foreground">
                          +{checklist.items.length - 3} itens
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <InitiativeEditModal
        initiative={selectedInitiative}
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
      />
    </div>
  );
}
