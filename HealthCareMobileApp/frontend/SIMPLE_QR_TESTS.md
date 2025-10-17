# Simple QR Code Tests

Use these simple QR code contents to test the patient scanner:

## Test 1 - Simple Numbers
- QR Content: `001` → Should show Thanu Patient
- QR Content: `002` → Should show John Doe  
- QR Content: `003` → Should show Jane Smith

## Test 2 - Patient IDs
- QR Content: `PAT001` → Should show Thanu Patient
- QR Content: `PAT002` → Should show John Doe
- QR Content: `PAT003` → Should show Jane Smith

## Test 3 - Names
- QR Content: `THANU` → Should show Thanu Patient
- QR Content: `JOHN` → Should show John Doe
- QR Content: `JANE` → Should show Jane Smith

## Test 4 - Any Random Text
- QR Content: `Hello World` → Should show Unknown Patient with QR content displayed

## Debug Information
When you scan any QR code, check the console logs in your development environment. You should see:
- The exact QR code content that was scanned
- Whether it matched any pattern
- Which patient was returned

## How to Create Test QR Codes
1. Go to any QR code generator (like qr-code-generator.com)
2. Enter one of the test contents above
3. Generate and download the QR code
4. Scan with your app to test

If you're still getting "unknown@example.com" for all scans, check the console logs to see what the actual QR content is and we can adjust the matching patterns accordingly.