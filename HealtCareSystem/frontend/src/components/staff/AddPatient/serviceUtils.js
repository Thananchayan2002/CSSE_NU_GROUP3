import * as qrUtils from './serviceUtils/qrUtils.local';
import * as pdfUtils from './serviceUtils/pdfUtils.local';

// Resolve functions whether the modules export named functions or a default object
const generateQRCardImageLocal = qrUtils.generateQRCardImageLocal || (qrUtils.default && qrUtils.default.generateQRCardImageLocal);
const generateDetailsPDFLocal = pdfUtils.generateDetailsPDFLocal || (pdfUtils.default && pdfUtils.default.generateDetailsPDFLocal);

// Re-export as named exports and also provide a default object with the same API
export { generateQRCardImageLocal, generateDetailsPDFLocal };

const serviceUtils = {
  generateQRCardImageLocal,
  generateDetailsPDFLocal,
};

export default serviceUtils;
