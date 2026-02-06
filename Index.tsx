import { MainLayout } from '@/components/layout/MainLayout';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { mockInitiatives } from '@/data/mockData';

const Index = () => {
  return (
    <MainLayout>
      <DashboardOverview initiatives={mockInitiatives} />
    </MainLayout>
  );
};

export default Index;
