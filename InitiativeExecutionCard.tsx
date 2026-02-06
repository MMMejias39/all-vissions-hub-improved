import { useState } from 'react';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Initiative, Milestone, getStatusColor } from '@/types/initiative';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  CheckCircle2,
  Circle,
  AlertTriangle,
  FileText,
  Upload,
  Pencil,
  Plus,
  Calendar,
  Target,
  Link as LinkIcon,
  Trash2,
  Eye,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Deliverable {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'review' | 'completed';
  dueDate: Date;
  completedDate?: Date;
  assignee: string;
  documents: DeliverableDocument[];
}

interface DeliverableDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: Date;
}

interface InitiativeExecutionCardProps {
  initiative: Initiative;
  timeProgress: number;
  isDelayed: boolean;
  isAhead: boolean;
}

// Mock deliverables data
const mockDeliverables: Record<string, Deliverable[]> = {
  '1': [
    {
      id: 'd1',
      title: 'Especificação Técnica do Digital Twin',
      description: 'Documento detalhando arquitetura e requisitos técnicos',
      status: 'completed',
      dueDate: new Date('2024-02-15'),
      completedDate: new Date('2024-02-12'),
      assignee: 'João Oliveira',
      documents: [
        { id: 'doc1', name: 'Especificacao_DT_v2.pdf', type: 'pdf', url: '#', uploadedAt: new Date('2024-02-12') },
        { id: 'doc2', name: 'Arquitetura_Tecnica.docx', type: 'docx', url: '#', uploadedAt: new Date('2024-02-10') },
      ],
    },
    {
      id: 'd2',
      title: 'Integração de Sensores IoT',
      description: 'Conectar sensores das plataformas ao sistema central',
      status: 'in_progress',
      dueDate: new Date('2024-05-30'),
      assignee: 'Pedro Almeida',
      documents: [
        { id: 'doc3', name: 'Relatorio_Progresso_Maio.pdf', type: 'pdf', url: '#', uploadedAt: new Date('2024-05-01') },
      ],
    },
    {
      id: 'd3',
      title: 'Modelo Preditivo Validado',
      description: 'Validar modelo de ML para predição de falhas',
      status: 'pending',
      dueDate: new Date('2024-06-15'),
      assignee: 'Maria Santos',
      documents: [],
    },
  ],
  '2': [
    {
      id: 'd4',
      title: 'Plano de Voo Aprovado',
      description: 'Aprovação regulatória para operação de drones',
      status: 'completed',
      dueDate: new Date('2024-03-01'),
      completedDate: new Date('2024-02-28'),
      assignee: 'Ana Costa',
      documents: [
        { id: 'doc4', name: 'Aprovacao_ANAC.pdf', type: 'pdf', url: '#', uploadedAt: new Date('2024-02-28') },
      ],
    },
  ],
};

export function InitiativeExecutionCard({
  initiative,
  timeProgress,
  isDelayed,
  isAhead,
}: InitiativeExecutionCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('deliverables');
  const [deliverables, setDeliverables] = useState<Deliverable[]>(
    mockDeliverables[initiative.id] || []
  );
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(null);
  const [newDeliverableOpen, setNewDeliverableOpen] = useState(false);
  const [newDeliverable, setNewDeliverable] = useState<Partial<Deliverable>>({
    status: 'pending',
    documents: [],
  });

  const getStatusBadge = (status: Deliverable['status']) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Concluído</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-500/20 text-blue-500 border-blue-500/30">Em Andamento</Badge>;
      case 'review':
        return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30">Em Revisão</Badge>;
      default:
        return <Badge variant="outline">Pendente</Badge>;
    }
  };

  const handleStatusChange = (deliverableId: string, newStatus: Deliverable['status']) => {
    setDeliverables((prev) =>
      prev.map((d) =>
        d.id === deliverableId
          ? {
              ...d,
              status: newStatus,
              completedDate: newStatus === 'completed' ? new Date() : undefined,
            }
          : d
      )
    );
    toast.success('Status atualizado!');
  };

  const handleAddDeliverable = () => {
    if (!newDeliverable.title) {
      toast.error('Título é obrigatório');
      return;
    }

    const deliverable: Deliverable = {
      id: Date.now().toString(),
      title: newDeliverable.title || '',
      description: newDeliverable.description || '',
      status: newDeliverable.status as Deliverable['status'],
      dueDate: newDeliverable.dueDate || new Date(),
      assignee: newDeliverable.assignee || '',
      documents: [],
    };

    setDeliverables((prev) => [...prev, deliverable]);
    setNewDeliverable({ status: 'pending', documents: [] });
    setNewDeliverableOpen(false);
    toast.success('Entrega adicionada!');
  };

  const handleDeleteDeliverable = (id: string) => {
    setDeliverables((prev) => prev.filter((d) => d.id !== id));
    toast.success('Entrega removida');
  };

  const completedCount = deliverables.filter((d) => d.status === 'completed').length;
  const totalDocuments = deliverables.reduce((acc, d) => acc + d.documents.length, 0);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className={cn(
        'transition-all duration-200',
        isOpen && 'ring-2 ring-primary/20'
      )}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="mt-1">
                  {isOpen ? (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-base truncate">
                      {initiative.title}
                    </h4>
                    {isDelayed && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Atrasado
                      </Badge>
                    )}
                    {isAhead && (
                      <Badge className="bg-green-500 text-white text-xs">
                        Adiantado
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {initiative.startDate && initiative.endDate && (
                        <>
                          {format(initiative.startDate, 'dd MMM', { locale: ptBR })} -{' '}
                          {format(initiative.endDate, 'dd MMM yy', { locale: ptBR })}
                        </>
                      )}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {initiative.area}
                    </Badge>
                    <span className="flex items-center gap-1">
                      <Target className="w-3 h-3" />
                      {completedCount}/{deliverables.length} entregas
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {totalDocuments} docs
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-lg font-bold">{initiative.progress}%</p>
                  <p className="text-xs text-muted-foreground">progresso</p>
                </div>
                <Badge className={cn('text-xs', getStatusColor(initiative.status))}>
                  {initiative.status}
                </Badge>
              </div>
            </div>

            {/* Progress bars */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Progresso vs Tempo</span>
                <span>{Math.round(timeProgress)}% do tempo decorrido</span>
              </div>
              <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-muted-foreground/20 rounded-full"
                  style={{ width: `${timeProgress}%` }}
                />
                <div
                  className={cn(
                    'absolute inset-y-0 left-0 rounded-full transition-all',
                    isDelayed ? 'bg-destructive' : isAhead ? 'bg-green-500' : 'bg-primary'
                  )}
                  style={{ width: `${initiative.progress}%` }}
                />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0">
            <Separator className="mb-4" />

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-3 w-full max-w-md">
                <TabsTrigger value="deliverables">Entregas</TabsTrigger>
                <TabsTrigger value="milestones">Marcos</TabsTrigger>
                <TabsTrigger value="documents">Documentos</TabsTrigger>
              </TabsList>

              {/* Deliverables Tab */}
              <TabsContent value="deliverables" className="mt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Entregas da Iniciativa</h4>
                  <Dialog open={newDeliverableOpen} onOpenChange={setNewDeliverableOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-1">
                        <Plus className="w-4 h-4" />
                        Nova Entrega
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Adicionar Nova Entrega</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <Label>Título *</Label>
                          <Input
                            placeholder="Título da entrega"
                            value={newDeliverable.title || ''}
                            onChange={(e) =>
                              setNewDeliverable((prev) => ({ ...prev, title: e.target.value }))
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Descrição</Label>
                          <Textarea
                            placeholder="Descrição detalhada"
                            value={newDeliverable.description || ''}
                            onChange={(e) =>
                              setNewDeliverable((prev) => ({ ...prev, description: e.target.value }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Responsável</Label>
                            <Input
                              placeholder="Nome do responsável"
                              value={newDeliverable.assignee || ''}
                              onChange={(e) =>
                                setNewDeliverable((prev) => ({ ...prev, assignee: e.target.value }))
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Prazo</Label>
                            <Input
                              type="date"
                              onChange={(e) =>
                                setNewDeliverable((prev) => ({
                                  ...prev,
                                  dueDate: new Date(e.target.value),
                                }))
                              }
                            />
                          </div>
                        </div>
                        <Button onClick={handleAddDeliverable} className="w-full">
                          Adicionar Entrega
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {deliverables.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhuma entrega cadastrada</p>
                    <p className="text-sm">Adicione entregas para acompanhar o progresso</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {deliverables.map((deliverable) => (
                      <div
                        key={deliverable.id}
                        className={cn(
                          'p-4 rounded-lg border transition-colors',
                          deliverable.status === 'completed'
                            ? 'bg-green-500/5 border-green-500/20'
                            : 'bg-card border-border hover:border-primary/30'
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1">
                            <Checkbox
                              checked={deliverable.status === 'completed'}
                              onCheckedChange={(checked) =>
                                handleStatusChange(
                                  deliverable.id,
                                  checked ? 'completed' : 'pending'
                                )
                              }
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <p
                                className={cn(
                                  'font-medium',
                                  deliverable.status === 'completed' &&
                                    'line-through text-muted-foreground'
                                )}
                              >
                                {deliverable.title}
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                {deliverable.description}
                              </p>
                              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {format(deliverable.dueDate, 'dd/MM/yyyy', { locale: ptBR })}
                                </span>
                                <span>{deliverable.assignee}</span>
                                {deliverable.documents.length > 0 && (
                                  <span className="flex items-center gap-1">
                                    <FileText className="w-3 h-3" />
                                    {deliverable.documents.length} doc(s)
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Select
                              value={deliverable.status}
                              onValueChange={(value) =>
                                handleStatusChange(deliverable.id, value as Deliverable['status'])
                              }
                            >
                              <SelectTrigger className="w-32 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pendente</SelectItem>
                                <SelectItem value="in_progress">Em Andamento</SelectItem>
                                <SelectItem value="review">Em Revisão</SelectItem>
                                <SelectItem value="completed">Concluído</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleDeleteDeliverable(deliverable.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Documents */}
                        {deliverable.documents.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-border/50">
                            <p className="text-xs font-medium text-muted-foreground mb-2">
                              Documentos Anexados
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {deliverable.documents.map((doc) => (
                                <div
                                  key={doc.id}
                                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted text-sm"
                                >
                                  <FileText className="w-3 h-3" />
                                  <span className="max-w-[150px] truncate">{doc.name}</span>
                                  <Button variant="ghost" size="icon" className="h-5 w-5">
                                    <Download className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Milestones Tab */}
              <TabsContent value="milestones" className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Marcos do Projeto</h4>
                  <Badge variant="secondary">
                    {initiative.milestones.filter((m) => m.completed).length}/
                    {initiative.milestones.length} concluídos
                  </Badge>
                </div>

                {initiative.milestones.map((milestone) => {
                  const daysUntil = differenceInDays(milestone.date, new Date());
                  const isPast = daysUntil < 0;
                  const isOverdue = isPast && !milestone.completed;

                  return (
                    <div
                      key={milestone.id}
                      className={cn(
                        'flex items-center gap-4 p-3 rounded-lg border',
                        milestone.completed
                          ? 'bg-green-500/5 border-green-500/20'
                          : isOverdue
                          ? 'bg-destructive/5 border-destructive/20'
                          : 'bg-card border-border'
                      )}
                    >
                      <div
                        className={cn(
                          'flex items-center justify-center w-10 h-10 rounded-full',
                          milestone.completed
                            ? 'bg-green-500/20'
                            : isOverdue
                            ? 'bg-destructive/20'
                            : 'bg-primary/10'
                        )}
                      >
                        {milestone.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : isOverdue ? (
                          <AlertTriangle className="w-5 h-5 text-destructive" />
                        ) : (
                          <Circle className="w-5 h-5 text-primary" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p
                          className={cn(
                            'font-medium',
                            milestone.completed && 'line-through text-muted-foreground'
                          )}
                        >
                          {milestone.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(milestone.date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </p>
                      </div>
                      <div className="text-right">
                        {milestone.completed ? (
                          <Badge className="bg-green-500/20 text-green-500">Concluído</Badge>
                        ) : isOverdue ? (
                          <Badge variant="destructive">Atrasado {Math.abs(daysUntil)} dias</Badge>
                        ) : (
                          <Badge variant="outline">
                            {daysUntil === 0
                              ? 'Hoje'
                              : daysUntil === 1
                              ? 'Amanhã'
                              : `Em ${daysUntil} dias`}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </TabsContent>

              {/* Documents Tab */}
              <TabsContent value="documents" className="mt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Documentação da Iniciativa</h4>
                  <Button size="sm" variant="outline" className="gap-1">
                    <Upload className="w-4 h-4" />
                    Upload
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {deliverables
                    .flatMap((d) =>
                      d.documents.map((doc) => ({
                        ...doc,
                        deliverableTitle: d.title,
                      }))
                    )
                    .map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:border-primary/30 transition-colors"
                      >
                        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{doc.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {doc.deliverableTitle}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(doc.uploadedAt, 'dd/MM/yyyy', { locale: ptBR })}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>

                {totalDocuments === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhum documento anexado</p>
                    <p className="text-sm">Faça upload de documentos nas entregas</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
