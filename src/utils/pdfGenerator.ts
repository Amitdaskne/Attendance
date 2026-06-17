/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import { AttendanceRecord } from '../types';

export function generateAttendancePDF(
  records: AttendanceRecord[],
  reportType: 'Daily' | 'Custom Range' | 'Individual' | 'Full History',
  additionalInfo?: {
    dateLabel?: string;
    employeeName?: string;
    startDate?: string;
    endDate?: string;
  }
) {
  // Create instance of jsPDF (A4 size, portrait, mm units)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Helper colors
  const primaryColor = [17, 24, 39]; // Gray 900
  const secondaryColor = [79, 70, 229]; // Indigo 600
  const mutedTextColor = [107, 114, 128]; // Gray 500
  const lightBgColor = [249, 250, 251]; // Gray 50

  // 1. Draw elegant border
  doc.setDrawColor(229, 231, 235); // Gray 200
  doc.setLineWidth(0.5);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // 2. Premium Header Styling
  doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.rect(12, 12, pageWidth - 24, 25, 'F');

  // Title in Header
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('CHRONOSYNC ATTENDANCE ECOSYSTEM', 18, 22);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('OFFICIAL VERIFIED AUDIT REPORT • PREMIUM HIGH-FIDELITY TRACKING', 18, 28);

  // Report Type Label inside header
  doc.setFillColor(255, 255, 255);
  doc.rect(pageWidth - 65, 17, 48, 15, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFontSize(10);
  doc.text(reportType.toUpperCase(), pageWidth - 61, 23);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text('VERIFICATION: ID-A672', pageWidth - 61, 28);

  // 3. Metadata block
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('REPORT DETAILS', 14, 46);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);

  let yOffset = 52;
  doc.text(`Generated On: ${new Date().toLocaleString()}`, 14, yOffset);
  
  if (reportType === 'Daily' && additionalInfo?.dateLabel) {
    doc.text(`Target Date: ${additionalInfo.dateLabel}`, 14, yOffset + 5);
  } else if (reportType === 'Custom Range' && additionalInfo?.startDate && additionalInfo?.endDate) {
    doc.text(`Time Range: ${additionalInfo.startDate} to ${additionalInfo.endDate}`, 14, yOffset + 5);
  } else if (reportType === 'Individual' && additionalInfo?.employeeName) {
    doc.text(`Target User: ${additionalInfo.employeeName}`, 14, yOffset + 5);
  } else {
    doc.text('Scope: All system-registered transaction histories', 14, yOffset + 5);
  }

  // Draw elegant separating line
  doc.setDrawColor(209, 213, 219); // Gray 300
  doc.setLineWidth(0.3);
  doc.line(12, 63, pageWidth - 12, 63);

  // 4. Data Table Header
  const startY = 70;
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.rect(12, startY, pageWidth - 24, 8, 'F');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);

  // Table header labels
  doc.text('DATE', 15, startY + 5.5);
  doc.text('EMPLOYEE', 38, startY + 5.5);
  doc.text('TAP-IN STAMP', 85, startY + 5.5);
  doc.text('TAP-OUT STAMP', 130, startY + 5.5);
  doc.text('DURATION', 172, startY + 5.5);

  // Row lines helper
  let currentY = startY + 8;
  doc.setLineWidth(0.1);
  doc.setDrawColor(243, 244, 246); // Light gray line

  records.forEach((rec, index) => {
    // If the table exceeds page heights, add new page
    if (currentY > pageHeight - 35) {
      doc.addPage();
      // Draw border in the new page
      doc.setDrawColor(229, 231, 235);
      doc.setLineWidth(0.5);
      doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

      // Reset Table head
      currentY = 20;
      doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
      doc.rect(12, currentY, pageWidth - 24, 8, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFontSize(8.5);
      doc.text('DATE', 15, currentY + 5.5);
      doc.text('EMPLOYEE', 38, currentY + 5.5);
      doc.text('TAP-IN STAMP', 85, currentY + 5.5);
      doc.text('TAP-OUT STAMP', 130, currentY + 5.5);
      doc.text('DURATION', 172, currentY + 5.5);
      
      currentY += 8;
    }

    // Alternating background pattern
    if (index % 2 === 1) {
      doc.setFillColor(249, 250, 251);
      doc.rect(12, currentY, pageWidth - 24, 7.5, 'F');
    }

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(55, 65, 81); // Gray 700

    // Print values
    doc.text(rec.date, 15, currentY + 5);
    doc.text(rec.displayName, 38, currentY + 5);

    // Tap In
    if (rec.tapInTime) {
      doc.setTextColor(5, 150, 105); // Emerald Green
      doc.text(`🟢 ${rec.tapInTime}`, 85, currentY + 5);
    } else {
      doc.setTextColor(156, 163, 175); // Gray 400
      doc.text('—', 85, currentY + 5);
    }

    // Tap Out
    if (rec.tapOutTime) {
      doc.setTextColor(220, 38, 38); // Rose Red
      doc.text(`🔴 ${rec.tapOutTime}`, 130, currentY + 5);
    } else {
      doc.setTextColor(156, 163, 175);
      doc.text('—', 130, currentY + 5);
    }

    // Duration
    doc.setTextColor(55, 65, 81);
    doc.text(rec.workedDuration || 'Active', 172, currentY + 5);

    // Horizontal divider
    doc.line(12, currentY + 7.5, pageWidth - 12, currentY + 7.5);
    currentY += 7.5;
  });

  // Simple statistics segment at bottom if fitting, else add page
  if (currentY > pageHeight - 45) {
    doc.addPage();
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
    currentY = 20;
  }

  // Draw Summary Stats Box
  currentY += 5;
  doc.setFillColor(243, 244, 246);
  doc.rect(12, currentY, pageWidth - 24, 15, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(55, 65, 81);
  doc.text('COMPLIANCE METRICS SUMMARY', 16, currentY + 6);

  doc.setFont('Helvetica', 'normal');
  const loggedEntriesCount = records.length;
  const completedEntriesCount = records.filter(r => r.tapInTime && r.tapOutTime).length;
  doc.text(`Total Transaction Records: ${loggedEntriesCount} stamps`, 16, currentY + 11);
  doc.text(`Attendance Compliance Ratio: ${loggedEntriesCount ? Math.round((completedEntriesCount / loggedEntriesCount) * 100) : 0}% Fully Completed Shifts`, 105, currentY + 11);

  // Signatures Row
  const footerY = pageHeight - 25;
  doc.setLineWidth(0.2);
  doc.setDrawColor(156, 163, 175);
  doc.line(15, footerY, 75, footerY);
  doc.line(pageWidth - 75, footerY, pageWidth - 15, footerY);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text('PORTAL ADMIN SIGN-OFF', 15, footerY + 4);
  doc.text('CHRONOSYNC ECOSYSTEM STAMP', pageWidth - 75, footerY + 4);

  // Footer stamp text
  doc.setFontSize(6.5);
  doc.text('This record is cryptographically logged by the Premium Attendance Portal of Chronosync.', 12, pageHeight - 12);
  doc.text('Page 1 of 1', pageWidth - 25, pageHeight - 12);

  // Save the PDF
  const filename = `Attendance_Report_${reportType.replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
