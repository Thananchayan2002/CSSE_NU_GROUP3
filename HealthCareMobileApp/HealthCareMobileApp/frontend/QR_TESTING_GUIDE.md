# QR Code Testing Guide

This document contains test QR codes you can use to test the patient scanning functionality. You can scan these with any QR code app or create QR codes with this text content.

## Test Patient QR Codes

### Patient 1 - Thanu Patient
**QR Code Content:** `PATIENT_PAT001_THANU`
- **Name:** Thanu Patient
- **Email:** thanu@gmail.com
- **Blood Group:** A+
- **Conditions:** Hypertension
- **Allergies:** Penicillin

### Patient 2 - John Doe  
**QR Code Content:** `PATIENT_PAT002_JOHN`
- **Name:** John Doe
- **Email:** john.doe@example.com
- **Blood Group:** O+
- **Conditions:** Diabetes Type 2
- **Allergies:** Shellfish

### Patient 3 - Jane Smith
**QR Code Content:** `PATIENT_PAT003_JANE`
- **Name:** Jane Smith
- **Email:** jane.smith@example.com
- **Blood Group:** B-
- **Conditions:** Asthma
- **Allergies:** Nuts, Lactose

### Unknown Patient (Any Other QR Code)
**QR Code Content:** Any text that doesn't match above patterns
- **Name:** Unknown Patient
- **Email:** unknown@example.com
- **Blood Group:** O+
- **Conditions:** To be determined

## How to Test

1. **Create QR Codes:** Use any QR code generator (like qr-code-generator.com) to create QR codes with the above content
2. **Scan with App:** Use your healthcare app to scan the QR codes
3. **Expected Behavior:** Each QR code should show different patient information
4. **Navigation:** After scanning, you should be able to view detailed patient information

## Testing Different Scenarios

- **Scan PAT001:** Should show Thanu Patient details
- **Scan PAT002:** Should show John Doe details  
- **Scan PAT003:** Should show Jane Smith details
- **Scan anything else:** Should show Unknown Patient

This allows you to test that the app correctly differentiates between different patients based on the QR code content.