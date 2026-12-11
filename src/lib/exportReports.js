function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  const trimmed = str.trimStart();
  const safe =
    trimmed.startsWith('=') ||
    trimmed.startsWith('+') ||
    trimmed.startsWith('-') ||
    trimmed.startsWith('@')
      ? `'${str}`
      : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportBookingsToCsv(bookings, filename = 'sahulat-bookings-report.csv') {
  const headers = [
    'Tracking Number',
    'Category',
    'Area',
    'Status',
    'Amount (PKR)',
    'Paid',
    'Customer',
    'Provider',
    'Provider Verified',
    'Scheduled At',
    'Created At',
  ];

  const rows = (Array.isArray(bookings) ? bookings : []).map((b) => [
    b.trackingNumber || '',
    b.category || '',
    b.area || '',
    b.status || '',
    Number(b.amount || 0),
    b.paid ? 'Paid' : 'Unpaid',
    b.customer?.name || b.customer?.email || '',
    b.provider?.name || 'Unassigned',
    b.providerVerified ? 'Verified' : 'Pending/Unassigned',
    b.scheduledAt ? new Date(b.scheduledAt).toISOString() : '',
    b.createdAt ? new Date(b.createdAt).toISOString() : '',
  ]);

  const csvLines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(',')),
  ];

  const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
