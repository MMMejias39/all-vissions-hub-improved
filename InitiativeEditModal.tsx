import { useState, useMemo } from 'react';
import { Initiative, PipelinePhase, ChecklistItem, ChangeHistoryEntry, CapturedValue, GateApproval } from '@/types/initiative';
import { phaseChecklists, pipelinePhases, mockUsers } from '@/data/mockData';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  History,
  DollarSign,
  FileCheck,
  Edit3,
  Save,
  X,
  ChevronRight,
  Lock,
  Unlock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface InitiativeEditModalProps {
  initiative: Initiative | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: (initiative: Initiative, changes: ChangeHistoryEntry[]) => void;
}

// Mock data for history and captured value (would come from backend)
const mockHistory: ChangeHistoryEntry[] = [
  {
    id: '1',
    initiativeId: '1',
    timestamp: new Date('2024-04-20T10:30:00'),
    userId: '1',
    userName: 'Carlos Silva',
    fieldChanged: 'status',
    oldValue: 'Em Análise',
    newValue: 'Em PoC',
    changeType: 'phase_change',
  },
  {
    id: '2',
    initiativeId: '1',
    timestamp: new Date('2024-04-15T14:20:00'),
    userId: '2',
    userName: 'Maria Santos',
    fieldChanged: 'trlCurrent',
    oldValue: '5',
    newValue: '6',
    changeType: 'update',
  },
  {
    id: '3',
    initiativeId: '1',
    timestamp: new Date('2024-04-10T09:00:00'),
    userId: '1',
    userName: 'Carlos Silva',
    fieldChanged: 'Análise de viabilidade técnica',
    oldValue: 'Não concluído',
    newValue: 'Concluído',
    changeType: 'checklist',
  },
];

const mockCapturedValues: CapturedValue[] = [
  {
    id: '1',
    initiativeId: '1',
    type: 'financeiro',
    description: 'Redução de custos de manutenção',
    expectedValue: 1200000,
    capturedValue: 850000,
    capturedDate: new Date('2024-03-30'),
    status: 'validado',
  },
  {
    id: '2',
    initiativeId: '1',
    type: 'operacional',
    description: 'Aumento de disponibilidade operacional',
    expectedValue: undefined,
    capturedValue: undefined,
    status: 'pendente',
  },
];

export function InitiativeEditModal({
  initiative,
  open,
  onOpenChange,
  onSave,
}: InitiativeEditModalProps) {
  const [activeTab, setActiveTab] = useState('checklist');
  const [editMode, setEditMode] = useState(false);
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({});
  const [capturedValues, setCapturedValues] = useState<CapturedValue[]>(mockCapturedValues);
  const [newCapturedValue, setNewCapturedValue] = useState<Partial<CapturedValue>>({});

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
    if (!currentPhaseChecklist) return { completed: 0, required: 0, requiredCompleted: 0, total: 0, canAdvance: false };
    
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
    };
  }, [currentPhaseChecklist, checklistState]);

  if (!initiative) return null;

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

  const handleAddCapturedValue = () => {
    if (!newCapturedValue.description || !newCapturedValue.type) {
      toast.error('Preencha descrição e tipo do valor');
      return;
    }
    
    const newValue: CapturedValue = {
      id: Date.now().toString(),
      initiativeId: initiative.id,
      type: newCapturedValue.type as CapturedValue['type'],
      description: newCapturedValue.description,
      expectedValue: newCapturedValue.expectedValue,
      capturedValue: newCapturedValue.capturedValue,
      capturedDate: newCapturedValue.capturedValue ? new Date() : undefined,
      status: newCapturedValue.capturedValue ? 'em_validacao' : 'pendente',
    };
    
    setCapturedValues((prev) => [...prev, newValue]);
    setNewCapturedValue({});
    toast.success('Valor capturado adicionado!');
  };

  const getChangeTypeIcon = (type: ChangeHistoryEntry['changeType']) => {
    switch (type) {
      case 'phase_change':
        return <ArrowRight className="w-4 h-4 text-primary" />;
      case 'checklist':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'approval':
        return <FileCheck className="w-4 h-4 text-blue-500" />;
      default:
        return <Edit3 className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getValueStatusBadge = (status: CapturedValue['status']) => {
    switch (status) {
      case 'validado':
        return <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Validado</Badge>;
      case 'em_validacao':
        return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30">Em Validação</Badge>;
      default:
        return <Badge variant="outline">Pendente</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl">{initiative.title}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline">{initiative.area}</Badge>
                <Badge className="bg-primary/20 text-primary border-primary/30">
                  {initiative.pipelinePhase}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Progresso: {initiative.progress}%
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="checklist" className="flex items-center gap-2">
              <FileCheck className="w-4 h-4" />
              Checklist
            </TabsTrigger>
            <TabsTrigger value="gate" className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4" />
              Gate
            </TabsTrigger>
            <TabsTrigger value="value" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Valor
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              Histórico
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[500px] mt-4">
            {/* Checklist Tab */}
            <TabsContent value="checklist" className="space-y-4 m-0">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-primary" />
                      Checklist da Fase: {initiative.pipelinePhase}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={(checklistProgress.completed / checklistProgress.total) * 100} 
                        className="w-24 h-2"
                      />
                      <span className="text-sm text-muted-foreground">
                        {checklistProgress.completed}/{checklistProgress.total}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {currentPhaseChecklist?.items.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                        (checklistState[item.id] ?? item.completed)
                          ? 'bg-green-500/5 border-green-500/20'
                          : 'bg-card border-border hover:border-primary/30'
                      )}
                    >
                      <Checkbox
                        id={item.id}
                        checked={checklistState[item.id] ?? item.completed}
                        onCheckedChange={(checked) =>
                          handleChecklistChange(item.id, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={item.id}
                        className={cn(
                          'flex-1 cursor-pointer',
                          (checklistState[item.id] ?? item.completed) && 'line-through text-muted-foreground'
                        )}
                      >
                        {item.label}
                      </Label>
                      {item.required ? (
                        <Badge variant="destructive" className="text-xs">
                          Obrigatório
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          Opcional
                        </Badge>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                {checklistProgress.canAdvance ? (
                  <>
                    <Unlock className="w-5 h-5 text-green-500" />
                    <span className="text-sm text-green-500 font-medium">
                      Todos os itens obrigatórios concluídos! Pronto para avançar.
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5 text-amber-500" />
                    <span className="text-sm text-amber-500">
                      Complete {checklistProgress.required - (checklistProgress.requiredCompleted || 0)} itens obrigatórios para liberar o gate.
                    </span>
                  </>
                )}
              </div>
            </TabsContent>

            {/* Gate Tab */}
            <TabsContent value="gate" className="space-y-4 m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <ArrowRight className="w-5 h-5 text-primary" />
                    Aprovação de Gate
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Phase Progress */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    {pipelinePhases.map((phase, index) => (
                      <div key={phase} className="flex items-center">
                        <div
                          className={cn(
                            'flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium transition-colors',
                            index < currentPhaseIndex
                              ? 'bg-green-500 text-white'
                              : index === currentPhaseIndex
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {index < currentPhaseIndex ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        {index < pipelinePhases.length - 1 && (
                          <ChevronRight className={cn(
                            'w-5 h-5 mx-1',
                            index < currentPhaseIndex ? 'text-green-500' : 'text-muted-foreground'
                          )} />
                        )}
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Gate Requirements */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Requisitos para avançar para {nextPhase || 'Concluído'}</h4>
                    
                    <div className="grid gap-3">
                      <div className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border',
                        checklistProgress.canAdvance 
                          ? 'bg-green-500/5 border-green-500/20' 
                          : 'bg-amber-500/5 border-amber-500/20'
                      )}>
                        {checklistProgress.canAdvance ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-amber-500" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-sm">Checklist da Fase</p>
                          <p className="text-xs text-muted-foreground">
                            {checklistProgress.requiredCompleted}/{checklistProgress.required} itens obrigatórios concluídos
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 rounded-lg border bg-green-500/5 border-green-500/20">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">Documentação</p>
                          <p className="text-xs text-muted-foreground">Documentos da fase em dia</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 rounded-lg border bg-green-500/5 border-green-500/20">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">Sponsor</p>
                          <p className="text-xs text-muted-foreground">Aprovação do sponsor confirmada</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleAdvancePhase}
                      disabled={!checklistProgress.canAdvance || !nextPhase}
                      className="gap-2"
                    >
                      <ArrowRight className="w-4 h-4" />
                      {nextPhase ? `Avançar para ${nextPhase}` : 'Fase Final'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Value Tab */}
            <TabsContent value="value" className="space-y-4 m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Valor Capturado
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Summary */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-muted/50 text-center">
                      <p className="text-2xl font-bold text-primary">
                        R$ {capturedValues
                          .reduce((acc, v) => acc + (v.expectedValue || 0), 0)
                          .toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-muted-foreground">Valor Esperado</p>
                    </div>
                    <div className="p-4 rounded-lg bg-green-500/10 text-center">
                      <p className="text-2xl font-bold text-green-500">
                        R$ {capturedValues
                          .filter(v => v.status === 'validado')
                          .reduce((acc, v) => acc + (v.capturedValue || 0), 0)
                          .toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-muted-foreground">Valor Validado</p>
                    </div>
                    <div className="p-4 rounded-lg bg-amber-500/10 text-center">
                      <p className="text-2xl font-bold text-amber-500">
                        R$ {capturedValues
                          .filter(v => v.status === 'em_validacao')
                          .reduce((acc, v) => acc + (v.capturedValue || 0), 0)
                          .toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-muted-foreground">Em Validação</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Value List */}
                  <div className="space-y-3">
                    {capturedValues.map((value) => (
                      <div
                        key={value.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-card"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-sm">{value.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs capitalize">
                              {value.type}
                            </Badge>
                            {value.expectedValue && (
                              <span className="text-xs text-muted-foreground">
                                Esperado: R$ {value.expectedValue.toLocaleString('pt-BR')}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {value.capturedValue !== undefined && (
                            <span className="font-medium text-green-500">
                              R$ {value.capturedValue.toLocaleString('pt-BR')}
                            </span>
                          )}
                          {getValueStatusBadge(value.status)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Add New Value */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm">Adicionar Valor Capturado</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Descrição</Label>
                        <Input
                          placeholder="Descrição do valor"
                          value={newCapturedValue.description || ''}
                          onChange={(e) =>
                            setNewCapturedValue((prev) => ({ ...prev, description: e.target.value }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tipo</Label>
                        <Select
                          value={newCapturedValue.type}
                          onValueChange={(v) =>
                            setNewCapturedValue((prev) => ({ ...prev, type: v as CapturedValue['type'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="financeiro">Financeiro</SelectItem>
                            <SelectItem value="operacional">Operacional</SelectItem>
                            <SelectItem value="estratégico">Estratégico</SelectItem>
                            <SelectItem value="ambiental">Ambiental</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Valor Esperado (R$)</Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={newCapturedValue.expectedValue || ''}
                          onChange={(e) =>
                            setNewCapturedValue((prev) => ({
                              ...prev,
                              expectedValue: parseFloat(e.target.value) || undefined,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Valor Capturado (R$)</Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={newCapturedValue.capturedValue || ''}
                          onChange={(e) =>
                            setNewCapturedValue((prev) => ({
                              ...prev,
                              capturedValue: parseFloat(e.target.value) || undefined,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <Button onClick={handleAddCapturedValue} className="w-full gap-2">
                      <Save className="w-4 h-4" />
                      Adicionar Valor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="space-y-4 m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <History className="w-5 h-5 text-primary" />
                    Histórico de Mudanças
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockHistory.map((entry, index) => (
                      <div key={entry.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                            {getChangeTypeIcon(entry.changeType)}
                          </div>
                          {index < mockHistory.length - 1 && (
                            <div className="w-px h-full bg-border mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm">{entry.userName}</p>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {format(entry.timestamp, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Alterou <span className="font-medium text-foreground">{entry.fieldChanged}</span>
                          </p>
                          <div className="flex items-center gap-2 mt-2 text-xs">
                            <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                              {entry.oldValue}
                            </Badge>
                            <ArrowRight className="w-3 h-3 text-muted-foreground" />
                            <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                              {entry.newValue}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
