# Healthcare Mobile App - Patient QR Scanner

This mobile app allows healthcare staff to scan patient QR codes and view detailed patient information including medical records and appointments.

## Features

- **QR Code Scanning**: Scan patient QR codes to quickly access patient information
- **Patient Details**: View comprehensive patient information including:
  - Basic demographics (name, age, gender, blood group)
  - Contact information
  - Medical allergies and existing conditions
  - Recent medical records
  - Upcoming and past appointments

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd HealthCareMobileApp/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your MongoDB connection string:
   ```
   MONGODB_URI=mongodb://localhost:27017/healthcare_mobile
   PORT=5000
   JWT_SECRET=your_jwt_secret_here
   ```

4. Seed the database with sample data:
   ```bash
   npm run seed
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd HealthCareMobileApp/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npm start
   ```

4. Use the Expo Go app on your mobile device to scan the QR code and run the app.

## Usage

1. **Login**: Use the default credentials:
   - Email: `Thanu@gmail.com`
   - Password: `1234`

2. **Scan QR Code**: 
   - Tap "Scan QR Code" button
   - Point camera at a patient QR code
   - The app will automatically detect and process the QR code

3. **View Patient Details**:
   - After successful scan, tap "View Details" or "OK"
   - Browse through patient information, medical records, and appointments
   - Use pull-to-refresh to update data

## Testing

### Generate Test QR Codes

Run the QR code generator to get test QR data:
```bash
cd backend
node generateTestQR.js
```

This will output QR data strings that you can use for testing the scanner functionality.

### Sample Patients

The seed data includes two sample patients:
- **John Doe** (PAT30397610) - Male, O+ blood type, has hypertension
- **Jane Smith** (PAT30397611) - Female, A+ blood type, has diabetes

## API Endpoints

### Patient Routes
- `POST /api/patients/scan-qr` - Get patient by QR code data
- `GET /api/patients/:patientId` - Get patient by patient ID
- `GET /api/patients/:patientId/details` - Get patient details with medical records and appointments

## Architecture

### Backend
- **Models**: Patient, MedicalRecord, Appointment
- **Controllers**: Handle business logic for patient data retrieval
- **Routes**: RESTful API endpoints
- **Database**: MongoDB with Mongoose ODM

### Frontend
- **React Native** with Expo
- **Navigation**: React Navigation for screen management
- **UI Components**: React Native Paper for Material Design
- **Camera**: Expo Camera for QR code scanning
- **State Management**: React hooks for local state

## Integration with Main Healthcare System

This mobile app is designed to work alongside the main healthcare system. Patient data can be synchronized between systems by:

1. **Shared Database**: Both systems can connect to the same MongoDB instance
2. **API Integration**: The mobile backend can fetch data from the main system's API
3. **Data Sync**: Regular synchronization jobs can keep data consistent

## Security Considerations

- QR codes contain encrypted patient identifiers
- API endpoints should be secured with authentication tokens
- Patient data transmission should use HTTPS
- Implement proper access controls based on user roles

## Future Enhancements

- Real-time notifications for appointment updates
- Offline data caching for poor network conditions
- Integration with hospital management systems
- Advanced search and filtering capabilities
- Patient photo verification
- Digital signature capture for medical forms