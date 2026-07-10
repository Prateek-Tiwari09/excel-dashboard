import * as ExcelJS from 'exceljs';
import { ProcessedAnalytics } from './analytics';

export async function exportDashboardToExcel(analytics: ProcessedAnalytics, fileName: string) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Usage Dashboard';
  workbook.created = new Date();

  // --- SHEET 1: Summary ---
  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 30 },
    { header: 'Value', key: 'value', width: 40 },
  ];
  
  // Style headers
  summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summarySheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E3A8A' } // Deep blue
  };

  summarySheet.addRow({ metric: 'Report Generated', value: new Date().toLocaleDateString() });
  summarySheet.addRow({ metric: 'Total Events', value: analytics.totalEvents });
  summarySheet.addRow({ metric: 'Unique Users', value: analytics.uniqueUsers });
  summarySheet.addRow({ metric: 'Date Range', value: `${analytics.dateRange.start} - ${analytics.dateRange.end}` });
  
  const mostActiveFeature = analytics.topFeatures[0]?.event || 'N/A';
  summarySheet.addRow({ metric: 'Most Used Feature', value: mostActiveFeature });

  summarySheet.getColumn('value').alignment = { horizontal: 'left' };

  // --- SHEET 2: Breakdown ---
  const breakdownSheet = workbook.addWorksheet('Feature Breakdown');
  breakdownSheet.columns = [
    { header: 'Feature / Event', key: 'event', width: 40 },
    { header: 'Count', key: 'count', width: 20 },
  ];
  
  breakdownSheet.getRow(1).font = { bold: true };
  breakdownSheet.getRow(1).border = { bottom: { style: 'medium' } };

  analytics.topFeatures.forEach(item => {
    breakdownSheet.addRow({ event: item.event, count: item.count });
  });

  // --- SHEET 3: Users ---
  const usersSheet = workbook.addWorksheet('Top Users');
  usersSheet.columns = [
    { header: 'User Identifier', key: 'user', width: 40 },
    { header: 'Event Count', key: 'count', width: 20 },
  ];
  
  usersSheet.getRow(1).font = { bold: true };
  usersSheet.getRow(1).border = { bottom: { style: 'medium' } };

  analytics.activeUsers.forEach(item => {
    usersSheet.addRow({ user: item.user, count: item.count });
  });

  // --- SHEET 4: Timeline ---
  const timelineSheet = workbook.addWorksheet('Timeline');
  timelineSheet.columns = [
    { header: 'Date', key: 'date', width: 20 },
    { header: 'Event Count', key: 'count', width: 20 },
  ];

  timelineSheet.getRow(1).font = { bold: true };
  timelineSheet.getRow(1).border = { bottom: { style: 'medium' } };

  analytics.eventsOverTime.forEach(item => {
    timelineSheet.addRow({ date: item.date, count: item.count });
  });

  // Generate and download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `Usage_Report_${fileName.split('.')[0] || 'Export'}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
