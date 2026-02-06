import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart3, Download, FileText, PieChart, TrendingUp, Calendar,
  Plus, Eye, Check, Loader2, FileSpreadsheet, FileType, Clock,
  Trash2, CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { areas } from '@/data/mockData';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { generatePDFReport, generateExcelReport } from '@/utils/reportGenerator';

interface Report {
  id: string;
  name: string;
  description: string;
  type: string;
  lastGenerated: string;
  icon: React.ElementType;
}

interface GeneratedReport {
  id: string;
  reportId: string;
  reportName: string;
  format: string;
  generatedAt: Date;
  area: string;
  dateRange: string;
  size: string;
  status: 'ready' | 'generating';
}

const defaultReports: Report[] = [
  {
    id: '1',
    name: 'Relatório Executivo do Portfólio',
    description: 'Visão consolidada de todas as iniciativas com KPIs principais',
    type: 'Executivo',
    lastGenerated: '05/01/2026',
    icon: BarChart3,
  },
  {
    id: '2',
    name: 'Status do Pipeline de Inovação',
    description: 'Análise do funil de inovação e taxas de conversão por fase',
    type: 'Operacional',
    lastGenerated: '04/01/2026',
    icon: TrendingUp,
  },
  {
    id: '3',
    name: 'Análise de Riscos',
    description: 'Mapeamento de riscos e ações de mitigação das iniciativas',
    type: 'Risco',
    lastGenerated: '03/01/2026',
    icon: PieChart,
  },
  {
    id: '4',
    name: 'Relatório de Execução Semanal',
    description: 'Status de marcos, dependências e indicadores operacionais',
    type: 'PMO',
    lastGenerated: '07/01/2026',
    icon: Calendar,
  },
  {
    id: '5',
    name: 'Consolidado Financeiro',
    description: 'CAPEX, OPEX e ROI consolidados por área e iniciativa',
    type: 'Financeiro',
    lastGenerated: '01/01/2026',
    icon: FileText,
  },
];

const formatLabels: Record<string, string> = {
  pdf: 'PDF',
  excel: 'Excel',
  powerpoint: 'PowerPoint',
};

const formatIcons: Record<string, React.ElementType> = {
  pdf: FileType,
  excel: FileSpreadsheet,
  powerpoint: FileText,
};

export default function Reports() {
  const [reports, setReports] = useState<Report[]>(defaultReports);
  const [generatedReports, setGeneratedReports] = useState<GeneratedReport[]>([]);
  const [newReportOpen, setNewReportOpen] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedData, setGeneratedData] = useState<any>(null);

  const [newReportData, setNewReportData] = useState({
    name: '',
    description: '',
    type: 'Executivo',
  });

  const [generateOptions, setGenerateOptions] = useState({
    format: 'pdf',
    includeCharts: true,
    includeDetails: true,
    includeRisks: true,
    area: 'all',
    dateRange: 'month',
  });

  const handleCreateReport = () => {
    if (!newReportData.name) {
      toast.error('Digite o nome do relatório');
      return;
    }

    const newReport: Report = {
      id: Date.now().toString(),
      name: newReportData.name,
      description: newReportData.description || 'Relatório personalizado',
      type: newReportData.type,
      lastGenerated: 'Nunca',
      icon: FileText,
    };

    setReports([...reports, newReport]);
    setNewReportOpen(false);
    setNewReportData({ name: '', description: '', type: 'Executivo' });
    toast.success('Relatório criado com sucesso!');
  };

  const handleGenerate = (report: Report) => {
    setSelectedReport(report);
    setGenerateOpen(true);
  };

  const handleStartGeneration = () => {
    setGenerating(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setGenerating(false);
          setGenerateOpen(false);
          
          // Update last generated date
          setReports(reports.map(r => 
            r.id === selectedReport?.id 
              ? { ...r, lastGenerated: new Date().toLocaleDateString('pt-BR') }
              : r
          ));

          // Add to generated reports list
          const newGenerated: GeneratedReport = {
            id: Date.now().toString(),
            reportId: selectedReport?.id || '',
            reportName: selectedReport?.name || '',
            format: generateOptions.format,
            generatedAt: new Date(),
            area: generateOptions.area === 'all' ? 'Todas' : generateOptions.area,
            dateRange: generateOptions.dateRange,
            size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
            status: 'ready',
          };

          setGeneratedReports(prev => [newGenerated, ...prev]);

          // Generate mock data for preview
          setGeneratedData({
            report: selectedReport,
            generatedAt: new Date().toLocaleString('pt-BR'),
            options: generateOptions,
            stats: {
              initiatives: 8,
              totalCapex: 'R$ 18.5M',
              avgProgress: '47%',
              highRisk: 2,
            }
          });
          
          toast.success('Relatório gerado com sucesso!', {
            description: 'O arquivo está disponível na seção "Relatórios Gerados".',
          });
          
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleDownload = (generated: GeneratedReport) => {
    toast.loading(`Gerando ${generated.reportName}...`, { id: 'download' });
    
    // Find the report type from the original report
    const originalReport = reports.find(r => r.id === generated.reportId);
    const reportType = originalReport?.type || 'Executivo';
    
    setTimeout(() => {
      try {
        const reportOptions = {
          format: generated.format,
          includeCharts: true,
          includeDetails: true,
          includeRisks: true,
          area: generated.area === 'Todas' ? 'all' : generated.area,
          dateRange: generated.dateRange,
        };

        if (generated.format === 'pdf') {
          generatePDFReport({
            reportName: generated.reportName,
            reportType,
            options: reportOptions,
          });
        } else if (generated.format === 'excel') {
          generateExcelReport({
            reportName: generated.reportName,
            reportType,
            options: reportOptions,
          });
        } else {
          generatePDFReport({
            reportName: generated.reportName,
            reportType,
            options: reportOptions,
          });
        }
        
        toast.success('Download iniciado!', { 
          id: 'download',
          description: 'O arquivo será salvo na pasta de downloads.',
        });
      } catch (error) {
        toast.error('Erro ao gerar relatório', { id: 'download' });
      }
    }, 300);
  };

  const handleDeleteGenerated = (id: string) => {
    setGeneratedReports(prev => prev.filter(r => r.id !== id));
    toast.success('Relatório removido da lista');
  };

  const handlePreview = (report: Report) => {
    setSelectedReport(report);
    setGeneratedData({
      report: report,
      generatedAt: report.lastGenerated,
      options: generateOptions,
      stats: {
        initiatives: 8,
        totalCapex: 'R$ 18.5M',
        avgProgress: '47%',
        highRisk: 2,
      }
    });
    setPreviewOpen(true);
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              Relatórios
            </h1>
            <p className="text-muted-foreground">Gere e exporte relatórios do portfólio</p>
          </div>
          <Button onClick={() => setNewReportOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Relatório
          </Button>
        </div>

        {/* Generated Reports Section */}
        {generatedReports.length > 0 && (
          <Card className="border-success/30 bg-success/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-success" />
                Relatórios Gerados ({generatedReports.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className={generatedReports.length > 3 ? "h-[200px]" : undefined}>
                <div className="space-y-2">
                  {generatedReports.map((generated) => {
                    const FormatIcon = formatIcons[generated.format] || FileText;
                    return (
                      <div 
                        key={generated.id} 
                        className="flex items-center justify-between p-3 rounded-lg bg-background border hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                            <FormatIcon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{generated.reportName}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Badge variant="outline" className="text-[10px]">
                                {formatLabels[generated.format]}
                              </Badge>
                              <span>•</span>
                              <span>{generated.size}</span>
                              <span>•</span>
                              <Clock className="w-3 h-3" />
                              <span>{format(generated.generatedAt, "dd/MM/yyyy HH:mm", { locale: ptBR })}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => handleDownload(generated)}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Baixar
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteGenerated(generated.id)}
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {/* Report Templates */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Modelos de Relatório</h2>
          <div className="grid gap-4">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <Card key={report.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-semibold">{report.name}</h3>
                          <p className="text-sm text-muted-foreground">{report.description}</p>
                          <div className="flex items-center gap-3 pt-2">
                            <Badge variant="secondary">{report.type}</Badge>
                            <span className="text-xs text-muted-foreground">
                              Última geração: {report.lastGenerated}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handlePreview(report)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Prévia
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={() => handleGenerate(report)}
                        >
                          Gerar Relatório
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* New Report Dialog */}
      <Dialog open={newReportOpen} onOpenChange={setNewReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Relatório</DialogTitle>
            <DialogDescription>
              Crie um novo modelo de relatório personalizado
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reportName">Nome do Relatório *</Label>
              <Input
                id="reportName"
                value={newReportData.name}
                onChange={(e) => setNewReportData({ ...newReportData, name: e.target.value })}
                placeholder="Ex: Relatório Mensal de Progresso"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportDesc">Descrição</Label>
              <Input
                id="reportDesc"
                value={newReportData.description}
                onChange={(e) => setNewReportData({ ...newReportData, description: e.target.value })}
                placeholder="Descreva o conteúdo do relatório"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportType">Tipo</Label>
              <Select 
                value={newReportData.type} 
                onValueChange={(v) => setNewReportData({ ...newReportData, type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Executivo">Executivo</SelectItem>
                  <SelectItem value="Operacional">Operacional</SelectItem>
                  <SelectItem value="Financeiro">Financeiro</SelectItem>
                  <SelectItem value="PMO">PMO</SelectItem>
                  <SelectItem value="Risco">Risco</SelectItem>
                  <SelectItem value="Personalizado">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewReportOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateReport}>
              Criar Relatório
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate Report Dialog */}
      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Gerar Relatório</DialogTitle>
            <DialogDescription>
              {selectedReport?.name}
            </DialogDescription>
          </DialogHeader>
          
          {generating ? (
            <div className="py-8 space-y-4">
              <div className="flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Gerando relatório...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
              <p className="text-xs text-center text-muted-foreground">
                Coletando dados e gerando visualizações
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Formato de Saída</Label>
                  <Select 
                    value={generateOptions.format} 
                    onValueChange={(v) => setGenerateOptions({ ...generateOptions, format: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">
                        <div className="flex items-center gap-2">
                          <FileType className="h-4 w-4" />
                          PDF
                        </div>
                      </SelectItem>
                      <SelectItem value="excel">
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="h-4 w-4" />
                          Excel
                        </div>
                      </SelectItem>
                      <SelectItem value="powerpoint">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          PowerPoint
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Filtrar por Área</Label>
                  <Select 
                    value={generateOptions.area} 
                    onValueChange={(v) => setGenerateOptions({ ...generateOptions, area: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as Áreas</SelectItem>
                      {areas.map(area => (
                        <SelectItem key={area} value={area}>{area}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Período</Label>
                  <Select 
                    value={generateOptions.dateRange} 
                    onValueChange={(v) => setGenerateOptions({ ...generateOptions, dateRange: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Última Semana</SelectItem>
                      <SelectItem value="month">Último Mês</SelectItem>
                      <SelectItem value="quarter">Último Trimestre</SelectItem>
                      <SelectItem value="year">Último Ano</SelectItem>
                      <SelectItem value="all">Todo o Período</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Incluir no Relatório</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="charts"
                        checked={generateOptions.includeCharts}
                        onCheckedChange={(checked) => 
                          setGenerateOptions({ ...generateOptions, includeCharts: !!checked })
                        }
                      />
                      <label htmlFor="charts" className="text-sm">Gráficos e visualizações</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="details"
                        checked={generateOptions.includeDetails}
                        onCheckedChange={(checked) => 
                          setGenerateOptions({ ...generateOptions, includeDetails: !!checked })
                        }
                      />
                      <label htmlFor="details" className="text-sm">Detalhes por iniciativa</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="risks"
                        checked={generateOptions.includeRisks}
                        onCheckedChange={(checked) => 
                          setGenerateOptions({ ...generateOptions, includeRisks: !!checked })
                        }
                      />
                      <label htmlFor="risks" className="text-sm">Análise de riscos</label>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setGenerateOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleStartGeneration}>
                  <Check className="h-4 w-4 mr-2" />
                  Gerar Relatório
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Prévia do Relatório
            </DialogTitle>
            <DialogDescription>
              {selectedReport?.name}
            </DialogDescription>
          </DialogHeader>
          
          {generatedData && (
            <div className="space-y-6 py-4">
              {/* Report Header */}
              <div className="p-4 border rounded-lg bg-muted/30">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{generatedData.report.name}</h3>
                    <p className="text-sm text-muted-foreground">{generatedData.report.description}</p>
                  </div>
                  <Badge>{generatedData.report.type}</Badge>
                </div>
                <div className="mt-3 text-xs text-muted-foreground">
                  Última geração: {generatedData.generatedAt}
                </div>
              </div>

              {/* Stats Summary */}
              <div>
                <h4 className="font-medium mb-3">Resumo Executivo</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-primary/10 text-center">
                    <p className="text-2xl font-bold text-primary">{generatedData.stats.initiatives}</p>
                    <p className="text-xs text-muted-foreground">Iniciativas</p>
                  </div>
                  <div className="p-3 rounded-lg bg-info/10 text-center">
                    <p className="text-2xl font-bold text-info">{generatedData.stats.totalCapex}</p>
                    <p className="text-xs text-muted-foreground">CAPEX Total</p>
                  </div>
                  <div className="p-3 rounded-lg bg-success/10 text-center">
                    <p className="text-2xl font-bold text-success">{generatedData.stats.avgProgress}</p>
                    <p className="text-xs text-muted-foreground">Progresso Médio</p>
                  </div>
                  <div className="p-3 rounded-lg bg-warning/10 text-center">
                    <p className="text-2xl font-bold text-warning">{generatedData.stats.highRisk}</p>
                    <p className="text-xs text-muted-foreground">Alto Risco</p>
                  </div>
                </div>
              </div>

              {/* Chart Placeholder */}
              <div>
                <h4 className="font-medium mb-3">Distribuição por Fase</h4>
                <div className="h-32 rounded-lg border-2 border-dashed border-muted flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">Gráfico de distribuição</p>
                  </div>
                </div>
              </div>

              {/* Sample Table */}
              <div>
                <h4 className="font-medium mb-3">Top Iniciativas</h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-2">Iniciativa</th>
                        <th className="text-left p-2">Área</th>
                        <th className="text-left p-2">Status</th>
                        <th className="text-right p-2">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        <td className="p-2">Sistema IoT</td>
                        <td className="p-2">Digital/IT</td>
                        <td className="p-2"><Badge variant="secondary">Em PoC</Badge></td>
                        <td className="p-2 text-right font-medium">78</td>
                      </tr>
                      <tr className="border-t">
                        <td className="p-2">Digital Twin</td>
                        <td className="p-2">Offshore</td>
                        <td className="p-2"><Badge variant="secondary">Aprovado</Badge></td>
                        <td className="p-2 text-right font-medium">72</td>
                      </tr>
                      <tr className="border-t">
                        <td className="p-2">Manutenção Preditiva</td>
                        <td className="p-2">Manutenção</td>
                        <td className="p-2"><Badge variant="secondary">Em Piloto</Badge></td>
                        <td className="p-2 text-right font-medium">68</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Fechar
            </Button>
            <Button onClick={() => selectedReport && handleGenerate(selectedReport)}>
              Gerar Relatório Completo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
