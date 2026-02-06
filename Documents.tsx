import { useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  FileText,
  Upload,
  Search,
  Folder,
  File,
  Download,
  Eye,
  MoreVertical,
  Trash2,
  Edit,
  ExternalLink,
  FileSpreadsheet,
  FileImage,
  FileArchive,
  X,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { mockInitiatives } from '@/data/mockData';

interface Document {
  id: string;
  name: string;
  initiative: string;
  initiativeId: string;
  type: string;
  size: string;
  uploadedBy: string;
  uploadedAt: Date;
  description?: string;
  category: 'business_case' | 'technical' | 'report' | 'presentation' | 'other';
  status: 'draft' | 'review' | 'approved';
  version: string;
  downloadCount: number;
}

const mockDocuments: Document[] = [
  {
    id: '1',
    name: 'Business Case - Digital Twin.pdf',
    initiative: 'Digital Twin para Plataformas Offshore',
    initiativeId: '1',
    type: 'PDF',
    size: '2.4 MB',
    uploadedBy: 'Carlos Silva',
    uploadedAt: new Date('2024-04-15'),
    description: 'Documento de business case com análise de viabilidade econômica e projeções de ROI.',
    category: 'business_case',
    status: 'approved',
    version: '2.1',
    downloadCount: 15,
  },
  {
    id: '2',
    name: 'Especificação Técnica - Sensores IoT.docx',
    initiative: 'Digital Twin para Plataformas Offshore',
    initiativeId: '1',
    type: 'DOCX',
    size: '1.8 MB',
    uploadedBy: 'João Oliveira',
    uploadedAt: new Date('2024-04-20'),
    description: 'Especificação técnica detalhada dos sensores IoT a serem integrados.',
    category: 'technical',
    status: 'approved',
    version: '1.3',
    downloadCount: 8,
  },
  {
    id: '3',
    name: 'Cronograma Piloto - Drones.xlsx',
    initiative: 'Automação de Inspeção com Drones',
    initiativeId: '2',
    type: 'XLSX',
    size: '540 KB',
    uploadedBy: 'Pedro Almeida',
    uploadedAt: new Date('2024-05-01'),
    description: 'Cronograma detalhado da fase piloto com marcos e responsáveis.',
    category: 'other',
    status: 'approved',
    version: '1.0',
    downloadCount: 12,
  },
  {
    id: '4',
    name: 'Relatório PoC - Machine Learning.pdf',
    initiative: 'Manutenção Preditiva com Machine Learning',
    initiativeId: '5',
    type: 'PDF',
    size: '3.2 MB',
    uploadedBy: 'Maria Santos',
    uploadedAt: new Date('2024-02-10'),
    description: 'Relatório completo dos resultados do PoC com métricas de acurácia.',
    category: 'report',
    status: 'approved',
    version: '1.0',
    downloadCount: 25,
  },
  {
    id: '5',
    name: 'Apresentação ESG - Stakeholders.pptx',
    initiative: 'Plataforma de Analytics ESG',
    initiativeId: '3',
    type: 'PPTX',
    size: '5.1 MB',
    uploadedBy: 'Ana Costa',
    uploadedAt: new Date('2024-04-25'),
    description: 'Apresentação executiva para stakeholders sobre a plataforma ESG.',
    category: 'presentation',
    status: 'review',
    version: '1.2',
    downloadCount: 7,
  },
  {
    id: '6',
    name: 'Arquitetura Técnica - ESG Platform.pdf',
    initiative: 'Plataforma de Analytics ESG',
    initiativeId: '3',
    type: 'PDF',
    size: '1.9 MB',
    uploadedBy: 'Carlos Silva',
    uploadedAt: new Date('2024-05-10'),
    description: 'Documento de arquitetura técnica da plataforma.',
    category: 'technical',
    status: 'draft',
    version: '0.8',
    downloadCount: 3,
  },
];

const getFileIcon = (type: string) => {
  switch (type.toUpperCase()) {
    case 'PDF':
      return { icon: FileText, color: 'text-red-500 bg-red-500/10' };
    case 'DOCX':
    case 'DOC':
      return { icon: FileText, color: 'text-blue-500 bg-blue-500/10' };
    case 'XLSX':
    case 'XLS':
      return { icon: FileSpreadsheet, color: 'text-green-500 bg-green-500/10' };
    case 'PPTX':
    case 'PPT':
      return { icon: FileText, color: 'text-orange-500 bg-orange-500/10' };
    case 'PNG':
    case 'JPG':
    case 'JPEG':
      return { icon: FileImage, color: 'text-purple-500 bg-purple-500/10' };
    case 'ZIP':
    case 'RAR':
      return { icon: FileArchive, color: 'text-amber-500 bg-amber-500/10' };
    default:
      return { icon: File, color: 'text-muted-foreground bg-muted' };
  }
};

const getCategoryLabel = (category: Document['category']) => {
  switch (category) {
    case 'business_case':
      return 'Business Case';
    case 'technical':
      return 'Técnico';
    case 'report':
      return 'Relatório';
    case 'presentation':
      return 'Apresentação';
    default:
      return 'Outro';
  }
};

const getStatusBadge = (status: Document['status']) => {
  switch (status) {
    case 'approved':
      return <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Aprovado</Badge>;
    case 'review':
      return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30">Em Revisão</Badge>;
    default:
      return <Badge variant="outline">Rascunho</Badge>;
  }
};

export default function Documents() {
  const [documents, setDocuments] = useState<Document[]>(mockDocuments);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [initiativeFilter, setInitiativeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [newDoc, setNewDoc] = useState<Partial<Document>>({
    category: 'other',
    status: 'draft',
    version: '1.0',
  });

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (searchQuery && !doc.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (categoryFilter !== 'all' && doc.category !== categoryFilter) return false;
      if (initiativeFilter !== 'all' && doc.initiativeId !== initiativeFilter) return false;
      if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
      return true;
    });
  }, [documents, searchQuery, categoryFilter, initiativeFilter, statusFilter]);

  const uniqueInitiatives = useMemo(() => {
    const initiatives = new Map<string, string>();
    documents.forEach((doc) => {
      initiatives.set(doc.initiativeId, doc.initiative);
    });
    return Array.from(initiatives.entries());
  }, [documents]);

  const handleDownload = (doc: Document) => {
    // Create readable content with document info
    const content = `
================================================================================
                              DOCUMENTO DE DEMONSTRAÇÃO
================================================================================

Nome do Arquivo: ${doc.name}
Iniciativa: ${doc.initiative}
Versão: ${doc.version}
Categoria: ${getCategoryLabel(doc.category)}
Status: ${doc.status === 'approved' ? 'Aprovado' : doc.status === 'review' ? 'Em Revisão' : 'Rascunho'}

--------------------------------------------------------------------------------
DESCRIÇÃO
--------------------------------------------------------------------------------
${doc.description || 'Sem descrição disponível.'}

--------------------------------------------------------------------------------
INFORMAÇÕES DO ARQUIVO
--------------------------------------------------------------------------------
Tipo Original: ${doc.type}
Tamanho: ${doc.size}
Upload por: ${doc.uploadedBy}
Data: ${format(doc.uploadedAt, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
Downloads: ${doc.downloadCount + 1}

================================================================================
NOTA: Este é um arquivo de demonstração. 
Em um ambiente de produção com Lovable Cloud, o arquivo original 
(${doc.name}) seria baixado diretamente do storage.
================================================================================
    `.trim();

    // Create blob and download
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // Use descriptive filename showing it's a demo
    const baseName = doc.name.replace(/\.[^/.]+$/, '');
    a.download = `${baseName}_DEMO.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Update download count
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === doc.id ? { ...d, downloadCount: d.downloadCount + 1 } : d
      )
    );

    toast.success(`Download concluído!`, {
      description: `Arquivo de demonstração: ${baseName}_DEMO.txt`,
    });
  };

  const handlePreview = (doc: Document) => {
    setPreviewDoc(doc);
  };

  const handleDelete = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    toast.success('Documento removido');
  };

  const handleUpload = () => {
    if (!newDoc.name || !newDoc.initiativeId) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const initiative = mockInitiatives.find((i) => i.id === newDoc.initiativeId);

    const doc: Document = {
      id: Date.now().toString(),
      name: newDoc.name || '',
      initiative: initiative?.title || '',
      initiativeId: newDoc.initiativeId || '',
      type: newDoc.name?.split('.').pop()?.toUpperCase() || 'PDF',
      size: '1.0 MB',
      uploadedBy: 'Usuário Atual',
      uploadedAt: new Date(),
      description: newDoc.description,
      category: newDoc.category as Document['category'],
      status: newDoc.status as Document['status'],
      version: newDoc.version || '1.0',
      downloadCount: 0,
    };

    setDocuments((prev) => [doc, ...prev]);
    setNewDoc({ category: 'other', status: 'draft', version: '1.0' });
    setUploadOpen(false);
    toast.success('Documento adicionado com sucesso!');
  };

  const stats = useMemo(() => {
    return {
      total: documents.length,
      approved: documents.filter((d) => d.status === 'approved').length,
      review: documents.filter((d) => d.status === 'review').length,
      totalDownloads: documents.reduce((acc, d) => acc + d.downloadCount, 0),
    };
  }, [documents]);

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Documentos
            </h1>
            <p className="text-muted-foreground">
              Gerencie documentos das iniciativas
            </p>
          </div>
          <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
            <DialogTrigger asChild>
              <Button>
                <Upload className="h-4 w-4 mr-2" />
                Upload
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Upload de Documento</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Nome do Arquivo *</Label>
                  <Input
                    placeholder="ex: Relatorio_PoC.pdf"
                    value={newDoc.name || ''}
                    onChange={(e) =>
                      setNewDoc((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Iniciativa *</Label>
                  <Select
                    value={newDoc.initiativeId}
                    onValueChange={(v) =>
                      setNewDoc((prev) => ({ ...prev, initiativeId: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockInitiatives.map((i) => (
                        <SelectItem key={i.id} value={i.id}>
                          {i.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select
                      value={newDoc.category}
                      onValueChange={(v) =>
                        setNewDoc((prev) => ({
                          ...prev,
                          category: v as Document['category'],
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="business_case">Business Case</SelectItem>
                        <SelectItem value="technical">Técnico</SelectItem>
                        <SelectItem value="report">Relatório</SelectItem>
                        <SelectItem value="presentation">Apresentação</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Versão</Label>
                    <Input
                      placeholder="1.0"
                      value={newDoc.version || ''}
                      onChange={(e) =>
                        setNewDoc((prev) => ({ ...prev, version: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Textarea
                    placeholder="Descrição do documento..."
                    value={newDoc.description || ''}
                    onChange={(e) =>
                      setNewDoc((prev) => ({ ...prev, description: e.target.value }))
                    }
                  />
                </div>
                <Button onClick={handleUpload} className="w-full">
                  <Upload className="w-4 h-4 mr-2" />
                  Adicionar Documento
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="metric-card">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </Card>
          <Card className="metric-card">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/10">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.approved}</p>
                <p className="text-xs text-muted-foreground">Aprovados</p>
              </div>
            </div>
          </Card>
          <Card className="metric-card">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-500/10">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.review}</p>
                <p className="text-xs text-muted-foreground">Em Revisão</p>
              </div>
            </div>
          </Card>
          <Card className="metric-card">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10">
                <Download className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalDownloads}</p>
                <p className="text-xs text-muted-foreground">Downloads</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar documentos..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="business_case">Business Case</SelectItem>
                  <SelectItem value="technical">Técnico</SelectItem>
                  <SelectItem value="report">Relatório</SelectItem>
                  <SelectItem value="presentation">Apresentação</SelectItem>
                  <SelectItem value="other">Outro</SelectItem>
                </SelectContent>
              </Select>
              <Select value={initiativeFilter} onValueChange={setInitiativeFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Iniciativa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {uniqueInitiatives.map(([id, name]) => (
                    <SelectItem key={id} value={id}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="approved">Aprovado</SelectItem>
                  <SelectItem value="review">Em Revisão</SelectItem>
                  <SelectItem value="draft">Rascunho</SelectItem>
                </SelectContent>
              </Select>
              <Badge variant="secondary" className="ml-auto">
                {filteredDocuments.length} documentos
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        <div className="grid gap-3">
          {filteredDocuments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  Nenhum documento encontrado com os filtros selecionados.
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredDocuments.map((doc) => {
              const fileInfo = getFileIcon(doc.type);
              const FileIcon = fileInfo.icon;

              return (
                <Card
                  key={doc.id}
                  className="hover:shadow-md hover:border-primary/30 transition-all"
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div
                          className={cn(
                            'flex items-center justify-center w-12 h-12 rounded-lg',
                            fileInfo.color
                          )}
                        >
                          <FileIcon className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium truncate">{doc.name}</h4>
                            <Badge variant="outline" className="text-xs">
                              v{doc.version}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="truncate max-w-[200px]">
                              {doc.initiative}
                            </span>
                            <span>•</span>
                            <span>{doc.size}</span>
                            <span>•</span>
                            <span>{doc.uploadedBy}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Download className="w-3 h-3" />
                              {doc.downloadCount}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="text-xs">
                          {getCategoryLabel(doc.category)}
                        </Badge>
                        {getStatusBadge(doc.status)}
                        <span className="text-xs text-muted-foreground">
                          {format(doc.uploadedAt, 'dd/MM/yyyy', { locale: ptBR })}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handlePreview(doc)}
                          title="Visualizar"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDownload(doc)}
                          title="Download"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handlePreview(doc)}>
                              <Eye className="w-4 h-4 mr-2" />
                              Visualizar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDownload(doc)}>
                              <Download className="w-4 h-4 mr-2" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <ExternalLink className="w-4 h-4 mr-2" />
                              Abrir em Nova Aba
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDelete(doc.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Preview Modal */}
        <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                {previewDoc?.name}
              </DialogTitle>
            </DialogHeader>
            {previewDoc && (
              <div className="space-y-4">
                {/* Document Info */}
                <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm text-muted-foreground">Iniciativa</p>
                    <p className="font-medium">{previewDoc.initiative}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tipo</p>
                    <p className="font-medium">{previewDoc.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Versão</p>
                    <p className="font-medium">{previewDoc.version}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tamanho</p>
                    <p className="font-medium">{previewDoc.size}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Categoria</p>
                    <p className="font-medium">{getCategoryLabel(previewDoc.category)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <div className="mt-1">{getStatusBadge(previewDoc.status)}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Upload por</p>
                    <p className="font-medium">{previewDoc.uploadedBy}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Data</p>
                    <p className="font-medium">
                      {format(previewDoc.uploadedAt, "dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                </div>

                {/* Description */}
                {previewDoc.description && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Descrição</p>
                    <p className="text-sm p-3 rounded-lg bg-muted/50">
                      {previewDoc.description}
                    </p>
                  </div>
                )}

                {/* Preview Placeholder */}
                <div className="border rounded-lg p-8 text-center bg-muted/30">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">
                    Pré-visualização do documento não disponível.
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Clique em "Download" para baixar o arquivo completo.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setPreviewDoc(null)}>
                    Fechar
                  </Button>
                  <Button onClick={() => handleDownload(previewDoc)} className="gap-2">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
