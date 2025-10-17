import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert, Modal, FlatList, Image, Dimensions } from 'react-native';
import * as Sharing from 'expo-sharing';
import { Button } from 'react-native-paper';
import { auth, db } from '../services/firebaseAuth';
import { collection, query, where, getDocs, orderBy, updateDoc, doc, getDoc, addDoc, serverTimestamp } from 'firebase/firestore';

export default function QuestionFeedScreen({ navigation }) {
  const [questions, setQuestions] = useState([]);
  const [userGrade, setUserGrade] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');

  const [loading, setLoading] = useState(false);
  const [showAnswerForm, setShowAnswerForm] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('All');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('All');
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (userRole && (userGrade || userRole === 'teacher')) {
      fetchQuestions();
    }
  }, [userGrade, userRole]);

  const fetchUserData = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserRole(userData.role);
          setUserGrade(userData.grade);
          setUserName(userData.displayName || 'User');
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      let q = query(
        collection(db, 'questions'),
        where('status', '==', 'unanswered')
      );
      
      const querySnapshot = await getDocs(q);
      let questionsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Filter by grade and exclude own questions
      if (userRole === 'teacher') {
        // Teachers see all grades, exclude own questions
        questionsData = questionsData.filter(q => q.askedBy !== auth.currentUser?.uid);
      } else if (userRole === 'tutor' && userGrade) {
        // Tutors see their grade and below, exclude own questions
        const allowedGrades = [];
        for (let i = 6; i <= parseInt(userGrade); i++) {
          allowedGrades.push(i.toString());
        }
        questionsData = questionsData.filter(q => allowedGrades.includes(q.grade) && q.askedBy !== auth.currentUser?.uid);
      } else if (userGrade) {
        // Students see only their grade, exclude own questions
        questionsData = questionsData.filter(q => q.grade === userGrade && q.askedBy !== auth.currentUser?.uid);
      }
      
      // Sort by creation date - newest first (newest at top, oldest at bottom)
      questionsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA; // Newest questions appear at top
      });
      
      console.log('Final questions for grade', userGrade, ':', questionsData.length);
      setQuestions(questionsData);
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      Alert.alert('Error', 'Please enter your answer');
      return;
    }

    try {
      const questionRef = doc(db, 'questions', selectedQuestion.id);
      const newAnswer = {
        answer: answer.trim(),
        answeredBy: auth.currentUser.uid,
        answeredByName: userName,
        createdAt: new Date(),
        upvotes: 0
      };
      
      const updatedAnswers = [...(selectedQuestion.answers || []), newAnswer];
      
      await updateDoc(questionRef, {
        answers: updatedAnswers,
        status: 'answered'
      });

      // Create notification for question owner
      console.log('Creating notification for user:', selectedQuestion.askedBy);
      try {
        await addDoc(collection(db, 'notifications'), {
          userId: selectedQuestion.askedBy,
          type: 'answer',
          title: 'New answer to your question',
          message: `${userName} answered your question: "${selectedQuestion.question.substring(0, 50)}${selectedQuestion.question.length > 50 ? '...' : ''}"`,
          questionId: selectedQuestion.id,
          read: false,
          createdAt: serverTimestamp()
        });
        console.log('Notification created successfully');
      } catch (notifError) {
        console.error('Error creating notification:', notifError);
      }
      
      setAnswer('');
      setShowAnswerForm(false);
      setSelectedQuestion(null);
      Alert.alert('Success', 'Answer submitted successfully!');
      fetchQuestions();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit answer');
    }
  };

  let filteredQuestions = questions;
  
  // Filter by subject
  if (selectedSubjectFilter !== 'All') {
    filteredQuestions = filteredQuestions.filter(q => q.subject === selectedSubjectFilter);
  }
  
  // Filter by grade (for teachers and tutors)
  if ((userRole === 'teacher' || userRole === 'tutor') && selectedGradeFilter !== 'All') {
    filteredQuestions = filteredQuestions.filter(q => q.grade === selectedGradeFilter);
  }

  const unansweredCount = filteredQuestions.filter(q => !q.answers || q.answers.length === 0).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Q&A Forum</Text>
        <Text style={styles.subtitle}>{unansweredCount} unanswered questions</Text>
      </View>
      
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['All', 'Mathematics', 'Science', 'English', 'History', 'Geography', 'Other'].map(subject => (
            <Pressable 
              key={subject}
              style={[styles.filterButton, selectedSubjectFilter === subject && styles.activeFilterButton]}
              onPress={() => setSelectedSubjectFilter(subject)}
            >
              <Text style={[styles.filterText, selectedSubjectFilter === subject && styles.activeFilterText]}>{subject}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      
      {(userRole === 'teacher' || userRole === 'tutor') && (
        <View style={styles.gradeFilterBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(() => {
              let gradeOptions = ['All'];
              if (userRole === 'teacher') {
                gradeOptions = ['All', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11'];
              } else if (userRole === 'tutor' && userGrade) {
                for (let i = 6; i <= parseInt(userGrade); i++) {
                  gradeOptions.push(`Grade ${i}`);
                }
              }
              return gradeOptions.map(grade => (
                <Pressable 
                  key={grade}
                  style={[styles.filterButton, selectedGradeFilter === grade && styles.activeFilterButton]}
                  onPress={() => setSelectedGradeFilter(grade === 'All' ? 'All' : grade.replace('Grade ', ''))}
                >
                  <Text style={[styles.filterText, selectedGradeFilter === (grade === 'All' ? 'All' : grade.replace('Grade ', '')) && styles.activeFilterText]}>{grade}</Text>
                </Pressable>
              ));
            })()} 
          </ScrollView>
        </View>
      )}

      <FlatList
        style={styles.content}
        contentContainerStyle={styles.listContainer}
        data={filteredQuestions}
        keyExtractor={(item) => item.id}
        renderItem={({ item: q }) => {
          const isMyQuestion = q.askedBy === auth.currentUser?.uid;
          return (
            <View style={[styles.chatContainer, isMyQuestion ? styles.myQuestionContainer : styles.othersQuestionContainer]}>
              {!isMyQuestion && <Text style={styles.chatNameLabel}>{q.askedByName || 'Anonymous'}</Text>}
              <View style={[styles.chatBubble, isMyQuestion ? styles.myQuestionBubble : styles.othersQuestionBubble]}>
                {q.image && (
                  <Pressable onPress={() => {
                    console.log('Image pressed:', q.image);
                    setSelectedImage(q.image);
                    setShowImageModal(true);
                  }}>
                    <Image source={{ uri: q.image }} style={styles.questionImage} />
                  </Pressable>
                )}
                <Text style={[styles.chatQuestionText, isMyQuestion ? styles.myQuestionText : styles.othersQuestionText]}>{q.question}</Text>
                {q.subject && (
                  <Text style={[styles.subjectTag, isMyQuestion ? styles.mySubjectTag : styles.othersSubjectTag]}>
                    📚 {q.subject}
                  </Text>
                )}
                <View style={styles.chatMetaRow}>
                  <Text style={[styles.chatMeta, isMyQuestion ? styles.myQuestionMeta : styles.othersQuestionMeta]}>
                    {(userRole === 'teacher' || userRole === 'tutor') ? `Grade ${q.grade} • ` : ''}{q.createdAt?.toDate?.()?.toLocaleDateString() || 'Recent'}
                  </Text>
                  <Button 
                    mode="contained" 
                    compact
                    onPress={() => {
                      setSelectedQuestion(q);
                      setShowAnswerForm(true);
                    }}
                    style={styles.chatAnswerBtnContained}
                    labelStyle={styles.chatAnswerBtnLabel}
                  >
                    Answer
                  </Button>
                </View>
              </View>
            </View>
          );
        }}
        showsVerticalScrollIndicator={false}
      />

      {/* Answer Modal */}
      <Modal
        visible={showAnswerForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAnswerForm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Answer Question</Text>
              <Pressable 
                style={styles.closeButton}
                onPress={() => setShowAnswerForm(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            
            <ScrollView style={styles.modalBody}>
              {selectedQuestion && (
                <View style={styles.questionPreview}>
                  <Text style={styles.previewLabel}>Question:</Text>
                  <Text style={styles.previewText}>{selectedQuestion.question}</Text>
                </View>
              )}
              
              <TextInput
                style={styles.answerInput}
                placeholder="Write your answer here..."
                value={answer}
                onChangeText={setAnswer}
                multiline
                numberOfLines={6}
                placeholderTextColor="#9ca3af"
              />
              
              <View style={styles.buttonRow}>
                <Button mode="contained" onPress={handleSubmitAnswer} style={styles.submitButton}>
                  Submit
                </Button>
                <Button mode="outlined" onPress={() => setShowAnswerForm(false)} style={styles.cancelButton}>
                  Cancel
                </Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles.imageModalOverlay}>
          <View style={styles.imageModalHeader}>
            <Pressable 
              style={styles.imageModalShare}
              onPress={async () => {
                if (selectedImage) {
                  try {
                    await Sharing.shareAsync(selectedImage);
                  } catch (error) {
                    Alert.alert('Error', 'Failed to share image');
                  }
                }
              }}
            >
              <Text style={styles.imageModalShareText}>📤</Text>
            </Pressable>
            <Pressable 
              style={styles.imageModalClose}
              onPress={() => setShowImageModal(false)}
            >
              <Text style={styles.imageModalCloseText}>×</Text>
            </Pressable>
          </View>
          {selectedImage && (
            <Image 
              source={{ uri: selectedImage }} 
              style={styles.modalImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  listContainer: {
    paddingBottom: 100,
  },
  chatContainer: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  chatNameLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
    marginLeft: 8,
  },
  myQuestionContainer: {
    alignItems: 'flex-end',
  },
  othersQuestionContainer: {
    alignItems: 'flex-start',
  },
  chatBubble: {
    width: '98%',
    padding: 16,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  myQuestionBubble: {
    backgroundColor: '#3b82f6',
    borderBottomRightRadius: 6,
  },
  othersQuestionBubble: {
    backgroundColor: '#f0fdf4',
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#dcfce7',
  },
  chatQuestionText: {
    fontSize: 16,
    marginBottom: 8,
    lineHeight: 22,
  },
  myQuestionText: {
    color: 'white',
  },
  othersQuestionText: {
    color: '#1e293b',
  },
  chatMeta: {
    fontSize: 12,
    marginTop: 4,
  },
  myQuestionMeta: {
    color: '#e0f2fe',
  },
  othersQuestionMeta: {
    color: '#64748b',
  },
  chatMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  chatAnswerBtnContained: {
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  chatAnswerBtnLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  questionImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 12,
    resizeMode: 'cover',
  },
  subjectTag: {
    fontSize: 12,
    marginBottom: 6,
    fontWeight: '600',
  },
  mySubjectTag: {
    color: '#e0f2fe',
  },
  othersSubjectTag: {
    color: '#64748b',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 22,
    color: '#64748b',
    fontWeight: '600',
    lineHeight: 24,
  },
  modalBody: {
    padding: 20,
  },
  questionPreview: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  previewLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  previewText: {
    fontSize: 16,
    color: '#1e293b',
    lineHeight: 22,
  },
  answerInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 140,
    textAlignVertical: 'top',
    marginBottom: 20,
    backgroundColor: 'white',
    color: '#1e293b',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingVertical: 6,
    marginRight: 8,
  },
  cancelButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 6,
    borderColor: '#cbd5e1',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterBar: {
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  gradeFilterBar: {
    backgroundColor: '#f8fafc',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  activeFilterButton: {
    backgroundColor: '#3b82f6',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  filterText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  activeFilterText: {
    color: 'white',
    fontWeight: '600',
  },
  imageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalHeader: {
    position: 'absolute',
    top: 50,
    right: 24,
    zIndex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  imageModalShare: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalShareText: {
    fontSize: 20,
  },
  imageModalClose: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalCloseText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
  },
  modalImage: {
    width: '90%',
    height: '80%',
    borderRadius: 8,
  },
};