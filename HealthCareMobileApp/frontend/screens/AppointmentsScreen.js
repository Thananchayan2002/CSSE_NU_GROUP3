import React, { useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Card, Title, Text, Divider, Button, Portal, Modal, IconButton } from 'react-native-paper';

export default function AppointmentsScreen({ route, navigation }) {
  const { appointments = [], patientData } = route.params || {};
  const patient = (patientData && (patientData.patient || patientData)) || {};

  const [visibleAppt, setVisibleAppt] = useState(null);
  const openAppt = (a) => setVisibleAppt(a);
  const closeAppt = () => setVisibleAppt(null);

  const renderSummary = (item) => (
    <TouchableOpacity activeOpacity={0.85} onPress={() => openAppt(item)}>
      <Card style={styles.summaryCard}>
        <Card.Content>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryDate}>{new Date(item.date).toLocaleDateString()} {item.time || ''}</Text>
            <Text style={styles.summaryDept}>{item.department}</Text>
          </View>
          <View style={styles.summaryRowSmall}>
            <Text style={styles.summaryDoctor}>Dr. {item.doctor}</Text>
            <Text style={styles.summaryReason}>{item.reason || '—'}</Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button mode="text" onPress={() => navigation.goBack()} textColor="white">← Back</Button>
        <Title style={styles.headerTitle}>Appointments</Title>
      </View>
      <View style={{ height: 10 }} />
      <FlatList
        data={appointments}
        keyExtractor={(item, idx) => item._id || String(idx)}
        renderItem={({ item }) => renderSummary(item)}
        ItemSeparatorComponent={() => <Divider />}
        contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
      />

      <Portal>
        <Modal visible={!!visibleAppt} onDismiss={closeAppt} contentContainerStyle={styles.modalContainer}>
          {visibleAppt ? (
            <Card style={styles.modalCard}>
              <Card.Content>
                <View style={styles.modalHeader}>
                  <Title>{new Date(visibleAppt.date).toLocaleDateString()}</Title>
                  <IconButton icon="close" size={20} onPress={closeAppt} />
                </View>

                <ScrollView style={{ maxHeight: 420 }}>
                  <Text style={styles.modalDept}>{visibleAppt.department}</Text>
                  <Text style={styles.modalDoctor}>Dr. {visibleAppt.doctor}</Text>

                  {visibleAppt.time ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Appointment Time</Text>
                      <Text style={styles.sectionText}>{visibleAppt.time}</Text>
                    </View>
                  ) : null}


                  {visibleAppt.reason ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Reason</Text>
                      <Text style={styles.sectionText}>{visibleAppt.reason}</Text>
                    </View>
                  ) : null}

                  {visibleAppt.notes ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Notes</Text>
                      <Text style={styles.sectionText}>{visibleAppt.notes}</Text>
                    </View>
                  ) : null}

                  {visibleAppt.location ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Location</Text>
                      <Text style={styles.sectionText}>{visibleAppt.location}</Text>
                    </View>
                  ) : null}

                  {visibleAppt.status ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Status</Text>
                      <Text style={styles.sectionText}>{visibleAppt.status}</Text>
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
  headerTitle: { color: 'white', fontSize: 18, marginLeft: 12 },
  title: { marginBottom: 12, color: '#1976d2' },
  card: { marginBottom: 8 },
  date: { fontWeight: 'bold' },
  department: { color: '#1976d2' },

  /* summary card */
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
  summaryReason: { color: '#444', maxWidth: '55%', textAlign: 'right' },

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

  /* shared section styles */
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
