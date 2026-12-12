import QRCode from 'qrcode';

export function buildGuestInauguratePath(eventCode, confirmToken) {
  return `/inaugurate/${encodeURIComponent(eventCode)}?token=${encodeURIComponent(confirmToken)}`;
}

export async function generateQrAssets(targetUrl) {
  const pngDataUrl = await QRCode.toDataURL(targetUrl, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 640,
    color: {
      dark: '#0B1D3A',
      light: '#FFFFFF',
    },
  });

  const svgString = await QRCode.toString(targetUrl, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 640,
    color: {
      dark: '#0B1D3A',
      light: '#FFFFFF',
    },
  });

  return { pngDataUrl, svgString };
}
