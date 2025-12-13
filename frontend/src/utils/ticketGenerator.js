import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';

/**
 * Generates a colorful event ticket PDF
 * @param {Object} booking - Booking information
 * @param {Object} event - Event details
 * @param {Object} payment - Payment details
 */
export const generateTicketPDF = (booking, event, payment) => {
  // Create a new PDF document
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Set document properties
  doc.setProperties({
    title: `Event Ticket - ${event.name}`,
    subject: `Ticket for ${event.name}`,
    author: 'EventMate',
    keywords: 'event, ticket, booking',
    creator: 'EventMate Application'
  });

  // Add background color
  doc.setFillColor(240, 245, 255); // Light blue background
  doc.rect(0, 0, 210, 297, 'F');

  // Header with gradient effect
  doc.setFillColor(59, 130, 246); // Blue 500
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setFillColor(37, 99, 235); // Blue 600
  doc.rect(0, 40, 210, 5, 'F');

  // Event title
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text(event.name, 105, 25, { align: "center" });

  // Ticket label
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "normal");
  doc.text("EVENT TICKET", 105, 35, { align: "center" });

  // Main content area
  doc.setTextColor(0, 0, 0);
  
  // Event details section
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 58, 138); // Blue 900
  doc.text("Event Details", 20, 60);
  
  doc.setLineWidth(0.5);
  doc.setDrawColor(200, 200, 200);
  doc.line(20, 62, 190, 62);
  
  // Event information
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const eventData = [
    ['Event Name:', event.name],
    ['Event Date:', formatDate(event.eventDate)],
    ['Location:', event.location || 'Not specified'],
    ['Description:', event.description || 'No description provided']
  ];
  
  autoTable(doc, {
    startY: 65,
    head: [],
    body: eventData,
    theme: 'plain',
    styles: {
      cellPadding: 2,
      fontSize: 10,
      textColor: [0, 0, 0]
    },
    columnStyles: {
      0: { cellWidth: 40, fontStyle: 'bold' },
      1: { cellWidth: 110 }
    },
    margin: { left: 20, right: 20 }
  });

  // Booking details section
  const bookingStartY = doc.lastAutoTable.finalY + 10;
  
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 58, 138); // Blue 900
  doc.text("Booking Details", 20, bookingStartY);
  
  doc.setLineWidth(0.5);
  doc.setDrawColor(200, 200, 200);
  doc.line(20, bookingStartY + 2, 190, bookingStartY + 2);
  
  // Booking information
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  
  const bookingData = [
    ['Booking ID:', `#${booking.id}`],
    ['Booking Date:', formatDate(booking.bookingDate)],
    ['Special Requests:', booking.specialRequests || 'None'],
    ['Status:', booking.status || 'CONFIRMED']
  ];
  
  autoTable(doc, {
    startY: bookingStartY + 5,
    head: [],
    body: bookingData,
    theme: 'plain',
    styles: {
      cellPadding: 2,
      fontSize: 10,
      textColor: [0, 0, 0]
    },
    columnStyles: {
      0: { cellWidth: 40, fontStyle: 'bold' },
      1: { cellWidth: 110 }
    },
    margin: { left: 20, right: 20 }
  });

  // Payment details section
  const paymentStartY = doc.lastAutoTable.finalY + 10;
  
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 58, 138); // Blue 900
  doc.text("Payment Details", 20, paymentStartY);
  
  doc.setLineWidth(0.5);
  doc.setDrawColor(200, 200, 200);
  doc.line(20, paymentStartY + 2, 190, paymentStartY + 2);
  
  // Payment information
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  
  const paymentData = [
    ['Amount Paid:', `$${payment.amount.toFixed(2)}`],
    ['Payment Method:', payment.paymentMethod],
    ['Payment Date:', formatDate(payment.createdAt)],
    ['Payment Status:', payment.paymentStatus || 'COMPLETED']
  ];
  
  autoTable(doc, {
    startY: paymentStartY + 5,
    head: [],
    body: paymentData,
    theme: 'plain',
    styles: {
      cellPadding: 2,
      fontSize: 10,
      textColor: [0, 0, 0]
    },
    columnStyles: {
      0: { cellWidth: 40, fontStyle: 'bold' },
      1: { cellWidth: 110 }
    },
    margin: { left: 20, right: 20 }
  });

  // QR Code placeholder (in a real app, you would generate a QR code here)
  const qrStartY = doc.lastAutoTable.finalY + 15;
  
  doc.setFillColor(255, 255, 255);
  doc.rect(150, qrStartY, 40, 40, 'F');
  
  doc.setDrawColor(200, 200, 200);
  doc.rect(150, qrStartY, 40, 40);
  
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("QR Code", 170, qrStartY + 20, { align: "center" });
  doc.text("(Ticket Verification)", 170, qrStartY + 25, { align: "center" });

  // Footer
  doc.setFillColor(30, 58, 138); // Blue 900
  doc.rect(0, 287, 210, 10, 'F');
  
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("Thank you for choosing EventMate! Enjoy your event!", 105, 293, { align: "center" });
  
  doc.setFontSize(7);
  doc.text("This is an official ticket. Please keep it safe.", 105, 297, { align: "center" });

  // Save the PDF
  const fileName = `event-ticket-${event.name.replace(/\s+/g, '-').toLowerCase()}-${booking.id}.pdf`;
  doc.save(fileName);
};