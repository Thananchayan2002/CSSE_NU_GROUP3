import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { Card, Title, Text, Button, Avatar, Chip, Divider, ActivityIndicator, Portal, Modal, IconButton } from 'react-native-paper';
import { patientService } from '../services/patientService';
import { BackHandler } from 'react-native';

export default function PatientDetailsScreen({ route, navigation }) {
  const { patientData: initialPatientData } = route.params;
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [patientData, setPatientData] = useState(initialPatientData);
  const [todayModalVisible, setTodayModalVisible] = useState(false);
  const openTodayModal = () => setTodayModalVisible(true);
  const closeTodayModal = () => setTodayModalVisible(false);

  useEffect(() => {
    // If we have initial data from QR scan, set it and fetch complete details
    if (initialPatientData) {
      setPatientData(initialPatientData);
      // Always fetch complete details to get appointments and medical records
      fetchPatientDetails();
    } else {
      fetchPatientDetails();
    }
  }, [initialPatientData]);

  const parseQRText = (qrText) => {
    if (typeof qrText !== 'string') return qrText;
    const lines = qrText.split('\n');
    const data = {};
    lines.forEach((line) => {
      const [key, value] = line.split(':');
      if (key && value) {
        const k = key.trim().toLowerCase();
        const v = value.trim();
        if (k.includes('email')) data.email = v;
        if (k.includes('nic')) data.nicNumber = v;
        if (k.includes('patient id')) data.patientId = v;
        if (k.includes('name')) data.fullName = v;
      }
    });
    return data.email;
  };


  const fetchPatientDetails = async () => {
    const email = initialPatientData.email;
    console.log("Email of him is : ", email);
    try {
      setLoading(true);

      // First try to use patientId if available (most reliable for appointments)
      if (email) {
        const response = await patientService.getPatientByEmailStandalone(email);
        setPatientData(response.data);
        return;
      }                           
      
      // Fallback to email-based lookup if we have patient email
      // if (email) {
      //   console.log('Fetching patient details for email:', email);
      //   const response = await patientService.getPatientByEmail(email);
      //   setPatientData(response.data);
      //   return;
      // }
      
      throw new Error('No patient ID or email available for lookup');
    } catch (error) {
      console.error('Error fetching patient details:', error);
      Alert.alert('Error', error.message || 'Failed to fetch patient details');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPatientDetails();
    setRefreshing(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Loading patient details...</Text>
      </View>
    );
  }

  if (!patientData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No patient data found</Text>
        <Button mode="contained" onPress={() => navigation.goBack()}>
          Go Back
        </Button>
      </View>
    );
  }

  const { patient, medicalRecords = [], appointments = [] } = patientData;
  const patientInfo = patient || patientData;

  const getTodayAppointments = () => {
    const today = new Date();
    return (appointments || []).filter((a) => {
      if (!a || !a.date) return false;
      const d = new Date(a.date);
      return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
    });
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Button 
          mode="text" 
          onPress={async () => {
            // Clear scan data when going back to ensure fresh scans
            try {
              await patientService.clearScanData();
              console.log('Cleared scan data when navigating back');
            } catch (error) {
              console.warn('Failed to clear scan data on back navigation:', error);
            }
            navigation.goBack();
          }}
          style={styles.backButton}
          textColor="white"
        >
          ← Back
        </Button>
        <Title style={styles.headerTitle}>Patient Details</Title>
      </View>

      {/* Patient Info Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.patientHeader}>
            <Avatar.Text 
              size={60} 
              label={patientInfo.fullName.charAt(0)} 
              style={styles.avatar}
            />
            <View style={styles.patientInfo}>
              <Title style={styles.patientName}>{patientInfo.fullName}</Title>
              <Text style={styles.patientId}>ID: {patientInfo.patientId}</Text>
              <Chip mode="outlined" style={styles.bloodGroupChip}>
                {patientInfo.bloodGroup}
              </Chip>
            </View>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Age</Text>
              <Text style={styles.infoValue}>{calculateAge(patientInfo.dateOfBirth)} years</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Gender</Text>
              <Text style={styles.infoValue}>{patientInfo.gender}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{patientInfo.email}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{patientInfo.contactNumber}</Text>
            </View>
          </View>

          {patientInfo.allergies && (
            <View style={styles.alertSection}>
              <Text style={styles.alertLabel}>⚠️ Allergies</Text>
              <Text style={styles.alertText}>{patientInfo.allergies}</Text>
            </View>
          )}

          {patientInfo.existingConditions && (
            <View style={styles.alertSection}>
              <Text style={styles.alertLabel}>🏥 Existing Conditions</Text>
              <Text style={styles.alertText}>{patientInfo.existingConditions}</Text>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Action buttons */}
      <View style={styles.actionColumn}>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('Appointments', { appointments })}
          style={styles.fullButton}
        >
          View Appointments
        </Button>

        <Button
          mode="outlined"
          onPress={() => navigation.navigate('MedicalRecords', { medicalRecords })}
          style={[styles.fullButton, { marginTop: 10 }]}
        >
          View Medical Records
        </Button>

        <Button
          mode="contained"
          onPress={openTodayModal}
          style={[styles.fullButton, { marginTop: 10 }]}
        >
          Today Appointment
        </Button>
      </View>
    
      <Portal>
        <Modal visible={todayModalVisible} onDismiss={closeTodayModal} contentContainerStyle={styles.todayModalContainer}>
          <Card style={styles.todayModalCard}>
            <Card.Content>
              <View style={styles.todayModalHeader}>
                <Title>Today's Appointments</Title>
                <IconButton icon="close" size={20} onPress={closeTodayModal} />
              </View>

              <ScrollView style={{ maxHeight: 420 }}>
                {getTodayAppointments().length === 0 ? (
                  <View style={styles.noDataSection}>
                    <Text style={styles.noDataText}>No appointments for today</Text>
                    <Text style={styles.noDataSubText}>Try checking other dates</Text>
                  </View>
                ) : (
                  getTodayAppointments().map((appt, idx) => (
                    <View key={appt._id || idx} style={styles.todayItem}>
                      <View style={styles.appointmentHeader}>
                        <Text style={styles.appointmentDate}>{new Date(appt.date).toLocaleDateString()} {appt.time || ''}</Text>
                        <Text style={styles.appointmentDepartment}>{appt.department}</Text>
                      </View>
                      <Text style={styles.appointmentDoctor}>Dr. {appt.doctor}</Text>
                      <Text style={styles.appointmentReason}>{appt.reason}</Text>

                      <View style={{ marginTop: 8, flexDirection: 'row', justifyContent: 'flex-end' }}>
                      </View>
                    </View>
                  ))
                )}
              </ScrollView>
            </Card.Content>
          </Card>
        </Modal>
      </Portal>

      {/* Medical records and appointments moved to their dedicated screens */}
    </ScrollView>
  );
}

const getStatusColor = (status) => {
  switch (status) {
    case 'completed': return '#e8f5e8';
    case 'confirmed': return '#e3f2fd';
    case 'pending': return '#fff3e0';
    case 'cancelled': return '#ffebee';
    default: return '#f5f5f5';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
    backButtonText: {
    color: 'white',      // text color
    fontSize: 16,        // font size
    fontWeight: 'bold',  // bold text
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#1976d2',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  card: {
    margin: 16,
    marginBottom: 8,
    elevation: 4,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    backgroundColor: '#1976d2',
    marginRight: 16,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  patientId: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  bloodGroupChip: {
    alignSelf: 'flex-start',
  },
  divider: {
    marginVertical: 16,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  infoItem: {
    width: '48%',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: 'bold',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
  },
  alertSection: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  alertLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 14,
    color: '#856404',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1976d2',
  },
  recordItem: {
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  recordDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  recordDepartment: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '500',
  },
  recordDoctor: {
    fontSize: 14,
    color: '#666',
  },
  recordDiagnosis: {
    fontSize: 14,
    color: '#333',
    marginTop: 4,
    fontStyle: 'italic',
  },
  recordDivider: {
    marginTop: 12,
  },
  appointmentItem: {
    marginBottom: 12,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  appointmentDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  appointmentDepartment: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '500',
  },
  appointmentDoctor: {
    fontSize: 14,
    color: '#666',
  },
  appointmentReason: {
    fontSize: 14,
    color: '#333',
    marginTop: 4,
  },
  appointmentType: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  appointmentPriority: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  appointmentSymptoms: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
    fontStyle: 'italic',
  },
  appointmentNotes: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
    fontStyle: 'italic',
  },
  statusChip: {
    marginLeft: 8,
  },
  noDataText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  noDataSection: {
    alignItems: 'center',
    padding: 16,
  },
  noDataSubText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    margin: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  actionColumn: {
    flexDirection: 'column',
    margin: 16,
  },
  fullButton: {
    width: '100%',
  },
  loadingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  todayModalContainer: {
    margin: 20,
    backgroundColor: 'transparent'
  },
  todayModalCard: {
    borderRadius: 12,
    overflow: 'hidden'
  },
  todayModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  todayItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  }
});