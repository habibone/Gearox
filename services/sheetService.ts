
import { GOOGLE_SHEET_URL } from '../constants';

export async function logOrderToSheet(orderData: any) {
  if (!GOOGLE_SHEET_URL) {
    console.warn('Google Sheet URL not configured. Order details:', orderData);
    return;
  }

  try {
    const response = await fetch(GOOGLE_SHEET_URL, {
      method: 'POST',
      mode: 'no-cors', // Common for Google Apps Script web apps to avoid CORS issues
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...orderData,
        timestamp: new Date().toISOString(),
        source: orderData.source || 'Website'
      }),
    });
    return true;
  } catch (error) {
    console.error('Failed to log order to Google Sheet:', error);
    return false;
  }
}
