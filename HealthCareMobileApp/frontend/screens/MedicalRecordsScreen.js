import React, { useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Card, Title, Text, Divider, Button, Portal, Modal, IconButton } from 'react-native-paper';

export default function MedicalRecordsScreen({ route, navigation }) {
  const { medicalRecords = [], patientData } = route.params || {};
  const patient = (patientData && (patientData.patient || patientData)) || {};

  const [visibleRecord, setVisibleRecord] = useState(null);

  const openRecord = (record) => setVisibleRecord(record);
  const closeRecord = () => setVisibleRecord(null);

  const renderSummary = (item) => (
    <TouchableOpacity onPress={() => openRecord(item)} activeOpacity={0.8}>
      <Card style={styles.summaryCard}>
        <Card.Content>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryDate}>{new Date(item.date).toLocaleDateString()}</Text>
            <Text style={styles.summaryDept}>{item.department}</Text>
          </View>
          <View style={styles.summaryRowSmall}>
            <Text style={styles.summaryDoctor}>Dr. {item.doctor}</Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button mode="text" onPress={() => navigation.goBack()} textColor="white">← Back</Button>
        <Title style={styles.headerTitle}>Medical Records</Title>
      </View>
      <View style={{ height: 10 }} />

      <FlatList
        data={medicalRecords}
        keyExtractor={(item, idx) => item._id || String(idx)}
        renderItem={({ item }) => renderSummary(item)}
        ItemSeparatorComponent={() => <Divider />}
        contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
      />

      <Portal>
        <Modal visible={!!visibleRecord} onDismiss={closeRecord} contentContainerStyle={styles.modalContainer}>
          {visibleRecord ? (
            <Card style={styles.modalCard}>
              <Card.Content>
                <View style={styles.modalHeader}>
                  <Title>{new Date(visibleRecord.date).toLocaleString()}</Title>
                  <IconButton icon="close" size={20} onPress={closeRecord} />
                </View>

                <ScrollView style={{ maxHeight: 420 }}>
                  <Text style={styles.modalDept}>{visibleRecord.department}</Text>
                  <Text style={styles.modalDoctor}>Dr. {visibleRecord.doctor}</Text>

                  {visibleRecord.chiefComplaint ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Chief Complaint</Text>
                      <Text style={styles.sectionText}>{visibleRecord.chiefComplaint}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.presentIllness ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Present Illness</Text>
                      <Text style={styles.sectionText}>{visibleRecord.presentIllness}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.finalDiagnosis ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Final Diagnosis</Text>
                      <Text style={styles.sectionText}>{visibleRecord.finalDiagnosis}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.prescription ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Prescription</Text>
                      <Text style={styles.sectionText}>{visibleRecord.prescription}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.labTests ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Lab Tests</Text>
                      <Text style={styles.sectionText}>{visibleRecord.labTests}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.testResults ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Test Results</Text>
                      <Text style={styles.sectionText}>{visibleRecord.testResults}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.followUpAdvice ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Follow up</Text>
                      <Text style={styles.sectionText}>{visibleRecord.followUpAdvice}</Text>
                    </View>
                  ) : null}

                  {visibleRecord.additionalNotes ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Notes</Text>
                      <Text style={styles.sectionText}>{visibleRecord.additionalNotes}</Text>
                    </View>
                  ) : null}
                </ScrollView>
              </Card.Content>
            </Card>
          ) : null}
        </Modal>
      </Portal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#1976d2',
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  headerTitle: { color: 'white', fontSize: 18, marginLeft: 12 },
  title: { marginBottom: 12, color: '#1976d2' },
  card: { marginBottom: 8 },
  date: { fontWeight: 'bold' },
  department: { color: '#1976d2' },

  /* summary card (compact 4 fields) */
  summaryCard: {
    marginVertical: 6,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 3,
    backgroundColor: '#ffffff'
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  summaryRowSmall: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  summaryDate: { color: '#666', fontSize: 12 },
  summaryDept: { color: '#1565C0', fontWeight: '600' },
  summaryDoctor: { color: '#333' },
  summaryDiag: { color: '#444', maxWidth: '55%', textAlign: 'right' },

  /* modal styles */
  modalContainer: {
    margin: 20,
    backgroundColor: 'transparent'
  },
  modalCard: {
    borderRadius: 12,
    overflow: 'hidden'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modalDept: { color: '#1565C0', marginTop: 6, marginBottom: 2 },
  modalDoctor: { color: '#333', marginBottom: 8 },

  /* existing detailed card styles (kept for compatibility) */
  recordCard: {
    marginVertical: 8,
    borderRadius: 8,
    elevation: 2,
    backgroundColor: '#fff',
    overflow: 'hidden'
  },
  recordHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  recordDate: {
    color: '#666',
    fontSize: 12
  },
  visitType: {
    fontSize: 12,
    color: '#1E88E5',
    fontWeight: '700'
  },
  departmentLink: {
    marginBottom: 4,
    color: '#1565C0',
    fontWeight: '600'
  },
  doctor: {
    marginBottom: 8,
    color: '#333'
  },
  section: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4
  },
  sectionText: {
    color: '#444',
    fontSize: 13,
    lineHeight: 18
  }
});

