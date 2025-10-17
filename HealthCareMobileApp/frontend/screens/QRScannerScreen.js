// frontend/screens/QRScannerScreen.js
import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, Alert, TouchableOpacity, TextInput } from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import { Button, Card, Title, Portal, Modal, IconButton } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';
import { patientService } from '../services/patientService';
import Config from '../config/environment';

export default function QRScannerScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [patientInfo, setPatientInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [manualEmail, setManualEmail] = useState('');

  useEffect(() => {
    const getCameraPermissions = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getCameraPermissions();
  }, []);

  const handleBarcodeScanned = ({ type, data }) => {
    setScanned(true);
    setScannedData(data);
    setIsScanning(false);

    console.log('QR Code Scanned:', data);

    // Show QR code content first
    Alert.alert(
      'QR Code Scanned',
      `QR Code Content:\n\n${data}`,
      [
        {
          text: 'Scan Again',
          onPress: () => {
            setScanned(false);
            setScannedData(null);
            setPatientInfo(null);
            setIsScanning(true);
          },
        },
        {
          text: 'View Details',
          onPress: async () => {
            // Check if QR data contains email
            const emailMatch = data.match(/email[:\s]*([^\n\r,;]+)/i);
            if (!emailMatch) {
              Alert.alert('Invalid QR Code', 'QR code does not contain valid patient email');
              return;
            }
            
            const email = emailMatch[1].trim();
            
            try {
              // Check if email exists in patient table
              const response = await patientService.getPatientByEmail(email);

              if (response.success && response.data) {
                // Save as last scanned patient so card shows on main screen
                setPatientInfo(response.data);
                navigation.navigate('PatientDetails', { 
                  patientData: response.data 
                });
              }
            } catch (error) {
              Alert.alert('Patient Not Found', 'Email exists in QR but patient not found in database');
            }
          },
        }
      ]
    );
  };

  const fetchPatientDetails = async (qrData) => {
    setLoading(true);
    
    try {
      // Get basic patient info by QR code
      const qrResponse = await patientService.getPatientByQRCode(qrData);
      console.log('QR Response:', qrResponse);
      
      if (qrResponse.success && qrResponse.data && qrResponse.data.email) {
        // Use email to get detailed patient information
        const detailResponse = await patientService.getPatientByEmail(qrResponse.data.email);
        console.log('Email lookup response:', detailResponse);

        if (detailResponse.success && detailResponse.data) {
          processPatientDetail(detailResponse.data);
        } else {
          throw new Error('Failed to get patient details');
        }
      } else {
        throw new Error('Patient not found in database');
      }
    } catch (error) {
      console.error('Error fetching patient details:', error);
      setPatientInfo(null);
      
      Alert.alert(
        'Patient Not Found',
        `Could not find patient details: ${error.message}`,
        [
          {
            text: 'Scan Again',
            onPress: () => {
              setScanned(false);
              setScannedData(null);
              setPatientInfo(null);
              setIsScanning(true);
            },
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  // Shared handler for both QR-based and manual-email based detail responses
  const processPatientDetail = (detailData, options = { from: 'qr' }) => {
    // detailData might be either { patient: {...}, medicalRecords: [], appointments: [] }
    // or a raw patient object. Normalize when reading fields for alerts.
    setPatientInfo(detailData);

    const patient = detailData && (detailData.patient || detailData);

    const name = patient?.fullName || patient?.name || 'Unknown';
    const email = patient?.email || 'Unknown';
    const id = patient?.patientId || patient?.id || 'N/A';
    const buttons = [];

    if (options.from === 'manual') {
      // For manual lookup show Close and View Details
      buttons.push({
        text: 'Close',
        onPress: () => {
          // close the modal and keep current state
          setEmailModalVisible(false);
          setManualEmail('');
        },
        style: 'cancel',
      });

      buttons.push({
        text: 'View Details',
        onPress: () => {
          // close modal & clear input before navigating
          setEmailModalVisible(false);
          setManualEmail('');
          navigation.navigate('PatientDetails', { patientData: detailData });
        },
      });
    } else {
      // Default QR flow: offer Scan Again
      buttons.push({
        text: 'Scan Again',
        onPress: () => {
          setScanned(false);
          setScannedData(null);
          setPatientInfo(null);
          setIsScanning(true);
        },
      });
    }

    Alert.alert(
      'Patient Found!',
      `Name: ${name}\nEmail: ${email}\nPatient ID: ${id}`,
      buttons
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await authService.logout();
              // Also clear legacy keys
              await AsyncStorage.removeItem("isLoggedIn");
              await AsyncStorage.removeItem("userEmail");
              // The App.js will detect this change and redirect to login
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const startScanning = () => {
    setIsScanning(true);
    setScanned(false);
  };

  const stopScanning = () => {
    setIsScanning(false);
  };



  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

    if (hasPermission === false) {
      return (
        <View style={styles.container}>
          <Text style={styles.text}>No access to camera</Text>
          <Button 
            mode="contained" 
            onPress={() => Camera.requestCameraPermissionsAsync()}
            style={styles.button}
          >
            Grant Permission
          </Button>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Title style={styles.title}>QR Code Scanner</Title>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {!isScanning ? (
          // Show main screen with scan button
          <View style={styles.mainContent}>
            <View style={styles.welcomeSection}>
              <Title style={styles.welcomeTitle}>Welcome!</Title>
              <Text style={styles.welcomeText}>Ready to scan QR codes</Text>
            </View>

            {patientInfo && (() => {
              const patient = patientInfo.patient || patientInfo;
              return (
                <Card style={styles.resultCard}>
                  <Card.Content>
                    <Title>Last Scanned Patient:</Title>
                    <Text style={styles.patientName}>{patient?.fullName || patient?.name || 'Unknown'}</Text>
                    <Text style={styles.patientEmail}>{patient?.email || 'Unknown'}</Text>
                    <Text style={styles.patientId}>ID: {patient?.patientId || patient?.id || 'N/A'}</Text>
                    <Button 
                      mode="contained" 
                      onPress={() => navigation.navigate('PatientDetails', { 
                        patientData: patientInfo 
                      })}
                      style={styles.detailsButton}
                    >
                      View Full Details
                    </Button>
                  </Card.Content>
                </Card>
              );
            })()}

            <Button
              mode="outlined"
              onPress={() => setEmailModalVisible(true)}
              style={[styles.scanButton, { marginTop: 10 }]}
              icon="email"
            >
              Enter Email Manually
            </Button>

            <Button 
              mode="contained" 
              onPress={startScanning}
              style={styles.scanButton}
              icon="qrcode-scan"
              loading={loading}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Scan QR Code'}
            </Button>

            {/* Manual email modal (full-style like PatientDetails today's modal) */}
            <Portal>
              <Modal visible={emailModalVisible} onDismiss={() => { setEmailModalVisible(false); setManualEmail(''); }} contentContainerStyle={styles.paperModalContainer}>
                <Card style={styles.paperModalCard}>
                  <Card.Content>
                    <View style={styles.paperModalHeader}>
                      <Title style={styles.modalTitle}>Lookup by Email</Title>
                      <IconButton icon="close" size={20} onPress={() => { setEmailModalVisible(false); setManualEmail(''); }} />
                    </View>

                    <TextInput
                      placeholder="Enter patient email"
                      value={manualEmail}
                      onChangeText={setManualEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={styles.input}
                    />

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                      <Button mode="outlined" onPress={() => { setEmailModalVisible(false); setManualEmail(''); }} style={{ flex: 1, marginRight: 8 }}>Cancel</Button>
                      <Button mode="contained" onPress={async () => {
                        // Submit manual email lookup
                        const email = (manualEmail || '').trim();
                        if (!email) {
                          Alert.alert('Invalid', 'Please enter an email');
                          return;
                        }

                        setLoading(true);
                        try {
                          const response = await patientService.getPatientByEmail(email);
                          if (response && response.success && response.data) {
                            // Use shared handler to process and show alert (manual flow)
                            processPatientDetail(response.data, { from: 'manual' });
                            // do not auto-navigate; user can press View Details from alert
                            // close modal is handled by the Close button
                          } else {
                            throw new Error('Patient not found');
                          }
                        } catch (err) {
                          Alert.alert('Not found', `Could not find patient: ${err.message || ''}`);
                        } finally {
                          setLoading(false);
                        }
                      }} style={{ flex: 1 }}>Submit</Button>
                    </View>
                  </Card.Content>
                </Card>
              </Modal>
            </Portal>



          </View>
        ) : (
          // Show scanner
          <View style={styles.scannerContainer}>
            <CameraView
              style={styles.scanner}
              onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ["qr", "pdf417"],
              }}
            />
            
            <View style={styles.overlay}>
              <View style={styles.scanArea} />
            </View>

            <View style={styles.scannerControls}>
              <Button 
                mode="contained" 
                onPress={stopScanning}
                style={styles.closeButton}
                buttonColor="#f44336"
              >
                Close Scanner
              </Button>
            </View>
          </View>
        )}
      </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e3f2fd',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#1976d2',
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
  mainContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  scanButton: {
    paddingVertical: 10,
    paddingHorizontal: 30,
    marginTop: 20,
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#1976d2',
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  scannerControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  closeButton: {
    paddingVertical: 10,
    paddingHorizontal: 30,
  },
  resultCard: {
    marginBottom: 20,
    elevation: 4,
    width: '100%',
  },
  resultText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  patientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },
  patientEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  patientId: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  detailsButton: {
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 18,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  paperModalContainer: {
    margin: 12,
    backgroundColor: 'transparent'
  },
  paperModalCard: {
    borderRadius: 12,
    overflow: 'hidden'
  },
  paperModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
    margin: 20,
  },
});