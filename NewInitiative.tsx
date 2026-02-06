import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { areas, statuses } from '@/data/mockData';
import { PlusCircle, ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function NewInitiative() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    objectives: '',
    area: '',
    status: 'Em Ideação',
    budgetCapex: '',
    budgetOpex: '',
    trlInitial: '1',
    roiExpected: '',
    riskScore: '5',
    strategicUrgency: '5',
    sponsorName: '',
    sponsorEmail: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Iniciativa criada com sucesso!', {
      description: 'A nova iniciativa foi adicionada ao portfólio.',
    });
    navigate('/portfolio');
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <PlusCircle className="h-6 w-6 text-primary" />
                Nova Iniciativa
              </h1>
              <p className="text-muted-foreground">Cadastre uma nova iniciativa no portfólio</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título da Iniciativa *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ex: Implementação de Sistema de Monitoramento IoT"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descreva a iniciativa em detalhes..."
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="objectives">Objetivos (um por linha)</Label>
                <Textarea
                  id="objectives"
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  placeholder="Objetivo 1&#10;Objetivo 2&#10;Objetivo 3"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="area">Área *</Label>
                  <Select value={formData.area} onValueChange={(v) => setFormData({ ...formData, area: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a área" />
                    </SelectTrigger>
                    <SelectContent>
                      {areas.map((area) => (
                        <SelectItem key={area} value={area}>{area}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status Inicial</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Orçamento</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budgetCapex">CAPEX (R$)</Label>
                <Input
                  id="budgetCapex"
                  type="number"
                  value={formData.budgetCapex}
                  onChange={(e) => setFormData({ ...formData, budgetCapex: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budgetOpex">OPEX Anual (R$)</Label>
                <Input
                  id="budgetOpex"
                  type="number"
                  value={formData.budgetOpex}
                  onChange={(e) => setFormData({ ...formData, budgetOpex: e.target.value })}
                  placeholder="0"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Métricas</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="trlInitial">TRL Inicial (1-9)</Label>
                <Input
                  id="trlInitial"
                  type="number"
                  min="1"
                  max="9"
                  value={formData.trlInitial}
                  onChange={(e) => setFormData({ ...formData, trlInitial: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roiExpected">ROI Esperado (%)</Label>
                <Input
                  id="roiExpected"
                  type="number"
                  value={formData.roiExpected}
                  onChange={(e) => setFormData({ ...formData, roiExpected: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="riskScore">Risco (1-10)</Label>
                <Input
                  id="riskScore"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.riskScore}
                  onChange={(e) => setFormData({ ...formData, riskScore: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="strategicUrgency">Urgência (1-10)</Label>
                <Input
                  id="strategicUrgency"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.strategicUrgency}
                  onChange={(e) => setFormData({ ...formData, strategicUrgency: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sponsor</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sponsorName">Nome do Sponsor</Label>
                <Input
                  id="sponsorName"
                  value={formData.sponsorName}
                  onChange={(e) => setFormData({ ...formData, sponsorName: e.target.value })}
                  placeholder="Nome completo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sponsorEmail">E-mail do Sponsor</Label>
                <Input
                  id="sponsorEmail"
                  type="email"
                  value={formData.sponsorEmail}
                  onChange={(e) => setFormData({ ...formData, sponsorEmail: e.target.value })}
                  placeholder="email@empresa.com"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancelar
            </Button>
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" />
              Salvar Iniciativa
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
