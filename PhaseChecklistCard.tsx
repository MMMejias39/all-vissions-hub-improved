import { useState, useMemo } from 'react';
import { Initiative, PipelinePhase, ChecklistItem } from '@/types/initiative';
import { phaseChecklists, pipelinePhases } from '@/data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileCheck,
  Lock,
  Unlock,
  ChevronDown,
  ChevronUp,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface PhaseChecklistCardProps {
  initiative: Initiative;
  onAdvancePhase?: (initiative: Initiative, toPhase: PipelinePhase) => void;
  compact?: boolean;
}

export function PhaseChecklistCard({ initiative, onAdvancePhase, compact = false }: PhaseChecklistCardProps) {
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({});
  const [isExpanded, setIsExpanded] = useState(!compact);

  const currentPhaseChecklist = useMemo(() => {
    return phaseChecklists.find((c) => c.phase === initiative.pipelinePhase) || null;
  }, [initiative.pipelinePhase]);

  const currentPhaseIndex = useMemo(() => {
    return pipelinePhases.indexOf(initiative.pipelinePhase);
  }, [initiative.pipelinePhase]);

  const nextPhase = useMemo(() => {
    return currentPhaseIndex < pipelinePhases.length - 1 
      ? pipelinePhases[currentPhaseIndex + 1] 
      : null;
  }, [currentPhaseIndex]);

  const checklistProgress = useMemo(() => {
    if (!currentPhaseChecklist) return { completed: 0, required: 0, requiredCompleted: 0, total: 0, canAdvance: false, percentage: 0 };
    
    const completed = currentPhaseChecklist.items.filter(
      (item) => checklistState[item.id] ?? item.completed
    ).length;
    const required = currentPhaseChecklist.items.filter((item) => item.required).length;
    const requiredCompleted = currentPhaseChecklist.items.filter(
      (item) => item.required && (checklistState[item.id] ?? item.completed)
    ).length;
    
    return {
      completed,
      required,
      requiredCompleted,
      total: currentPhaseChecklist.items.length,
      canAdvance: requiredCompleted === required,
      percentage: currentPhaseChecklist.items.length > 0 ? Math.round((completed / currentPhaseChecklist.items.length) * 100) : 0,
    };
  }, [currentPhaseChecklist, checklistState]);

  const handleChecklistChange = (itemId: string, checked: boolean) => {
    setChecklistState((prev) => ({
      ...prev,
      [itemId]: checked,
    }));
    
    const item = currentPhaseChecklist?.items.find((i) => i.id === itemId);
    if (item) {
      toast.success(
        checked 
          ? `"${item.label}" marcado como concluído`
          : `"${item.label}" desmarcado`
      );
    }
  };

  const handleAdvancePhase = () => {
    if (!checklistProgress.canAdvance) {
      toast.error('Complete todos os itens obrigatórios antes de avançar');
      return;
    }
    
    if (nextPhase && onAdvancePhase) {
      onAdvancePhase(initiative, nextPhase);
      toast.success(`Iniciativa avançada para fase: ${nextPhase}`, {
        description: 'Gate aprovado com sucesso!',
      });
    }
  };

  if (!currentPhaseChecklist) return null;

  return (
    <Card className={cn(
      "border-2 transition-all",
      checklistProgress.canAdvance 
        ? "border-green-500/30 bg-green-500/5" 
        : "border-amber-500/30 bg-amber-500/5"
    )}>
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className={cn(
                "w-5 h-5",
                checklistProgress.canAdvance ? "text-green-500" : "text-amber-500"
              )} />
              <span>Checklist de Governança</span>
              <Badge variant="outline" className="ml-2">
                {initiative.pipelinePhase}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Progress 
                  value={checklistProgress.percentage} 
                  className={cn(
                    "w-20 h-2",
                    checklistProgress.canAdvance ? "[&>div]:bg-green-500" : "[&>div]:bg-amber-500"
                  )}
                />
                <span className="text-sm font-medium">
                  {checklistProgress.percentage}%
                </span>
              </div>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
          
          {/* Status Summary */}
          <div className="flex items-center gap-2 mt-2">
            {checklistProgress.canAdvance ? (
              <>
                <Unlock className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-600 font-medium">
                  Pronto para avançar para {nextPhase || 'conclusão'}
                </span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-amber-500" />
                <span className="text-sm text-amber-600">
                  {checklistProgress.required - checklistProgress.requiredCompleted} item(s) obrigatório(s) pendente(s)
                </span>
              </>
            )}
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="pt-2 space-y-4">
            {/* Checklist Items */}
            <div className="space-y-2">
              {currentPhaseChecklist.items.map((item) => {
                const isCompleted = checklistState[item.id] ?? item.completed;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      isCompleted
                        ? 'bg-green-500/10 border-green-500/30'
                        : item.required
                        ? 'bg-card border-amber-500/30 hover:border-amber-500/50'
                        : 'bg-card border-border hover:border-primary/30'
                    )}
                  >
                    <Checkbox
                      id={`check-${item.id}`}
                      checked={isCompleted}
                      onCheckedChange={(checked) =>
                        handleChecklistChange(item.id, checked as boolean)
                      }
                      className={cn(
                        isCompleted && "border-green-500 bg-green-500 text-white"
                      )}
                    />
                    <Label
                      htmlFor={`check-${item.id}`}
                      className={cn(
                        'flex-1 cursor-pointer text-sm',
                        isCompleted && 'line-through text-muted-foreground'
                      )}
                    >
                      {item.label}
                    </Label>
                    {item.required ? (
                      <Badge 
                        variant={isCompleted ? "default" : "destructive"} 
                        className={cn(
                          "text-xs",
                          isCompleted && "bg-green-500"
                        )}
                      >
                        {isCompleted ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <AlertTriangle className="w-3 h-3 mr-1" />}
                        Obrigatório
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">
                        Opcional
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>

            <Separator />

            {/* Phase Progression */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-4">
                {pipelinePhases.slice(0, 4).map((phase, index) => (
                  <div key={phase} className="flex items-center">
                    <div
                      className={cn(
                        'flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium transition-colors',
                        index < currentPhaseIndex
                          ? 'bg-green-500 text-white'
                          : index === currentPhaseIndex
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      )}
                      title={phase}
                    >
                      {index < currentPhaseIndex ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    {index < 3 && (
                      <div className={cn(
                        'w-6 h-0.5 mx-1',
                        index < currentPhaseIndex ? 'bg-green-500' : 'bg-muted'
                      )} />
                    )}
                  </div>
                ))}
              </div>
              
              {nextPhase && (
                <Button 
                  onClick={handleAdvancePhase}
                  disabled={!checklistProgress.canAdvance}
                  size="sm"
                  className={cn(
                    "gap-2",
                    checklistProgress.canAdvance 
                      ? "bg-green-500 hover:bg-green-600" 
                      : ""
                  )}
                >
                  <ArrowRight className="w-4 h-4" />
                  Avançar para {nextPhase}
                </Button>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
