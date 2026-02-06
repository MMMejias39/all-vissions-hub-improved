import { MainLayout } from '@/components/layout/MainLayout';
import { PortfolioView } from '@/components/portfolio/PortfolioView';
import { mockInitiatives } from '@/data/mockData';

const Portfolio = () => {
  return (
    <MainLayout>
      <PortfolioView initiatives={mockInitiatives} />
    </MainLayout>
  );
};

export default Portfolio;
