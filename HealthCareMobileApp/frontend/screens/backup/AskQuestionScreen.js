import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ScrollView } from 'react-native';
import { API_BASE } from '../services/api';

const SUBJECTS = ['Math', 'Science', 'English', 'History', 'Geography'];
const CLASSROOMS = ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11'];

export default function AskQuestionScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('Math');
  const [topic, setTopic] = useState('');
  const [classroom, setClassroom] = useState('Grade 10');
  const [busy, setBusy] = useState(false);

  async function submitQuestion() {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a question title');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          subject,
          topic: topic.trim(),
          classroom,
          askedBy: 'student@example.com', // Replace with actual user
          askedByName: 'Student Name'
        })
      });

      if (response.ok) {
        Alert.alert('Success', 'Question posted successfully!');
        navigation.goBack();
      } else {
        Alert.alert('Error', 'Failed to post question');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Ask a Question</Text>

      <Text style={styles.label}>Question Title *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="What's your question?"
        multiline
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Provide more details..."
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Subject</Text>
      <View style={styles.chipContainer}>
        {SUBJECTS.map((s) => (
          <Pressable
            key={s}
            style={[styles.chip, subject === s && styles.activeChip]}
            onPress={() => setSubject(s)}
          >
            <Text style={[styles.chipText, subject === s && styles.activeChipText]}>{s}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Topic (Optional)</Text>
      <TextInput
        style={styles.input}
        value={topic}
        onChangeText={setTopic}
        placeholder="e.g., Algebra, Photosynthesis"
      />

      <Text style={styles.label}>Classroom</Text>
      <View style={styles.chipContainer}>
        {CLASSROOMS.map((c) => (
          <Pressable
            key={c}
            style={[styles.chip, classroom === c && styles.activeChip]}
            onPress={() => setClassroom(c)}
          >
            <Text style={[styles.chipText, classroom === c && styles.activeChipText]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[styles.submitButton, busy && styles.disabledButton]}
        onPress={submitQuestion}
        disabled={busy}
      >
        <Text style={styles.submitButtonText}>
          {busy ? 'Posting...' : 'Post Question'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
    color: '#111827',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
    color: '#374151',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: 'white',
  },
  activeChip: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipText: {
    fontSize: 14,
    color: '#6B7280',
  },
  activeChipText: {
    color: 'white',
  },
  submitButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
};