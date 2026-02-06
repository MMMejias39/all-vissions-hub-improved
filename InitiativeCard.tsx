import { useMemo } from 'react';
import { Initiative, calculateCompositeScore, getStatusColor, gestaoPhaseConfig } from '@/types/initiative';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { TrendingUp, AlertTriangle, Target, Zap, Users, Lightbulb, Search, Code } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InitiativeCardProps {
  initiative: Initiative;
  onClick?: () => void;
}

export function InitiativeCard({ initiative, onClick }: InitiativeCardProps) {
  const score = useMemo(() => calculateCompositeScore(initiative), [initiative]);

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-success bg-success/10 border-success/30';
    if (score >= 50) return 'text-warning bg-warning/10 border-warning/30';
    return 'text-destructive bg-destructive/10 border-destructive/30';
  };

  const getTRLLabel = (trl: number) => {
    if (trl <= 3) return 'Conceito';
    if (trl <= 6) return 'Desenvolvimento';
    return 'Maduro';
  };

  return (
    <Card 
      className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:border-primary/30 animate-fade-in"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary transition-colors">
              {initiative.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge variant="outline" className="text-xs font-normal">
                {initiative.area}
              </Badge>
              <Badge 
                className={cn(
                  'text-xs text-primary-foreground',
                  getStatusColor(initiative.status)
                )}
              >
                {initiative.status}
              </Badge>
              <Tooltip>
                <TooltipTrigger>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      'text-xs',
                      gestaoPhaseConfig[initiative.gestaoPhase]?.textColor,
                      gestaoPhaseConfig[initiative.gestaoPhase]?.bgLight
                    )}
                  >
                    {initiative.gestaoPhase === 'Funil de Ideias' && <Lightbulb className="w-3 h-3 mr-1" />}
                    {initiative.gestaoPhase === 'Análise e Levantamento' && <Search className="w-3 h-3 mr-1" />}
                    {initiative.gestaoPhase === 'Desenvolvimento' && <Code className="w-3 h-3 mr-1" />}
                    {initiative.gestaoPhase}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-medium">Sub-etapa: {initiative.subEtapa}</p>
                  {initiative.desenvolvimentoArea && (
                    <p className="text-xs text-muted-foreground">Área: {initiative.desenvolvimentoArea}</p>
                  )}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
          
          <Tooltip>
            <TooltipTrigger>
              <div className={cn(
                'flex flex-col items-center justify-center w-14 h-14 rounded-xl border-2 font-bold',
                getScoreColor(score)
              )}>
                <span className="text-lg">{score}</span>
                <span className="text-[10px] uppercase tracking-wide opacity-80">Score</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium">Score Composto</p>
              <p className="text-xs text-muted-foreground">TRL + ROI + Risco + Urgência</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {initiative.description}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-info/10">
                  <Target className="w-4 h-4 text-info" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">TRL</p>
                  <p className="font-medium">{initiative.trlCurrent}/9</p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Technology Readiness Level: {getTRLLabel(initiative.trlCurrent)}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-success/10">
                  <TrendingUp className="w-4 h-4 text-success" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">ROI</p>
                  <p className="font-medium">{initiative.roiExpected}%</p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>ROI Esperado</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-warning/10">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Risco</p>
                  <p className="font-medium">{initiative.riskScore}/10</p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>Nível de Risco</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-accent/10">
                  <Zap className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Urgência</p>
                  <p className="font-medium">{initiative.strategicUrgency}/10</p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>Urgência Estratégica</TooltipContent>
          </Tooltip>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progresso</span>
            <span className="font-medium">{initiative.progress}%</span>
          </div>
          <Progress value={initiative.progress} className="h-2" />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {initiative.responsibles.length + 1} envolvidos
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            Sponsor: {initiative.sponsor.name.split(' ')[0]}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
