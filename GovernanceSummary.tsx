import { useMemo } from 'react';
import { Initiative, PipelinePhase } from '@/types/initiative';
import { phaseChecklists } from '@/data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  CheckCircle2,
  AlertTriangle,
  Shield,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GovernanceSummaryProps {
  initiatives: Initiative[];
}

interface PhaseStats {
  phase: PipelinePhase;
  total: number;
  readyToAdvance: number;
  blocked: number;
}

export function GovernanceSummary({ initiatives }: GovernanceSummaryProps) {
  const stats = useMemo(() => {
    const phaseStats: PhaseStats[] = [];
    
    const phases: PipelinePhase[] = ['Ideia', 'Estudo', 'PoC', 'Piloto', 'Scale', 'Operação'];
    
    phases.forEach(phase => {
      const phaseInitiatives = initiatives.filter(i => i.pipelinePhase === phase);
      const checklist = phaseChecklists.find(c => c.phase === phase);
      
      if (phaseInitiatives.length > 0) {
        // For demo purposes, simulate some initiatives being ready
        const readyCount = Math.floor(phaseInitiatives.length * 0.3); // 30% ready
        
        phaseStats.push({
          phase,
          total: phaseInitiatives.length,
          readyToAdvance: readyCount,
          blocked: phaseInitiatives.length - readyCount,
        });
      }
    });
    
    return phaseStats;
  }, [initiatives]);

  const totalInitiatives = initiatives.length;
  const totalReady = stats.reduce((acc, s) => acc + s.readyToAdvance, 0);
  const totalBlocked = stats.reduce((acc, s) => acc + s.blocked, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Resumo de Governança
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold">{totalInitiatives}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-500/10">
            <div className="text-2xl font-bold text-green-600">{totalReady}</div>
            <div className="text-xs text-green-600">Prontas para Gate</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-500/10">
            <div className="text-2xl font-bold text-amber-600">{totalBlocked}</div>
            <div className="text-xs text-amber-600">Aguardando Validações</div>
          </div>
        </div>

        {/* Phase Breakdown */}
        <div className="space-y-2">
          {stats.map((stat) => (
            <div 
              key={stat.phase}
              className="flex items-center gap-3 p-2 rounded-lg border bg-card"
            >
              <Badge variant="outline" className="w-16 justify-center">
                {stat.phase}
              </Badge>
              <div className="flex-1">
                <Progress 
                  value={(stat.readyToAdvance / stat.total) * 100} 
                  className="h-2"
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1 text-green-600">
                  <CheckCircle2 className="w-3 h-3" />
                  {stat.readyToAdvance}
                </span>
                <span className="text-muted-foreground">/</span>
                <span className="flex items-center gap-1 text-amber-600">
                  <Clock className="w-3 h-3" />
                  {stat.blocked}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 pt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            Pronto para Gate
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-500" />
            Checklist Pendente
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
