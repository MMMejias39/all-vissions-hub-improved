import { MainLayout } from '@/components/layout/MainLayout';
import { ExecutionView } from '@/components/execution/ExecutionView';
import { mockInitiatives } from '@/data/mockData';

const Execution = () => {
  return (
    <MainLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Visão Execução</h1>
          <p className="text-muted-foreground">
            Timeline, marcos, dependências e KPIs operacionais
          </p>
        </div>
        <ExecutionView initiatives={mockInitiatives} />
      </div>
    </MainLayout>
  );
};

export default Execution;
