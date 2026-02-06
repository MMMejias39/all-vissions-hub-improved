import { MainLayout } from '@/components/layout/MainLayout';
import { PipelineView } from '@/components/pipeline/PipelineView';
import { mockInitiatives } from '@/data/mockData';

const Pipeline = () => {
  return (
    <MainLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Visão Pipeline</h1>
          <p className="text-muted-foreground">
            Funil de inovação com gates de decisão e checklists por fase
          </p>
        </div>
        <PipelineView initiatives={mockInitiatives} />
      </div>
    </MainLayout>
  );
};

export default Pipeline;
