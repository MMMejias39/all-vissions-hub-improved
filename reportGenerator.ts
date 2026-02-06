import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Initiative, calculateCompositeScore } from '@/types/initiative';
import { mockInitiatives } from '@/data/mockData';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ReportOptions {
  format: string;
  includeCharts: boolean;
  includeDetails: boolean;
  includeRisks: boolean;
  area: string;
  dateRange: string;
}

interface GenerateReportParams {
  reportName: string;
  reportType: string;
  options: ReportOptions;
}

// A4 dimensions in mm (210 x 297)
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_LEFT = 15;
const MARGIN_RIGHT = 15;
const MARGIN_TOP = 15;
const MARGIN_BOTTOM = 20;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const USABLE_HEIGHT = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM;

// Function to remove accents for PDF compatibility
function removeAccents(str: string): string {
  const accentsMap: Record<string, string> = {
    'á': 'a', 'à': 'a', 'ã': 'a', 'â': 'a', 'ä': 'a',
    'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
    'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i',
    'ó': 'o', 'ò': 'o', 'õ': 'o', 'ô': 'o', 'ö': 'o',
    'ú': 'u', 'ù': 'u', 'û': 'u', 'ü': 'u',
    'ç': 'c', 'ñ': 'n',
    'Á': 'A', 'À': 'A', 'Ã': 'A', 'Â': 'A', 'Ä': 'A',
    'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E',
    'Í': 'I', 'Ì': 'I', 'Î': 'I', 'Ï': 'I',
    'Ó': 'O', 'Ò': 'O', 'Õ': 'O', 'Ô': 'O', 'Ö': 'O',
    'Ú': 'U', 'Ù': 'U', 'Û': 'U', 'Ü': 'U',
    'Ç': 'C', 'Ñ': 'N'
  };
  
  return str.split('').map(char => accentsMap[char] || char).join('');
}

// Wrapper for text that ensures accent-free output
function safeText(text: string): string {
  return removeAccents(text);
}

// Color palette
const COLORS = {
  primary: [0, 82, 133] as [number, number, number],
  primaryLight: [230, 240, 250] as [number, number, number],
  success: [34, 120, 70] as [number, number, number],
  successLight: [230, 250, 240] as [number, number, number],
  warning: [200, 120, 0] as [number, number, number],
  warningLight: [255, 245, 230] as [number, number, number],
  danger: [160, 40, 40] as [number, number, number],
  dangerLight: [255, 235, 235] as [number, number, number],
  info: [50, 110, 150] as [number, number, number],
  infoLight: [235, 245, 255] as [number, number, number],
  purple: [100, 60, 130] as [number, number, number],
  teal: [0, 110, 110] as [number, number, number],
  gray: [100, 100, 100] as [number, number, number],
  grayLight: [245, 245, 245] as [number, number, number],
  chartColors: [
    [0, 82, 133],
    [34, 120, 70],
    [200, 120, 0],
    [50, 110, 150],
    [100, 60, 130],
    [0, 110, 110],
  ] as [number, number, number][],
};

// Helper to check page break
function checkPageBreak(doc: jsPDF, yPosition: number, requiredSpace: number): number {
  if (yPosition + requiredSpace > PAGE_HEIGHT - MARGIN_BOTTOM) {
    doc.addPage();
    return MARGIN_TOP + 10;
  }
  return yPosition;
}

// Draw section header
function drawSectionHeader(doc: jsPDF, title: string, yPosition: number): number {
  yPosition = checkPageBreak(doc, yPosition, 20);
  
  doc.setFillColor(COLORS.primaryLight[0], COLORS.primaryLight[1], COLORS.primaryLight[2]);
  doc.roundedRect(MARGIN_LEFT, yPosition, CONTENT_WIDTH, 10, 2, 2, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.text(safeText(title), MARGIN_LEFT + 5, yPosition + 7);
  
  return yPosition + 15;
}

// Draw analysis text box
function drawAnalysisBox(doc: jsPDF, text: string, yPosition: number, type: 'info' | 'success' | 'warning' | 'danger' = 'info'): number {
  const colors = {
    info: { bg: COLORS.infoLight, border: COLORS.info, text: COLORS.info },
    success: { bg: COLORS.successLight, border: COLORS.success, text: COLORS.success },
    warning: { bg: COLORS.warningLight, border: COLORS.warning, text: COLORS.warning },
    danger: { bg: COLORS.dangerLight, border: COLORS.danger, text: COLORS.danger },
  };
  
  const color = colors[type];
  const safeTextContent = safeText(text);
  const lines = doc.splitTextToSize(safeTextContent, CONTENT_WIDTH - 15);
  const boxHeight = Math.max(lines.length * 4.5 + 8, 18);
  
  yPosition = checkPageBreak(doc, yPosition, boxHeight + 5);
  
  doc.setFillColor(color.bg[0], color.bg[1], color.bg[2]);
  doc.setDrawColor(color.border[0], color.border[1], color.border[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN_LEFT, yPosition, CONTENT_WIDTH, boxHeight, 2, 2, 'FD');
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(color.text[0], color.text[1], color.text[2]);
  doc.text(lines, MARGIN_LEFT + 5, yPosition + 6);
  
  return yPosition + boxHeight + 5;
}

// Draw KPI cards in a row
function drawKPICards(doc: jsPDF, kpis: { label: string; value: string; color: [number, number, number] }[], yPosition: number): number {
  yPosition = checkPageBreak(doc, yPosition, 30);
  
  const cardWidth = (CONTENT_WIDTH - (kpis.length - 1) * 3) / kpis.length;
  
  kpis.forEach((kpi, index) => {
    const x = MARGIN_LEFT + index * (cardWidth + 3);
    
    doc.setFillColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.roundedRect(x, yPosition, cardWidth, 22, 2, 2, 'F');
    
  doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(safeText(kpi.value), x + cardWidth / 2, yPosition + 10, { align: 'center' });
    
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(safeText(kpi.label), x + cardWidth / 2, yPosition + 17, { align: 'center' });
  });
  
  return yPosition + 28;
}

// Draw horizontal bar chart with page break support
function drawHorizontalBarChart(doc: jsPDF, data: { label: string; value: number; color?: [number, number, number] }[], startX: number, startY: number, chartWidth: number, maxBars: number = 8): number {
  const displayData = data.slice(0, maxBars);
  const maxValue = Math.max(...displayData.map(d => d.value), 1);
  const barHeight = 10;
  const barGap = 3;
  const labelWidth = 55;
  const barAreaWidth = chartWidth - labelWidth - 25;
  
  // Calculate total required height
  const totalChartHeight = displayData.length * (barHeight + barGap) + 5;
  
  // Check if we need a page break before starting
  let yPosition = checkPageBreak(doc, startY, totalChartHeight);
  
  displayData.forEach((item, index) => {
    const y = yPosition + index * (barHeight + barGap);
    const barWidth = Math.max((item.value / maxValue) * barAreaWidth, 3);
    
    // Label
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 50, 50);
    const label = item.label.length > 15 ? item.label.substring(0, 14) + '...' : item.label;
    doc.text(safeText(label), startX, y + 7);
    
    // Bar background
    doc.setFillColor(COLORS.grayLight[0], COLORS.grayLight[1], COLORS.grayLight[2]);
    doc.roundedRect(startX + labelWidth, y, barAreaWidth, barHeight, 1, 1, 'F');
    
    // Bar
    const color = item.color || COLORS.chartColors[index % COLORS.chartColors.length];
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(startX + labelWidth, y, barWidth, barHeight, 1, 1, 'F');
    
    // Value
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50, 50, 50);
    doc.text(item.value.toString(), startX + labelWidth + barAreaWidth + 5, y + 7);
  });
  
  return yPosition + totalChartHeight;
}

// Draw simple pie chart with legend - returns required height
function getPieChartHeight(data: { label: string; value: number; color: [number, number, number] }[], radius: number): number {
  return Math.max(radius * 2 + 10, data.length * 10 + 10);
}

// Draw simple pie chart with legend with page break support
function drawPieChartWithLegend(doc: jsPDF, data: { label: string; value: number; color: [number, number, number] }[], startY: number, radius: number): number {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return startY;
  
  const chartHeight = getPieChartHeight(data, radius);
  
  // Check for page break
  const yPosition = checkPageBreak(doc, startY, chartHeight);
  
  const centerX = MARGIN_LEFT + 40;
  const centerY = yPosition + radius + 5;
  
  let startAngle = -Math.PI / 2;
  
  data.forEach((item) => {
    const sliceAngle = (item.value / total) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;
    
    doc.setFillColor(item.color[0], item.color[1], item.color[2]);
    
    const points: [number, number][] = [[centerX, centerY]];
    const segments = Math.max(Math.floor(sliceAngle * 15), 2);
    
    for (let i = 0; i <= segments; i++) {
      const angle = startAngle + (sliceAngle * i) / segments;
      points.push([
        centerX + radius * Math.cos(angle),
        centerY + radius * Math.sin(angle),
      ]);
    }
    
    if (points.length > 2) {
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.5);
      const firstPoint = points[0];
      doc.moveTo(firstPoint[0], firstPoint[1]);
      for (let i = 1; i < points.length; i++) {
        doc.lineTo(points[i][0], points[i][1]);
      }
      doc.lineTo(firstPoint[0], firstPoint[1]);
      doc.fill();
    }
    
    startAngle = endAngle;
  });
  
  // Legend
  const legendX = centerX + radius + 15;
  let legendY = centerY - (data.length * 8) / 2;
  
  data.forEach((item) => {
    doc.setFillColor(item.color[0], item.color[1], item.color[2]);
    doc.rect(legendX, legendY - 3, 6, 6, 'F');
    
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 50, 50);
    const percentage = Math.round((item.value / total) * 100);
    doc.text(safeText(`${item.label} (${item.value} - ${percentage}%)`), legendX + 10, legendY + 1);
    
    legendY += 10;
  });
  
  return yPosition + chartHeight;
}

// Generate Executive Report
function generateExecutiveReport(doc: jsPDF, initiatives: Initiative[], options: ReportOptions, yPosition: number): number {
  // Calculate metrics
  const totalInitiatives = initiatives.length;
  const avgScore = Math.round(initiatives.reduce((sum, i) => sum + calculateCompositeScore(i), 0) / totalInitiatives) || 0;
  const totalCapex = initiatives.reduce((sum, i) => sum + i.budgetCapex, 0);
  const totalOpex = initiatives.reduce((sum, i) => sum + i.budgetOpex, 0);
  const avgProgress = Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / totalInitiatives) || 0;
  const highRisk = initiatives.filter(i => i.riskScore >= 7).length;
  const avgTRL = (initiatives.reduce((sum, i) => sum + i.trlCurrent, 0) / totalInitiatives).toFixed(1);
  const avgROI = Math.round(initiatives.reduce((sum, i) => sum + i.roiExpected, 0) / totalInitiatives) || 0;
  const approved = initiatives.filter(i => i.status === 'Aprovado').length;
  const implemented = initiatives.filter(i => i.status === 'Implantado').length;
  
  // Section: KPIs
  yPosition = drawSectionHeader(doc, 'INDICADORES-CHAVE DE DESEMPENHO', yPosition);
  
  const kpis = [
    { label: 'Iniciativas', value: totalInitiatives.toString(), color: COLORS.primary },
    { label: 'Score Medio', value: avgScore.toString(), color: avgScore >= 70 ? COLORS.success : avgScore >= 50 ? COLORS.warning : COLORS.danger },
    { label: 'CAPEX Total', value: `R$ ${(totalCapex / 1000000).toFixed(1)}M`, color: COLORS.info },
    { label: 'Progresso', value: `${avgProgress}%`, color: avgProgress >= 60 ? COLORS.success : avgProgress >= 40 ? COLORS.warning : COLORS.danger },
  ];
  yPosition = drawKPICards(doc, kpis, yPosition);
  
  const kpis2 = [
    { label: 'TRL Medio', value: avgTRL, color: COLORS.teal },
    { label: 'ROI Medio', value: `${avgROI}%`, color: COLORS.purple },
    { label: 'Aprovadas', value: approved.toString(), color: COLORS.success },
    { label: 'Alto Risco', value: highRisk.toString(), color: highRisk > 3 ? COLORS.danger : COLORS.warning },
  ];
  yPosition = drawKPICards(doc, kpis2, yPosition);
  
  // Analysis text
  const healthStatus = avgProgress >= 60 && avgScore >= 60 ? 'saudável' : avgProgress >= 40 ? 'atenção' : 'crítica';
  const riskAnalysis = highRisk === 0 ? 'Não há iniciativas de alto risco' : 
    highRisk <= 2 ? `${highRisk} iniciativa(s) requer(em) atenção especial devido ao alto risco` :
    `ALERTA: ${highRisk} iniciativas apresentam alto risco e necessitam de plano de mitigação urgente`;
  
  const analysis = `ANÁLISE EXECUTIVA: O portfólio apresenta situação ${healthStatus}. ` +
    `O progresso médio é de ${avgProgress}% com score composto de ${avgScore} pontos. ` +
    `${riskAnalysis}. ` +
    `O investimento total (CAPEX + OPEX) é de R$ ${((totalCapex + totalOpex) / 1000000).toFixed(1)}M ` +
    `com retorno médio esperado de ${avgROI}%. ` +
    `Foram implementadas ${implemented} iniciativas até o momento.`;
  
  yPosition = drawAnalysisBox(doc, analysis, yPosition, healthStatus === 'saudável' ? 'success' : healthStatus === 'atenção' ? 'warning' : 'danger');
  
  // Distribution by Status
  yPosition = drawSectionHeader(doc, 'DISTRIBUICAO POR STATUS', yPosition);
  
  const statusData = [
    { label: 'Aprovado', value: initiatives.filter(i => i.status === 'Aprovado').length, color: COLORS.success },
    { label: 'Em Analise', value: initiatives.filter(i => i.status === 'Em Análise').length, color: COLORS.warning },
    { label: 'Em PoC', value: initiatives.filter(i => i.status === 'Em PoC').length, color: COLORS.purple },
    { label: 'Em Piloto', value: initiatives.filter(i => i.status === 'Em Piloto').length, color: COLORS.teal },
    { label: 'Implantado', value: initiatives.filter(i => i.status === 'Implantado').length, color: COLORS.info },
    { label: 'Pausado', value: initiatives.filter(i => i.status === 'Pausado').length, color: COLORS.danger },
  ].filter(s => s.value > 0);
  
  yPosition = drawPieChartWithLegend(doc, statusData, yPosition, 25);
  
  // Distribution by Area
  yPosition = drawSectionHeader(doc, 'DISTRIBUICAO POR AREA', yPosition);
  
  const areaGroups = initiatives.reduce((acc, init) => {
    acc[init.area] = (acc[init.area] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const areaData = Object.entries(areaGroups)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value], index) => ({
      label,
      value,
      color: COLORS.chartColors[index % COLORS.chartColors.length],
    }));
  
  yPosition = drawHorizontalBarChart(doc, areaData, MARGIN_LEFT, yPosition, CONTENT_WIDTH, 6);
  
  // Top Initiatives Table
  if (options.includeDetails) {
    yPosition = checkPageBreak(doc, yPosition, 80);
    yPosition = drawSectionHeader(doc, 'TOP 10 INICIATIVAS POR SCORE', yPosition);
    
    const topInitiatives = [...initiatives]
      .sort((a, b) => calculateCompositeScore(b) - calculateCompositeScore(a))
      .slice(0, 10);
    
    const tableData = topInitiatives.map((i, idx) => [
      (idx + 1).toString(),
      safeText(i.title.substring(0, 28) + (i.title.length > 28 ? '...' : '')),
      safeText(i.area.substring(0, 12)),
      `${i.trlCurrent}`,
      `${i.roiExpected}%`,
      `${i.riskScore}`,
      `${i.progress}%`,
      calculateCompositeScore(i).toString(),
    ]);
    
    autoTable(doc, {
      startY: yPosition,
      head: [['#', 'Iniciativa', 'Área', 'TRL', 'ROI', 'Risco', 'Prog.', 'Score']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: COLORS.primary, fontSize: 7, fontStyle: 'bold', cellPadding: 2 },
      bodyStyles: { fontSize: 7, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 50 },
        2: { cellWidth: 25 },
        3: { cellWidth: 12, halign: 'center' },
        4: { cellWidth: 15, halign: 'center' },
        5: { cellWidth: 12, halign: 'center' },
        6: { cellWidth: 15, halign: 'center' },
        7: { cellWidth: 15, halign: 'center' },
      },
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: MARGIN_TOP, bottom: MARGIN_BOTTOM },
      tableWidth: CONTENT_WIDTH,
      showHead: 'everyPage',
    });
    
    yPosition = (doc as any).lastAutoTable.finalY + 8;
    
    // Table analysis
    const topScore = calculateCompositeScore(topInitiatives[0]);
    const bottomScore = calculateCompositeScore(topInitiatives[topInitiatives.length - 1]);
    const tableAnalysis = `As top 10 iniciativas apresentam scores entre ${bottomScore} e ${topScore}. ` +
      `A líder "${topInitiatives[0].title}" está na área de ${topInitiatives[0].area} com TRL ${topInitiatives[0].trlCurrent} e ROI de ${topInitiatives[0].roiExpected}%.`;
    yPosition = drawAnalysisBox(doc, tableAnalysis, yPosition, 'info');
  }
  
  return yPosition;
}

// Generate Pipeline Report
function generatePipelineReport(doc: jsPDF, initiatives: Initiative[], options: ReportOptions, yPosition: number): number {
  const phases = ['Ideia', 'Estudo', 'PoC', 'Piloto', 'Scale', 'Operacao'];
  
  yPosition = drawSectionHeader(doc, 'VISAO GERAL DO PIPELINE DE INOVACAO', yPosition);
  
  // Calculate phase metrics
  const phaseData = phases.map((phase, index) => {
    const phaseInit = initiatives.filter(i => i.pipelinePhase === phase);
    return {
      phase,
      count: phaseInit.length,
      avgProgress: Math.round(phaseInit.reduce((sum, i) => sum + i.progress, 0) / (phaseInit.length || 1)),
      avgROI: Math.round(phaseInit.reduce((sum, i) => sum + i.roiExpected, 0) / (phaseInit.length || 1)),
      color: COLORS.chartColors[index % COLORS.chartColors.length],
    };
  });
  
  // Funnel KPIs
  const totalIdeas = phaseData[0].count + phaseData[1].count;
  const inExecution = phaseData[2].count + phaseData[3].count + phaseData[4].count;
  const operational = phaseData[5].count;
  const conversionRate = totalIdeas > 0 ? Math.round((operational / totalIdeas) * 100) : 0;
  
  const kpis = [
    { label: 'Em Ideacao/Estudo', value: totalIdeas.toString(), color: COLORS.purple },
    { label: 'Em Execucao', value: inExecution.toString(), color: COLORS.warning },
    { label: 'Em Operacao', value: operational.toString(), color: COLORS.success },
    { label: 'Taxa Conversao', value: `${conversionRate}%`, color: COLORS.info },
  ];
  yPosition = drawKPICards(doc, kpis, yPosition);
  
  // Funnel visualization - the horizontal bar chart now handles page breaks internally
  const funnelData = phaseData.map(p => ({ label: p.phase, value: p.count }));
  yPosition = drawHorizontalBarChart(doc, funnelData, MARGIN_LEFT, yPosition, CONTENT_WIDTH, 6);
  
  // Pipeline Analysis
  const bottleneck = phaseData.reduce((acc, p) => p.count > acc.count ? p : acc, phaseData[0]);
  const emptyPhases = phaseData.filter(p => p.count === 0).map(p => p.phase);
  
  let pipelineAnalysis = `ANALISE DO PIPELINE: O funil possui ${initiatives.length} iniciativas distribuidas em ${6 - emptyPhases.length} fases. `;
  pipelineAnalysis += `A fase "${bottleneck.phase}" concentra o maior numero (${bottleneck.count}) de iniciativas. `;
  if (emptyPhases.length > 0) {
    pipelineAnalysis += `As fases ${emptyPhases.join(', ')} estao vazias, indicando possivel gap no fluxo de inovacao. `;
  }
  pipelineAnalysis += `A taxa de conversao de ideia para operacao e de ${conversionRate}%.`;
  
  yPosition = drawAnalysisBox(doc, pipelineAnalysis, yPosition, conversionRate >= 30 ? 'success' : conversionRate >= 15 ? 'warning' : 'info');
  
  // Conversion rates
  yPosition = drawSectionHeader(doc, 'TAXAS DE CONVERSAO ENTRE FASES', yPosition);
  
  phases.slice(0, -1).forEach((phase, index) => {
    const current = phaseData[index].count;
    const next = phaseData[index + 1].count;
    const rate = current > 0 ? Math.round((next / current) * 100) : 0;
    
    yPosition = checkPageBreak(doc, yPosition, 15);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 50, 50);
    doc.text(safeText(`${phase} -> ${phases[index + 1]}`), MARGIN_LEFT, yPosition);
    
    // Progress bar
    const barWidth = 80;
    doc.setFillColor(COLORS.grayLight[0], COLORS.grayLight[1], COLORS.grayLight[2]);
    doc.roundedRect(MARGIN_LEFT + 45, yPosition - 5, barWidth, 8, 2, 2, 'F');
    
    const color = rate >= 50 ? COLORS.success : rate >= 25 ? COLORS.warning : COLORS.danger;
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(MARGIN_LEFT + 45, yPosition - 5, Math.min(rate * 0.8, barWidth), 8, 2, 2, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.text(`${rate}%`, MARGIN_LEFT + 130, yPosition);
    yPosition += 12;
  });
  
  yPosition += 5;
  
  // Phase details table
  if (options.includeDetails) {
    yPosition = checkPageBreak(doc, yPosition, 60);
    yPosition = drawSectionHeader(doc, 'DETALHAMENTO POR FASE', yPosition);
    
    const tableData = phaseData.map(p => [
      safeText(p.phase),
      p.count.toString(),
      `${p.avgProgress}%`,
      `${p.avgROI}%`,
    ]);
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Fase', 'Iniciativas', 'Progresso Medio', 'ROI Medio']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: COLORS.primary, fontSize: 8, fontStyle: 'bold', cellPadding: 3 },
      bodyStyles: { fontSize: 8, cellPadding: 3 },
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: MARGIN_TOP, bottom: MARGIN_BOTTOM },
      tableWidth: CONTENT_WIDTH,
      showHead: 'everyPage',
    });
    
    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }
  
  return yPosition;
}

// Generate Risk Report
function generateRiskReport(doc: jsPDF, initiatives: Initiative[], options: ReportOptions, yPosition: number): number {
  yPosition = drawSectionHeader(doc, 'RESUMO DE RISCOS DO PORTFOLIO', yPosition);
  
  const highRisk = initiatives.filter(i => i.riskScore >= 7);
  const mediumRisk = initiatives.filter(i => i.riskScore >= 4 && i.riskScore < 7);
  const lowRisk = initiatives.filter(i => i.riskScore < 4);
  const avgRisk = (initiatives.reduce((sum, i) => sum + i.riskScore, 0) / initiatives.length).toFixed(1);
  
  // Risk KPIs
  const kpis = [
    { label: 'Alto Risco (>=7)', value: highRisk.length.toString(), color: COLORS.danger },
    { label: 'Medio Risco (4-6)', value: mediumRisk.length.toString(), color: COLORS.warning },
    { label: 'Baixo Risco (<4)', value: lowRisk.length.toString(), color: COLORS.success },
    { label: 'Risco Medio', value: avgRisk, color: parseFloat(avgRisk) >= 6 ? COLORS.danger : parseFloat(avgRisk) >= 4 ? COLORS.warning : COLORS.success },
  ];
  yPosition = drawKPICards(doc, kpis, yPosition);
  
  // Risk distribution pie chart
  const riskDistribution = [
    { label: 'Alto', value: highRisk.length, color: COLORS.danger },
    { label: 'Medio', value: mediumRisk.length, color: COLORS.warning },
    { label: 'Baixo', value: lowRisk.length, color: COLORS.success },
  ].filter(r => r.value > 0);
  
  yPosition = drawPieChartWithLegend(doc, riskDistribution, yPosition, 22);
  
  // Risk Analysis
  const riskLevel = parseFloat(avgRisk) >= 6 ? 'alto' : parseFloat(avgRisk) >= 4 ? 'moderado' : 'baixo';
  let riskAnalysis = `ANALISE DE RISCOS: O portfolio apresenta nivel de risco ${riskLevel} (media ${avgRisk}/10). `;
  
  if (highRisk.length > 0) {
    const highRiskAreas = [...new Set(highRisk.map(i => i.area))];
    riskAnalysis += `As ${highRisk.length} iniciativas de alto risco estao concentradas em: ${highRiskAreas.join(', ')}. `;
    riskAnalysis += `RECOMENDACAO: Implementar planos de mitigacao imediatos e revisao quinzenal para essas iniciativas. `;
  } else {
    riskAnalysis += `Nao ha iniciativas de alto risco, indicando boa gestao de riscos no portfolio. `;
  }
  
  const exposedBudget = highRisk.reduce((sum, i) => sum + i.budgetCapex, 0);
  riskAnalysis += `O valor em risco alto totaliza R$ ${(exposedBudget / 1000000).toFixed(1)}M.`;
  
  yPosition = drawAnalysisBox(doc, riskAnalysis, yPosition, highRisk.length > 3 ? 'danger' : highRisk.length > 0 ? 'warning' : 'success');
  
  // Risk by area
  yPosition = drawSectionHeader(doc, 'RISCO MEDIO POR AREA', yPosition);
  
  const areaRisks = initiatives.reduce((acc, init) => {
    if (!acc[init.area]) acc[init.area] = { total: 0, count: 0 };
    acc[init.area].total += init.riskScore;
    acc[init.area].count += 1;
    return acc;
  }, {} as Record<string, { total: number; count: number }>);
  
  const areaRiskData = Object.entries(areaRisks)
    .map(([area, data]) => ({
      label: area,
      value: Math.round((data.total / data.count) * 10) / 10,
      color: (data.total / data.count) >= 7 ? COLORS.danger : 
             (data.total / data.count) >= 4 ? COLORS.warning : COLORS.success,
    }))
    .sort((a, b) => b.value - a.value);
  
  yPosition = drawHorizontalBarChart(doc, areaRiskData, MARGIN_LEFT, yPosition, CONTENT_WIDTH, 6);
  
  // High risk initiatives detail
  if (options.includeRisks && highRisk.length > 0) {
    yPosition = checkPageBreak(doc, yPosition, 40);
    yPosition = drawSectionHeader(doc, 'INICIATIVAS DE ALTO RISCO - ANALISE DETALHADA', yPosition);
    
    highRisk.slice(0, 5).forEach(init => {
      yPosition = checkPageBreak(doc, yPosition, 35);
      
      doc.setFillColor(COLORS.dangerLight[0], COLORS.dangerLight[1], COLORS.dangerLight[2]);
      doc.setDrawColor(COLORS.danger[0], COLORS.danger[1], COLORS.danger[2]);
      doc.setLineWidth(0.3);
      doc.roundedRect(MARGIN_LEFT, yPosition, CONTENT_WIDTH, 30, 2, 2, 'FD');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(COLORS.danger[0], COLORS.danger[1], COLORS.danger[2]);
      doc.text(safeText(`${init.title} (Risco: ${init.riskScore}/10)`), MARGIN_LEFT + 5, yPosition + 8);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(50, 50, 50);
      doc.text(safeText(`Area: ${init.area} | Fase: ${init.pipelinePhase} | Progresso: ${init.progress}% | CAPEX: R$ ${(init.budgetCapex / 1000000).toFixed(1)}M`), MARGIN_LEFT + 5, yPosition + 16);
      
      if (init.risks.length > 0) {
        const riskText = init.risks[0].description.substring(0, 80) + (init.risks[0].description.length > 80 ? '...' : '');
        doc.text(safeText(`Risco: ${riskText}`), MARGIN_LEFT + 5, yPosition + 24);
      }
      
      yPosition += 35;
    });
  }
  
  return yPosition;
}

// Generate PMO Report
function generatePMOReport(doc: jsPDF, initiatives: Initiative[], options: ReportOptions, yPosition: number): number {
  yPosition = drawSectionHeader(doc, 'RELATORIO DE EXECUCAO - PMO', yPosition);
  
  // Calculate metrics
  const avgProgress = Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length) || 0;
  const onTrack = initiatives.filter(i => i.progress >= 50).length;
  const delayed = initiatives.filter(i => i.progress < 30).length;
  const totalMilestones = initiatives.reduce((sum, i) => sum + i.milestones.length, 0);
  const completedMilestones = initiatives.reduce((sum, i) => sum + i.milestones.filter(m => m.completed).length, 0);
  const milestoneRate = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
  
  // Execution KPIs
  const kpis = [
    { label: 'Progresso Medio', value: `${avgProgress}%`, color: avgProgress >= 60 ? COLORS.success : avgProgress >= 40 ? COLORS.warning : COLORS.danger },
    { label: 'No Prazo', value: onTrack.toString(), color: COLORS.success },
    { label: 'Atrasados', value: delayed.toString(), color: delayed > 2 ? COLORS.danger : COLORS.warning },
    { label: 'Marcos', value: `${completedMilestones}/${totalMilestones}`, color: COLORS.info },
  ];
  yPosition = drawKPICards(doc, kpis, yPosition);
  
  // Execution Analysis
  const executionStatus = avgProgress >= 60 ? 'positiva' : avgProgress >= 40 ? 'moderada' : 'preocupante';
  let pmoAnalysis = `ANALISE DE EXECUCAO: A performance geral e ${executionStatus} com ${avgProgress}% de progresso medio. `;
  pmoAnalysis += `${onTrack} iniciativas estao no prazo e ${delayed} apresentam atraso significativo. `;
  pmoAnalysis += `Taxa de conclusao de marcos: ${milestoneRate}% (${completedMilestones} de ${totalMilestones}). `;
  
  if (delayed > 0) {
    const delayedList = initiatives.filter(i => i.progress < 30).slice(0, 3).map(i => i.title).join(', ');
    pmoAnalysis += `ATENCAO: Iniciativas criticas com baixo progresso: ${delayedList}.`;
  }
  
  yPosition = drawAnalysisBox(doc, pmoAnalysis, yPosition, avgProgress >= 60 ? 'success' : avgProgress >= 40 ? 'warning' : 'danger');
  
  // Progress by initiative
  yPosition = drawSectionHeader(doc, 'PROGRESSO POR INICIATIVA', yPosition);
  
  const sortedByProgress = [...initiatives].sort((a, b) => a.progress - b.progress);
  const progressData = sortedByProgress.slice(0, 10).map(init => ({
    label: init.title,
    value: init.progress,
    color: init.progress >= 70 ? COLORS.success : init.progress >= 40 ? COLORS.warning : COLORS.danger,
  }));
  
  yPosition = drawHorizontalBarChart(doc, progressData, MARGIN_LEFT, yPosition, CONTENT_WIDTH, 10);
  
  // Milestones timeline
  if (options.includeDetails) {
    yPosition = checkPageBreak(doc, yPosition, 80);
    yPosition = drawSectionHeader(doc, 'PROXIMOS MARCOS PENDENTES', yPosition);
    
    const upcomingMilestones: { initiative: string; milestone: string; date: Date; completed: boolean }[] = [];
    initiatives.forEach(init => {
      init.milestones.forEach(m => {
        upcomingMilestones.push({
          initiative: init.title,
          milestone: m.title,
          date: new Date(m.date),
          completed: m.completed,
        });
      });
    });
    
    const pendingMilestones = upcomingMilestones
      .filter(m => !m.completed)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 8);
    
    if (pendingMilestones.length > 0) {
      const tableData = pendingMilestones.map(m => {
        const isPast = m.date < new Date();
        return [
          format(m.date, 'dd/MM/yy'),
          safeText(m.initiative.substring(0, 25) + (m.initiative.length > 25 ? '...' : '')),
          safeText(m.milestone.substring(0, 30) + (m.milestone.length > 30 ? '...' : '')),
          isPast ? 'ATRASADO' : 'Pendente',
        ];
      });
      
      autoTable(doc, {
        startY: yPosition,
        head: [['Data', 'Iniciativa', 'Marco', 'Status']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: COLORS.primary, fontSize: 8, fontStyle: 'bold', cellPadding: 2 },
        bodyStyles: { fontSize: 7, cellPadding: 2 },
        margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: MARGIN_TOP, bottom: MARGIN_BOTTOM },
        tableWidth: CONTENT_WIDTH,
        showHead: 'everyPage',
        didParseCell: (data) => {
          if (data.column.index === 3 && data.cell.text[0] === 'ATRASADO') {
            data.cell.styles.textColor = COLORS.danger;
            data.cell.styles.fontStyle = 'bold';
          }
        },
      });
      
      yPosition = (doc as any).lastAutoTable.finalY + 8;
      
      const overdue = pendingMilestones.filter(m => m.date < new Date()).length;
      if (overdue > 0) {
        yPosition = drawAnalysisBox(doc, `ALERTA: ${overdue} marco(s) em atraso requerem atencao imediata do PMO.`, yPosition, 'danger');
      }
    }
  }
  
  return yPosition;
}

// Generate Financial Report
function generateFinancialReport(doc: jsPDF, initiatives: Initiative[], options: ReportOptions, yPosition: number): number {
  yPosition = drawSectionHeader(doc, 'CONSOLIDADO FINANCEIRO DO PORTFOLIO', yPosition);
  
  // Calculate totals
  const totalCapex = initiatives.reduce((sum, i) => sum + i.budgetCapex, 0);
  const totalOpex = initiatives.reduce((sum, i) => sum + i.budgetOpex, 0);
  const totalBudget = totalCapex + totalOpex;
  const avgROI = Math.round(initiatives.reduce((sum, i) => sum + i.roiExpected, 0) / initiatives.length) || 0;
  const totalExpectedReturn = initiatives.reduce((sum, i) => sum + (i.budgetCapex * i.roiExpected / 100), 0);
  const paybackRatio = totalCapex > 0 ? (totalExpectedReturn / totalCapex * 100).toFixed(0) : '0';
  
  // Financial KPIs
  const kpis = [
    { label: 'CAPEX Total', value: `R$ ${(totalCapex / 1000000).toFixed(1)}M`, color: COLORS.primary },
    { label: 'OPEX Total', value: `R$ ${(totalOpex / 1000000).toFixed(1)}M`, color: COLORS.info },
    { label: 'ROI Medio', value: `${avgROI}%`, color: avgROI >= 30 ? COLORS.success : avgROI >= 15 ? COLORS.warning : COLORS.danger },
    { label: 'Retorno Esperado', value: `R$ ${(totalExpectedReturn / 1000000).toFixed(1)}M`, color: COLORS.success },
  ];
  yPosition = drawKPICards(doc, kpis, yPosition);
  
  // Financial Analysis
  const investmentHealth = avgROI >= 25 ? 'excelente' : avgROI >= 15 ? 'adequado' : 'abaixo do esperado';
  let financialAnalysis = `ANALISE FINANCEIRA: O portfolio apresenta retorno ${investmentHealth}. `;
  financialAnalysis += `O investimento total e de R$ ${(totalBudget / 1000000).toFixed(1)}M (${Math.round(totalCapex / totalBudget * 100)}% CAPEX, ${Math.round(totalOpex / totalBudget * 100)}% OPEX). `;
  financialAnalysis += `O retorno esperado de R$ ${(totalExpectedReturn / 1000000).toFixed(1)}M representa ${paybackRatio}% do CAPEX investido. `;
  
  const topROI = [...initiatives].sort((a, b) => b.roiExpected - a.roiExpected)[0];
  if (topROI) {
    financialAnalysis += `Destaque: "${topROI.title}" com ROI de ${topROI.roiExpected}%.`;
  }
  
  yPosition = drawAnalysisBox(doc, financialAnalysis, yPosition, avgROI >= 25 ? 'success' : avgROI >= 15 ? 'warning' : 'info');
  
  // Budget by Area
  yPosition = drawSectionHeader(doc, 'DISTRIBUICAO DE ORCAMENTO POR AREA', yPosition);
  
  const areaBudgets = initiatives.reduce((acc, init) => {
    if (!acc[init.area]) acc[init.area] = { capex: 0, opex: 0 };
    acc[init.area].capex += init.budgetCapex;
    acc[init.area].opex += init.budgetOpex;
    return acc;
  }, {} as Record<string, { capex: number; opex: number }>);
  
  const budgetData = Object.entries(areaBudgets)
    .sort((a, b) => (b[1].capex + b[1].opex) - (a[1].capex + a[1].opex))
    .slice(0, 6)
    .map(([label, data], index) => ({
      label,
      value: Math.round((data.capex + data.opex) / 1000000 * 10) / 10,
      color: COLORS.chartColors[index % COLORS.chartColors.length],
    }));
  
  yPosition = drawHorizontalBarChart(doc, budgetData, MARGIN_LEFT, yPosition, CONTENT_WIDTH, 6);
  
  // ROI Analysis Table
  yPosition = checkPageBreak(doc, yPosition, 80);
  yPosition = drawSectionHeader(doc, 'ANALISE DE ROI POR INICIATIVA', yPosition);
  
  const roiData = [...initiatives]
    .sort((a, b) => b.roiExpected - a.roiExpected)
    .slice(0, 10);
  
  const tableData = roiData.map(i => [
    safeText(i.title.substring(0, 25) + (i.title.length > 25 ? '...' : '')),
    `R$ ${(i.budgetCapex / 1000000).toFixed(2)}M`,
    `R$ ${(i.budgetOpex / 1000000).toFixed(2)}M`,
    `${i.roiExpected}%`,
    `R$ ${((i.budgetCapex * i.roiExpected / 100) / 1000000).toFixed(2)}M`,
  ]);
  
  autoTable(doc, {
    startY: yPosition,
    head: [['Iniciativa', 'CAPEX', 'OPEX', 'ROI', 'Retorno']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: COLORS.primary, fontSize: 8, fontStyle: 'bold', cellPadding: 2 },
    bodyStyles: { fontSize: 7, cellPadding: 2 },
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: MARGIN_TOP, bottom: MARGIN_BOTTOM },
    tableWidth: CONTENT_WIDTH,
    showHead: 'everyPage',
  });
  
  yPosition = (doc as any).lastAutoTable.finalY + 8;
  
  // Total summary - check page break
  yPosition = checkPageBreak(doc, yPosition, 20);
  
  doc.setFillColor(COLORS.successLight[0], COLORS.successLight[1], COLORS.successLight[2]);
  doc.roundedRect(MARGIN_LEFT, yPosition, CONTENT_WIDTH, 15, 2, 2, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(COLORS.success[0], COLORS.success[1], COLORS.success[2]);
  doc.text(safeText(`RETORNO TOTAL ESPERADO: R$ ${(totalExpectedReturn / 1000000).toFixed(2)}M`), MARGIN_LEFT + 5, yPosition + 10);
  
  return yPosition + 20;
}

export function generatePDFReport({ reportName, reportType, options }: GenerateReportParams): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  // Filter initiatives
  let initiatives = [...mockInitiatives];
  if (options.area !== 'all') {
    initiatives = initiatives.filter(i => i.area === options.area);
  }
  
  // Header
  doc.setFillColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.rect(0, 0, PAGE_WIDTH, 32, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(safeText(reportName), MARGIN_LEFT, 15);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const subtitle = `${reportType} | Gerado em: ${format(new Date(), "dd/MM/yyyy 'as' HH:mm", { locale: ptBR })}`;
  doc.text(safeText(subtitle), MARGIN_LEFT, 23);
  
  if (options.area !== 'all') {
    doc.text(safeText(`Filtro: ${options.area}`), PAGE_WIDTH - MARGIN_RIGHT, 23, { align: 'right' });
  }
  
  let yPosition = 42;
  
  // Generate content based on type
  switch (reportType) {
    case 'Executivo':
      yPosition = generateExecutiveReport(doc, initiatives, options, yPosition);
      break;
    case 'Operacional':
      yPosition = generatePipelineReport(doc, initiatives, options, yPosition);
      break;
    case 'Risco':
      yPosition = generateRiskReport(doc, initiatives, options, yPosition);
      break;
    case 'PMO':
      yPosition = generatePMOReport(doc, initiatives, options, yPosition);
      break;
    case 'Financeiro':
      yPosition = generateFinancialReport(doc, initiatives, options, yPosition);
      break;
    default:
      yPosition = generateExecutiveReport(doc, initiatives, options, yPosition);
  }
  
  // Footer on all pages
  const pageCount = doc.internal.pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // Footer line
    doc.setDrawColor(COLORS.gray[0], COLORS.gray[1], COLORS.gray[2]);
    doc.setLineWidth(0.2);
    doc.line(MARGIN_LEFT, PAGE_HEIGHT - 15, PAGE_WIDTH - MARGIN_RIGHT, PAGE_HEIGHT - 15);
    
    doc.setFontSize(7);
    doc.setTextColor(COLORS.gray[0], COLORS.gray[1], COLORS.gray[2]);
    doc.text(
      safeText(`${reportName} | Sistema de Gestao de Iniciativas`),
      MARGIN_LEFT,
      PAGE_HEIGHT - 10
    );
    doc.text(
      safeText(`Pagina ${i} de ${pageCount}`),
      PAGE_WIDTH - MARGIN_RIGHT,
      PAGE_HEIGHT - 10,
      { align: 'right' }
    );
  }
  
  // Save
  const fileName = `${reportName.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`;
  doc.save(fileName);
}

export function generateExcelReport({ reportName, reportType, options }: GenerateReportParams): void {
  let initiatives = [...mockInitiatives];
  if (options.area !== 'all') {
    initiatives = initiatives.filter(i => i.area === options.area);
  }

  let csvContent = '';

  switch (reportType) {
    case 'Executivo':
      csvContent = generateExecutiveCSV(initiatives, reportName, reportType, options);
      break;
    case 'Operacional':
      csvContent = generatePipelineCSV(initiatives, reportName, reportType, options);
      break;
    case 'Risco':
      csvContent = generateRiskCSV(initiatives, reportName, reportType, options);
      break;
    case 'PMO':
      csvContent = generatePMOCSV(initiatives, reportName, reportType, options);
      break;
    case 'Financeiro':
      csvContent = generateFinancialCSV(initiatives, reportName, reportType, options);
      break;
    default:
      csvContent = generateExecutiveCSV(initiatives, reportName, reportType, options);
  }

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reportName.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// CSV Generation Functions
function generateExecutiveCSV(initiatives: Initiative[], reportName: string, reportType: string, options: ReportOptions): string {
  const avgScore = Math.round(initiatives.reduce((sum, i) => sum + calculateCompositeScore(i), 0) / initiatives.length) || 0;
  const totalCapex = initiatives.reduce((sum, i) => sum + i.budgetCapex, 0);
  const avgProgress = Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length) || 0;

  return [
    `RELATÓRIO EXECUTIVO DO PORTFÓLIO`,
    `Relatório: ${reportName}`,
    `Tipo: ${reportType}`,
    `Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}`,
    `Área: ${options.area === 'all' ? 'Todas' : options.area}`,
    '',
    'RESUMO EXECUTIVO',
    `Total de Iniciativas,${initiatives.length}`,
    `Score Médio,${avgScore}`,
    `CAPEX Total,R$ ${(totalCapex / 1000000).toFixed(1)}M`,
    `Progresso Médio,${avgProgress}%`,
    '',
    'DETALHAMENTO DAS INICIATIVAS',
    'Iniciativa,Descrição,Área,Status,Fase,TRL,ROI Esperado,Risco,Progresso,CAPEX,OPEX,Score',
    ...initiatives.map(i => [
      i.title,
      i.description.replace(/,/g, ';'),
      i.area,
      i.status,
      i.pipelinePhase,
      i.trlCurrent,
      `${i.roiExpected}%`,
      i.riskScore,
      `${i.progress}%`,
      i.budgetCapex,
      i.budgetOpex,
      calculateCompositeScore(i),
    ].join(',')),
  ].join('\n');
}

function generatePipelineCSV(initiatives: Initiative[], reportName: string, reportType: string, options: ReportOptions): string {
  const phases = ['Ideia', 'Estudo', 'PoC', 'Piloto', 'Scale', 'Operação'];
  
  const phaseStats = phases.map(phase => {
    const phaseInit = initiatives.filter(i => i.pipelinePhase === phase);
    return {
      phase,
      count: phaseInit.length,
      avgProgress: phaseInit.length > 0 ? Math.round(phaseInit.reduce((s, i) => s + i.progress, 0) / phaseInit.length) : 0,
    };
  });

  return [
    `RELATÓRIO DE PIPELINE DE INOVAÇÃO`,
    `Relatório: ${reportName}`,
    `Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}`,
    '',
    'DISTRIBUIÇÃO POR FASE',
    'Fase,Quantidade,Progresso Médio',
    ...phaseStats.map(p => `${p.phase},${p.count},${p.avgProgress}%`),
    '',
    'TAXAS DE CONVERSÃO',
    ...phases.slice(0, -1).map((phase, i) => {
      const current = phaseStats[i].count;
      const next = phaseStats[i + 1].count;
      const rate = current > 0 ? Math.round((next / current) * 100) : 0;
      return `${phase} → ${phases[i + 1]},${rate}%`;
    }),
    '',
    'DETALHAMENTO POR INICIATIVA',
    'Iniciativa,Fase,TRL Inicial,TRL Atual,Progresso,Status',
    ...initiatives.map(i => `${i.title},${i.pipelinePhase},${i.trlInitial},${i.trlCurrent},${i.progress}%,${i.status}`),
  ].join('\n');
}

function generateRiskCSV(initiatives: Initiative[], reportName: string, reportType: string, options: ReportOptions): string {
  const highRisk = initiatives.filter(i => i.riskScore >= 7);
  const mediumRisk = initiatives.filter(i => i.riskScore >= 4 && i.riskScore < 7);
  const lowRisk = initiatives.filter(i => i.riskScore < 4);

  return [
    `RELATÓRIO DE ANÁLISE DE RISCOS`,
    `Relatório: ${reportName}`,
    `Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}`,
    '',
    'RESUMO DE RISCOS',
    `Alto Risco (≥7),${highRisk.length}`,
    `Médio Risco (4-6),${mediumRisk.length}`,
    `Baixo Risco (<4),${lowRisk.length}`,
    '',
    'INICIATIVAS DE ALTO RISCO',
    'Iniciativa,Área,Risco,Descrição do Risco,Mitigação',
    ...highRisk.map(i => {
      const risk = i.risks[0];
      return `${i.title},${i.area},${i.riskScore}/10,${risk?.description?.replace(/,/g, ';') || 'N/A'},${risk?.mitigation?.replace(/,/g, ';') || 'N/A'}`;
    }),
    '',
    'TODAS AS INICIATIVAS POR RISCO',
    'Iniciativa,Área,Fase,Risco,Urgência,Status',
    ...[...initiatives].sort((a, b) => b.riskScore - a.riskScore)
      .map(i => `${i.title},${i.area},${i.pipelinePhase},${i.riskScore}/10,${i.strategicUrgency}/10,${i.status}`),
  ].join('\n');
}

function generatePMOCSV(initiatives: Initiative[], reportName: string, reportType: string, options: ReportOptions): string {
  const avgProgress = Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length) || 0;
  const totalMilestones = initiatives.reduce((sum, i) => sum + i.milestones.length, 0);
  const completedMilestones = initiatives.reduce((sum, i) => sum + i.milestones.filter(m => m.completed).length, 0);

  const allMilestones: { initiative: string; name: string; date: string; completed: boolean }[] = [];
  initiatives.forEach(i => {
    i.milestones.forEach(m => {
      allMilestones.push({
        initiative: i.title,
        name: m.title,
        date: format(new Date(m.date), 'dd/MM/yyyy'),
        completed: m.completed,
      });
    });
  });

  return [
    `RELATÓRIO DE EXECUÇÃO - PMO`,
    `Relatório: ${reportName}`,
    `Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}`,
    '',
    'RESUMO DE EXECUÇÃO',
    `Progresso Médio,${avgProgress}%`,
    `Marcos Totais,${totalMilestones}`,
    `Marcos Concluídos,${completedMilestones}`,
    `Taxa de Conclusão,${Math.round((completedMilestones / totalMilestones) * 100)}%`,
    '',
    'PROGRESSO POR INICIATIVA',
    'Iniciativa,Área,Progresso,Status,Responsável',
    ...[...initiatives].sort((a, b) => a.progress - b.progress)
      .map(i => `${i.title},${i.area},${i.progress}%,${i.status},${i.responsibles.map(r => r.name).join('; ')}`),
    '',
    'MARCOS PENDENTES',
    'Data,Iniciativa,Marco,Status',
    ...allMilestones
      .filter(m => !m.completed)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(m => `${m.date},${m.initiative},${m.name},Pendente`),
  ].join('\n');
}

function generateFinancialCSV(initiatives: Initiative[], reportName: string, reportType: string, options: ReportOptions): string {
  const totalCapex = initiatives.reduce((sum, i) => sum + i.budgetCapex, 0);
  const totalOpex = initiatives.reduce((sum, i) => sum + i.budgetOpex, 0);
  const avgROI = Math.round(initiatives.reduce((sum, i) => sum + i.roiExpected, 0) / initiatives.length) || 0;

  const areaBudgets = initiatives.reduce((acc, init) => {
    if (!acc[init.area]) acc[init.area] = { capex: 0, opex: 0, count: 0 };
    acc[init.area].capex += init.budgetCapex;
    acc[init.area].opex += init.budgetOpex;
    acc[init.area].count += 1;
    return acc;
  }, {} as Record<string, { capex: number; opex: number; count: number }>);

  return [
    `CONSOLIDADO FINANCEIRO DO PORTFÓLIO`,
    `Relatório: ${reportName}`,
    `Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}`,
    '',
    'RESUMO FINANCEIRO',
    `CAPEX Total,R$ ${(totalCapex / 1000000).toFixed(2)}M`,
    `OPEX Total,R$ ${(totalOpex / 1000000).toFixed(2)}M`,
    `Orçamento Total,R$ ${((totalCapex + totalOpex) / 1000000).toFixed(2)}M`,
    `ROI Médio Esperado,${avgROI}%`,
    '',
    'ORÇAMENTO POR ÁREA',
    'Área,Iniciativas,CAPEX,OPEX,Total',
    ...Object.entries(areaBudgets)
      .sort((a, b) => (b[1].capex + b[1].opex) - (a[1].capex + a[1].opex))
      .map(([area, data]) => `${area},${data.count},R$ ${(data.capex / 1000000).toFixed(2)}M,R$ ${(data.opex / 1000000).toFixed(2)}M,R$ ${((data.capex + data.opex) / 1000000).toFixed(2)}M`),
    '',
    'DETALHAMENTO POR INICIATIVA',
    'Iniciativa,Área,CAPEX,OPEX,ROI Esperado,Retorno Estimado',
    ...[...initiatives]
      .sort((a, b) => b.roiExpected - a.roiExpected)
      .map(i => `${i.title},${i.area},R$ ${(i.budgetCapex / 1000000).toFixed(2)}M,R$ ${(i.budgetOpex / 1000000).toFixed(2)}M,${i.roiExpected}%,R$ ${((i.budgetCapex * i.roiExpected / 100) / 1000000).toFixed(2)}M`),
  ].join('\n');
}
