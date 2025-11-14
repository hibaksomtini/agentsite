import { Agent } from '../types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import * as XLSX from 'xlsx';
import { amiriFont } from './AmiriFont';

// FIX: The original module augmentation for 'jspdf' was causing a "module not found" error.
// This is likely an environment-specific issue with TypeScript's module resolution for augmentation.
// A robust workaround is to define a custom type that includes the jspdf-autotable properties
// and use a type assertion. This resolves the original error and provides proper type safety
// for the `autoTable` method and its `previous` property, allowing removal of @ts-ignore.
type jsPDFWithAutoTable = jsPDF & {
  autoTable: ((options: any) => jsPDF) & {
    previous?: { finalY: number };
  };
};

const groupAgentsBySite = (agents: Agent[]): Record<string, Agent[]> => {
  return agents.reduce((acc, agent) => {
    const site = agent.site || 'Non assigné';
    if (!acc[site]) {
      acc[site] = [];
    }
    acc[site].push(agent);
    return acc;
  }, {} as Record<string, Agent[]>);
};

export const exportToPdf = (agents: Agent[]) => {
  const doc = new jsPDF() as jsPDFWithAutoTable;
  const groupedAgents = groupAgentsBySite(agents);

  // Add Amiri font to support Arabic characters
  doc.addFileToVFS('Amiri-Regular.ttf', amiriFont);
  doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
  doc.setFont('Amiri', 'normal');

  const title = 'Liste des Agents par Site Client';
  const isRtl = /[\u0600-\u06FF]/.test(title);
  doc.text(title, doc.internal.pageSize.getWidth() / 2, 16, { align: 'center' });
  
  let startY = 25;

  Object.entries(groupedAgents).sort(([a], [b]) => a.localeCompare(b)).forEach(([site, siteAgents]) => {
    const tableData = siteAgents
        .sort((a,b) => a.nom.localeCompare(b.nom))
        .map(agent => [`${agent.prenom} ${agent.nom}`]);
    
    const tableHeight = doc.autoTable.previous ? doc.autoTable.previous.finalY : 0;
    if (startY > 260 || tableHeight > 260) { 
        doc.addPage();
        doc.setFont('Amiri', 'normal'); // Reset font on new page
        startY = 20;
    }

    doc.autoTable({
      startY: startY,
      head: [[site]],
      body: tableData,
      theme: 'grid',
      headStyles: { 
        fillColor: [13, 148, 136], // Teal-600 color
        font: 'Amiri' 
      },
      bodyStyles: { 
        font: 'Amiri' 
      },
      didParseCell: (data) => {
        // Align text to the right if it contains Arabic characters
        if (typeof data.cell.text?.[0] === 'string' && /[\u0600-\u06FF]/.test(data.cell.text[0])) {
            data.cell.styles.halign = 'right';
        }
      }
    });

    // FIX: Add a check for `previous` to avoid potential runtime errors.
    if (doc.autoTable.previous) {
      startY = doc.autoTable.previous.finalY + 10;
    }
  });

  doc.save('agents_par_site.pdf');
};


export const exportToWord = async (agents: Agent[]) => {
  const groupedAgents = groupAgentsBySite(agents);
  
  const sections = Object.entries(groupedAgents).sort(([a], [b]) => a.localeCompare(b)).flatMap(([site, siteAgents]) => {
      const children = [
          new Paragraph({
              children: [new TextRun({ text: site, bold: true })],
              heading: HeadingLevel.HEADING_2,
              spacing: { after: 200 },
          }),
          ...siteAgents
            .sort((a,b) => a.nom.localeCompare(b.nom))
            .map(agent => new Paragraph({
              children: [new TextRun(`- ${agent.prenom} ${agent.nom}`)],
              style: "ListParagraph",
          }))
      ];
      return children;
  });

  const doc = new Document({
    sections: [{
        properties: {},
        children: [
            new Paragraph({
                children: [new TextRun({ text: "Liste des Agents par Site Client", bold: true })],
                heading: HeadingLevel.TITLE,
                spacing: { after: 400 },
            }),
            ...sections
        ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'agents_par_site.docx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToExcel = (agents: Agent[]) => {
  const groupedAgents = groupAgentsBySite(agents);
  const wb = XLSX.utils.book_new();

  const allRows: (string[])[] = [];

  // Create all data rows first, with full name in one column
  Object.entries(groupedAgents).sort(([a], [b]) => a.localeCompare(b)).forEach(([site, siteAgents]) => {
    allRows.push([site]); // Title row
    siteAgents
      .sort((a, b) => a.nom.localeCompare(b.nom))
      .forEach(agent => {
        allRows.push([`${agent.prenom} ${agent.nom}`]);
      });
    allRows.push([]); // Spacer row
  });

  const ws = XLSX.utils.aoa_to_sheet(allRows);

  let rowIndex = 0;

  // Style for the site title row, to match user's image
  const titleStyle = {
    font: { sz: 14, bold: true, color: { rgb: "FFFFFFFF" } }, // White text
    fill: { fgColor: { rgb: "FF14B8A6" } }, // Teal-500 background
    alignment: { horizontal: "center" as const, vertical: "center" as const }
  };
  
  // Apply styles to title rows
  Object.entries(groupedAgents).sort(([a], [b]) => a.localeCompare(b)).forEach(([site, siteAgents]) => {
    const titleCellAddress = XLSX.utils.encode_cell({ r: rowIndex, c: 0 });
    if (ws[titleCellAddress]) {
      ws[titleCellAddress].s = titleStyle;
    }
    
    // Move rowIndex to the next title row
    rowIndex += siteAgents.length + 2; // + length for agents, +1 for title, +1 for spacer
  });
  
  // Set a single, wider column for better readability
  const colWidths = [{ wch: 50 }];
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'Agents par Site');
  XLSX.writeFile(wb, 'agents_par_site.xlsx');
};
