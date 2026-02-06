import { Initiative, calculateCompositeScore, getStatusColor, getTRLColor, PipelinePhase } from '@/types/initiative';
import { phaseChecklists, pipelinePhases } from '@/data/mockData';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  Target, TrendingUp, AlertTriangle, Zap, Users, Wallet, 
  Calendar, CheckCircle2, Circle, Shield, Sparkles, FileText,
  ChevronRight, Lock, Unlock, ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState, useMemo } from 'react';
import { toast } from 'sonner';

interface InitiativeDetailModalProps {
  initiative: Initiative | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InitiativeDetailModal({ initiative, open, onOpenChange }: InitiativeDetailModalProps) {
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({});

  const currentPhaseChecklist = useMemo(() => {
    if (!initiative) return null;
    return phaseChecklists.find((c) => c.phase === initiative.pipelinePhase) || null;
  }, [initiative]);

  const currentPhaseIndex = useMemo(() => {
    if (!initiative) return -1;
    return pipelinePhases.indexOf(initiative.pipelinePhase);
  }, [initiative]);

  const nextPhase = useMemo(() => {
    if (currentPhaseIndex < 0) return null;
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
    
    if (nextPhase) {
      toast.success(`Iniciativa avançada para fase: ${nextPhase}`, {
        description: 'Gate aprovado com sucesso!',
      });
      onOpenChange(false);
    }
  };

  if (!initiative) return null;

  const score = calculateCompositeScore(initiative);

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-success bg-success/10 border-success/30';
    if (score >= 50) return 'text-warning bg-warning/10 border-warning/30';
    return 'text-destructive bg-destructive/10 border-destructive/30';
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'alta': case 'alto': return 'bg-destructive/10 text-destructive border-destructive/30';
      case 'média': case 'médio': return 'bg-warning/10 text-warning border-warning/30';
      default: return 'bg-success/10 text-success border-success/30';
    }
  };

  const getBenefitIcon = (type: string) => {
    switch (type) {
      case 'financeiro': return <Wallet className="w-4 h-4" />;
      case 'operacional': return <Target className="w-4 h-4" />;
      case 'estratégico': return <TrendingUp className="w-4 h-4" />;
      case 'ambiental': return <Sparkles className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 gap-0">
        <DialogHeader className="p-6 pb-4 border-b bg-muted/30">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <DialogTitle className="text-xl font-bold leading-tight">
                {initiative.title}
              </DialogTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {initiative.area}
                </Badge>
                <Badge className={cn('text-xs text-primary-foreground', getStatusColor(initiative.status))}>
                  {initiative.status}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {initiative.pipelinePhase}
                </Badge>
              </div>
            </div>
            <div className={cn(
              'flex flex-col items-center justify-center w-16 h-16 rounded-xl border-2 font-bold shrink-0',
              getScoreColor(score)
            )}>
              <span className="text-xl">{score}</span>
              <span className="text-[10px] uppercase tracking-wide opacity-80">Score</span>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-140px)]">
          <div className="p-6 space-y-6">
            {/* Description and Objectives */}
            <div className="space-y-3">
              <p className="text-muted-foreground">{initiative.description}</p>
              {initiative.objectives.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Objetivos</h4>
                  <ul className="space-y-1">
                    {initiative.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                        {obj}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-info/10">
                    <Target className={cn('w-4 h-4', getTRLColor(initiative.trlCurrent))} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">TRL</p>
                    <p className="font-semibold">{initiative.trlInitial} → {initiative.trlCurrent}/9</p>
                  </div>
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-success/10">
                    <TrendingUp className="w-4 h-4 text-success" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">ROI Esperado</p>
                    <p className="font-semibold">{initiative.roiExpected}%</p>
                  </div>
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-warning/10">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Risco</p>
                    <p className="font-semibold">{initiative.riskScore}/10</p>
                  </div>
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10">
                    <Zap className="w-4 h-4 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Urgência</p>
                    <p className="font-semibold">{initiative.strategicUrgency}/10</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Progress */}
            <Card className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Progresso Geral</h4>
                  <span className="text-lg font-bold text-primary">{initiative.progress}%</span>
                </div>
                <Progress value={initiative.progress} className="h-3" />
                {(initiative.startDate || initiative.endDate) && (
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                      {initiative.startDate && `Início: ${format(initiative.startDate, 'dd/MM/yyyy', { locale: ptBR })}`}
                    </span>
                    <span>
                      {initiative.endDate && `Término: ${format(initiative.endDate, 'dd/MM/yyyy', { locale: ptBR })}`}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Tabs for detailed info */}
            <Tabs defaultValue="checklist" className="w-full">
              <TabsList className="w-full grid grid-cols-5">
                <TabsTrigger value="checklist" className="text-xs sm:text-sm">
                  <Shield className="w-3 h-3 mr-1 hidden sm:inline" />
                  Checklist
                </TabsTrigger>
                <TabsTrigger value="budget" className="text-xs sm:text-sm">Orçamento</TabsTrigger>
                <TabsTrigger value="kpis" className="text-xs sm:text-sm">KPIs</TabsTrigger>
                <TabsTrigger value="risks" className="text-xs sm:text-sm">Riscos</TabsTrigger>
                <TabsTrigger value="benefits" className="text-xs sm:text-sm">Benefícios</TabsTrigger>
              </TabsList>

              {/* Checklist Tab */}
              <TabsContent value="checklist" className="mt-4 space-y-4">
                <Card className={cn(
                  "border-2",
                  checklistProgress.canAdvance 
                    ? "border-green-500/30 bg-green-500/5" 
                    : "border-amber-500/30 bg-amber-500/5"
                )}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Shield className={cn(
                          "w-5 h-5",
                          checklistProgress.canAdvance ? "text-green-500" : "text-amber-500"
                        )} />
                        Validações da Fase: {initiative.pipelinePhase}
                      </CardTitle>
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
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {currentPhaseChecklist?.items.map((item) => {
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
                            id={`modal-check-${item.id}`}
                            checked={isCompleted}
                            onCheckedChange={(checked) =>
                              handleChecklistChange(item.id, checked as boolean)
                            }
                            className={cn(
                              isCompleted && "border-green-500 bg-green-500 text-white"
                            )}
                          />
                          <Label
                            htmlFor={`modal-check-${item.id}`}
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
                  </CardContent>
                </Card>

                {/* Status and Action */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    {checklistProgress.canAdvance ? (
                      <>
                        <Unlock className="w-5 h-5 text-green-500" />
                        <span className="text-sm text-green-600 font-medium">
                          Todos os itens obrigatórios concluídos!
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-5 h-5 text-amber-500" />
                        <span className="text-sm text-amber-600">
                          {checklistProgress.required - checklistProgress.requiredCompleted} item(s) obrigatório(s) pendente(s)
                        </span>
                      </>
                    )}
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
              </TabsContent>

              <TabsContent value="budget" className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-info/10">
                        <Wallet className="w-5 h-5 text-info" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">CAPEX</p>
                        <p className="text-xl font-bold">
                          R$ {(initiative.budgetCapex / 1000000).toFixed(2)}M
                        </p>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-warning/10">
                        <Wallet className="w-5 h-5 text-warning" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">OPEX Anual</p>
                        <p className="text-xl font-bold">
                          R$ {(initiative.budgetOpex / 1000).toFixed(0)}K
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Team */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Equipe
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium">{initiative.sponsor.name}</p>
                        <p className="text-xs text-muted-foreground">{initiative.sponsor.email}</p>
                      </div>
                      <Badge variant="secondary">Sponsor</Badge>
                    </div>
                    {initiative.responsibles.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                        <Badge variant="outline" className="capitalize">{user.role}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="kpis" className="mt-4">
                <div className="space-y-3">
                  {initiative.kpis.length > 0 ? (
                    initiative.kpis.map((kpi) => (
                      <Card key={kpi.id} className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{kpi.name}</h4>
                            <span className="text-sm text-muted-foreground">
                              {kpi.current} / {kpi.target} {kpi.unit}
                            </span>
                          </div>
                          <Progress 
                            value={Math.min((kpi.current / kpi.target) * 100, 100)} 
                            className="h-2" 
                          />
                          <p className="text-xs text-muted-foreground text-right">
                            {Math.round((kpi.current / kpi.target) * 100)}% do objetivo
                          </p>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Nenhum KPI definido para esta iniciativa.
                    </p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="risks" className="mt-4">
                <div className="space-y-3">
                  {initiative.risks.length > 0 ? (
                    initiative.risks.map((risk) => (
                      <Card key={risk.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2">
                              <Shield className="w-4 h-4 mt-0.5 text-warning shrink-0" />
                              <p className="text-sm">{risk.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={cn('text-xs', getRiskColor(risk.probability))}>
                              Prob: {risk.probability}
                            </Badge>
                            <Badge variant="outline" className={cn('text-xs', getRiskColor(risk.impact))}>
                              Impacto: {risk.impact}
                            </Badge>
                          </div>
                          <div className="p-2 rounded bg-muted/50">
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Mitigação:</span> {risk.mitigation}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Nenhum risco identificado para esta iniciativa.
                    </p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="benefits" className="mt-4">
                <div className="space-y-3">
                  {initiative.benefits.length > 0 ? (
                    initiative.benefits.map((benefit) => (
                      <Card key={benefit.id} className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-success/10 shrink-0">
                            {getBenefitIcon(benefit.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <Badge variant="secondary" className="text-xs capitalize">
                                {benefit.type}
                              </Badge>
                              {benefit.quantified && (
                                <span className="text-sm font-medium text-success">
                                  R$ {(benefit.quantified / 1000000).toFixed(2)}M
                                </span>
                              )}
                            </div>
                            <p className="text-sm mt-2">{benefit.description}</p>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Nenhum benefício definido para esta iniciativa.
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            {/* Milestones */}
            {initiative.milestones.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Marcos do Projeto
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {initiative.milestones.map((milestone) => (
                      <div 
                        key={milestone.id} 
                        className={cn(
                          "flex items-center gap-3 p-2 rounded-lg",
                          milestone.completed ? "bg-success/5" : "bg-muted/50"
                        )}
                      >
                        {milestone.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            "text-sm font-medium truncate",
                            milestone.completed && "line-through text-muted-foreground"
                          )}>
                            {milestone.title}
                          </p>
                          {milestone.description && (
                            <p className="text-xs text-muted-foreground truncate">
                              {milestone.description}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {format(milestone.date, 'dd/MM/yyyy', { locale: ptBR })}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
