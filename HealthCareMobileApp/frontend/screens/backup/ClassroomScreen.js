import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, Alert, Image, Modal, FlatList, KeyboardAvoidingView, Platform, PanResponder, Animated } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { auth, db } from '../services/firebaseAuth';
import { doc, getDoc, collection, addDoc, query, where, getDocs, orderBy, updateDoc, serverTimestamp } from 'firebase/firestore';

export default function ClassroomScreen({ route, navigation }) {
  const { classroom } = route.params || {};
  const [userRole, setUserRole] = useState(null);
  const [userGrade, setUserGrade] = useState(null);
  const [userName, setUserName] = useState('');
  const [question, setQuestion] = useState('');
  const [questions, setQuestions] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [resources, setResources] = useState([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionCategory, setQuestionCategory] = useState('General');
  const [questionPriority, setQuestionPriority] = useState('Normal');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showAnswerForm, setShowAnswerForm] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [expandedQuestion, setExpandedQuestion] = useState(null);
  const [showMyQuestions, setShowMyQuestions] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const flatListRef = useRef(null);
  
  const pan = useRef(new Animated.ValueXY()).current;
  const isDragging = useRef(false);
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
      },
      onPanResponderGrant: () => {
        isDragging.current = true;
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
        setTimeout(() => { isDragging.current = false; }, 100);
      },
    })
  ).current;

  const handleFabPress = () => {
    if (!isDragging.current) {
      setShowMyQuestions(true);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchResources();
    fetchAllQuestions();
  }, []);

  useEffect(() => {
    if (userRole && (userGrade || classroom?.grade)) {
      fetchQuestions();
    }
  }, [userRole, userGrade, classroom?.grade]);

  const fetchUserData = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserRole(userData.role);
          setUserGrade(userData.grade);
          setUserName(userData.displayName || 'Student');
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchQuestions = async () => {
    try {
      const q = query(
        collection(db, 'questions'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      let questionsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Filter by classroom grade if provided, otherwise use user's grade for students
      const filterGrade = classroom?.grade || userGrade;
      if ((userRole === 'student' || userRole === 'tutor') && filterGrade) {
        questionsData = questionsData.filter(q => q.grade === filterGrade);
      } else if (userRole === 'teacher' && classroom?.grade) {
        questionsData = questionsData.filter(q => q.grade === classroom.grade);
      }
      
      setQuestions(questionsData);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const fetchAllQuestions = async () => {
    try {
      const q = query(
        collection(db, 'questions'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const questionsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAllQuestions(questionsData);
    } catch (error) {
      console.error('Error fetching all questions:', error);
    }
  };

  const fetchResources = async () => {
    const mockResources = [
      { id: 1, title: 'Math Notes - Chapter 5', type: 'PDF', uploadedBy: 'Teacher' },
      { id: 2, title: 'Science Lab Guide', type: 'PDF', uploadedBy: 'Teacher' },
      { id: 3, title: 'History Past Papers', type: 'PDF', uploadedBy: 'Teacher' }
    ];
    setResources(mockResources);
  };

  const handleAskQuestion = async () => {
    if (!question.trim() && !selectedImage) {
      Alert.alert('Error', 'Please enter your question or select an image');
      return;
    }
    

    if (!selectedSubject) {
      Alert.alert('Error', 'Please select a subject for your question');
      return;
    }

    try {
      const questionGrade = classroom?.grade || userGrade;
      const questionData = {
        question: question.trim(),
        image: selectedImage,
        subject: selectedSubject,
        askedBy: auth.currentUser.uid,
        askedByEmail: auth.currentUser.email,
        askedByName: userName,
        grade: questionGrade,
        createdAt: new Date(),
        answers: [],
        upvotes: 0,
        status: 'unanswered'
      };

      await addDoc(collection(db, 'questions'), questionData);
      
      setQuestion('');
      setSelectedImage(null);
      setSelectedSubject(null);
      Alert.alert('Success', 'Question posted successfully!');
      fetchQuestions();
    } catch (error) {
      Alert.alert('Error', 'Failed to post question');
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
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

      // Award 5 points for providing an answer
      if (userRole === 'student') {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const currentPoints = userDoc.data().points || 0;
          const newPoints = currentPoints + 5;
          await updateDoc(userRef, {
            points: newPoints
          });
          
          // Check if user should be promoted to tutor
          if (newPoints >= 200 && userDoc.data().role === 'student') {
            await updateDoc(userRef, {
              role: 'tutor'
            });
            Alert.alert('Congratulations!', 'You have been promoted to Peer Tutor for reaching 200 points!');
          }
        }
      }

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
      Alert.alert('Success', 'Answer submitted successfully! (+5 points)');
      fetchQuestions();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit answer');
    }
  };

  const handleRateAnswer = async (questionId, answerIndex, rating, answeredBy) => {
    try {
      console.log('Rating answer:', { questionId, answerIndex, rating, answeredBy });
      
      // Update question with rating
      const questionRef = doc(db, 'questions', questionId);
      const questionDoc = await getDoc(questionRef);
      if (questionDoc.exists()) {
        const questionData = questionDoc.data();
        const updatedAnswers = [...questionData.answers];
        updatedAnswers[answerIndex] = {
          ...updatedAnswers[answerIndex],
          rating: rating,
          ratedBy: auth.currentUser.uid
        };
        
        await updateDoc(questionRef, {
          answers: updatedAnswers
        });
        console.log('Question updated with rating');
        
        // Update user points
        console.log('Updating points for user:', answeredBy);
        const userRef = doc(db, 'users', answeredBy);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const currentPoints = userData.points || 0;
          const newPoints = currentPoints + rating;
          console.log('Points update:', { currentPoints, rating, newPoints });
          
          await updateDoc(userRef, {
            points: newPoints
          });
          console.log('User points updated successfully');
          
          // Check if user should be promoted to tutor
          if (newPoints >= 200 && userData.role === 'student') {
            await updateDoc(userRef, {
              role: 'tutor'
            });
            console.log('User promoted to tutor');
          }
        } else {
          console.log('User document not found:', answeredBy);
        }
        
        Alert.alert('Success', `Rated ${rating} points! Points added to ${updatedAnswers[answerIndex].answeredByName}`);
        fetchQuestions();
      }
    } catch (error) {
      console.error('Error rating answer:', error);
      Alert.alert('Error', 'Failed to rate answer: ' + error.message);
    }
  };

  const handleDeleteAnswer = async (questionId, answerIndex) => {
    try {
      console.log('Starting delete process...');
      const questionRef = doc(db, 'questions', questionId);
      const questionDoc = await getDoc(questionRef);
      console.log('Question doc exists:', questionDoc.exists());
      
      if (questionDoc.exists()) {
        const questionData = questionDoc.data();
        console.log('Current answers:', questionData.answers);
        console.log('Deleting answer at index:', answerIndex);
        
        const updatedAnswers = [...questionData.answers];
        updatedAnswers.splice(answerIndex, 1);
        console.log('Updated answers after deletion:', updatedAnswers);
        
        await updateDoc(questionRef, {
          answers: updatedAnswers,
          status: updatedAnswers.length > 0 ? 'answered' : 'unanswered'
        });
        console.log('Firebase update completed');
        
        Alert.alert('Success', 'Answer deleted successfully!');
        await fetchQuestions();
        console.log('Questions refetched');
      } else {
        console.log('Question document does not exist');
      }
    } catch (error) {
      console.error('Delete error:', error);
      Alert.alert('Error', 'Failed to delete answer: ' + error.message);
    }
  };

  const renderStudentView = () => (
    <View style={styles.content}>
      {questions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>💬 No questions yet</Text>
          <Text style={styles.emptyStateSubtext}>Be the first to ask a question!</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={questions}
          inverted
          keyExtractor={(item) => item.id}
          renderItem={({ item: q }) => {
            const isMyQuestion = q.askedBy === auth.currentUser?.uid;
            return (
              <View style={[styles.chatContainer, isMyQuestion ? styles.myQuestionContainer : styles.othersQuestionContainer]}>
                {!isMyQuestion && <Text style={styles.chatNameLabel}>{q.askedByName || 'Anonymous'}</Text>}
                <View style={[styles.chatBubble, isMyQuestion ? styles.myQuestionBubble : styles.othersQuestionBubble]}>
                  <Pressable onPress={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}>
                    {q.image && (
                      <Pressable onPress={() => { setModalImage(q.image); setShowImageModal(true); }}>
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
                        {q.status} • 💬 {q.answers?.length || 0}
                      </Text>   
                      <Button 
                        mode="outlined" 
                        compact
                        onPress={(e) => {
                          e.stopPropagation();
                          setSelectedQuestion(q);
                          setShowAnswerForm(true);
                        }}
                        style={[styles.chatAnswerBtn, isMyQuestion && styles.myChatAnswerBtn]}
                        labelStyle={[styles.chatAnswerBtnText, isMyQuestion && styles.myChatAnswerBtnText]}
                      >
                        Answer
                      </Button>
                    </View>
                  </Pressable>
                  {expandedQuestion === q.id && q.answers && q.answers.length > 0 && (
                    <View style={styles.chatAnswersSection}>
                      {q.answers.map((ans, index) => (
                        <View key={index} style={styles.chatAnswerCard}>
                          <Text style={[styles.chatAnswerText, isMyQuestion && styles.myChatAnswerText]}>{ans.answer}</Text>
                          <Text style={[styles.chatAnswerMeta, isMyQuestion && styles.myChatAnswerMeta]}>By {ans.answeredByName}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            );
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );

  const renderTutorView = () => (
    <View style={styles.content}>
      {questions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>💬 No questions yet</Text>
          <Text style={styles.emptyStateSubtext}>No questions to help with right now</Text>
        </View>
      ) : (
        <FlatList
        ref={flatListRef}
        data={questions}
        inverted
        keyExtractor={(item) => item.id}
        renderItem={({ item: q }) => {
          const isMyQuestion = q.askedBy === auth.currentUser?.uid;
          return (
            <View style={[styles.chatContainer, isMyQuestion ? styles.myQuestionContainer : styles.othersQuestionContainer]}>
              {!isMyQuestion && <Text style={styles.chatNameLabel}>{q.askedByName || 'Anonymous'}</Text>}
              <View style={[styles.chatBubble, isMyQuestion ? styles.myQuestionBubble : styles.othersQuestionBubble]}>
                <Pressable onPress={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}>
                  {q.image && (
                    <Pressable onPress={() => { setModalImage(q.image); setShowImageModal(true); }}>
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
                      {q.status} • 💬 {q.answers?.length || 0}
                    </Text>   
                    <Button 
                      mode="outlined" 
                      compact
                      onPress={(e) => {
                        e.stopPropagation();
                        setSelectedQuestion(q);
                        setShowAnswerForm(true);
                      }}
                      style={[styles.chatAnswerBtn, isMyQuestion && styles.myChatAnswerBtn]}
                      labelStyle={[styles.chatAnswerBtnText, isMyQuestion && styles.myChatAnswerBtnText]}
                    >
                      Answer
                    </Button>
                  </View>
                </Pressable>
                {expandedQuestion === q.id && q.answers && q.answers.length > 0 && (
                  <View style={styles.chatAnswersSection}>
                    {q.answers.map((ans, index) => (
                      <View key={index} style={styles.chatAnswerCard}>
                        <Text style={[styles.chatAnswerText, isMyQuestion && styles.myChatAnswerText]}>{ans.answer}</Text>
                        <Text style={[styles.chatAnswerMeta, isMyQuestion && styles.myChatAnswerMeta]}>By {ans.answeredByName}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          );
        }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );

  const renderTeacherView = () => (
    <ScrollView style={styles.content}>
      {/* All Questions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>All Questions</Text>
        {questions.map((q) => {
          const isMyQuestion = q.askedBy === auth.currentUser?.uid;
          const firstLetter = q.askedByName ? q.askedByName.charAt(0).toUpperCase() : 'A';
          return (
            <View key={q.id} style={[styles.chatContainer, isMyQuestion ? styles.myQuestionContainer : styles.othersQuestionContainer]}>
              {isMyQuestion ? (
                <View style={[styles.chatBubble, styles.myQuestionBubble]}>
                  <Pressable onPress={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}>
                    <Text style={[styles.chatQuestionText, styles.myQuestionText]}>{q.question}</Text>
                    <View style={styles.chatMetaRow}>
                      <Text style={[styles.chatMeta, styles.myQuestionMeta]}>
                        Grade {q.grade} • 💬 {q.answers?.length || 0}
                      </Text>
                      <View style={styles.buttonGroup}>
                        <Button 
                          mode="outlined" 
                          compact
                          onPress={(e) => {
                            e.stopPropagation();
                            setSelectedQuestion(q);
                            setShowAnswerForm(true);
                          }}
                          style={styles.myChatAnswerBtn}
                          labelStyle={styles.myChatAnswerBtnText}
                        >
                          Answer
                        </Button>
                        <Button 
                          mode="outlined" 
                          compact
                          onPress={(e) => {
                            e.stopPropagation();
                            Alert.alert('Highlight', 'Highlight feature coming soon!');
                          }}
                          style={styles.myChatAnswerBtn}
                          labelStyle={styles.myChatAnswerBtnText}
                        >
                          ⭐
                        </Button>
                      </View>
                    </View>
                  </Pressable>
                  {expandedQuestion === q.id && q.answers && q.answers.length > 0 && (
                    <View style={styles.chatAnswersSection}>
                      {q.answers.map((ans, index) => (
                        <View key={index} style={styles.chatAnswerCard}>
                          <Text style={styles.myChatAnswerText}>{ans.answer}</Text>
                          <Text style={styles.myChatAnswerMeta}>By {ans.answeredByName}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.chatRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{firstLetter}</Text>
                  </View>
                  <View style={[styles.chatBubble, styles.othersQuestionBubble]}>
                    <Pressable onPress={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}>
                      <Text style={[styles.chatQuestionText, styles.othersQuestionText]}>{q.question}</Text>
                      <Text style={styles.chatAskedBy}>By {q.askedByName || 'Anonymous'}</Text>
                      <View style={styles.chatMetaRow}>
                        <Text style={[styles.chatMeta, styles.othersQuestionMeta]}>
                          Grade {q.grade} • 💬 {q.answers?.length || 0}
                        </Text>
                        <View style={styles.buttonGroup}>
                          <Button 
                            mode="outlined" 
                            compact
                            onPress={(e) => {
                              e.stopPropagation();
                              setSelectedQuestion(q);
                              setShowAnswerForm(true);
                            }}
                            style={styles.chatAnswerBtn}
                            labelStyle={styles.chatAnswerBtnText}
                          >
                            Answer
                          </Button>
                          <Button 
                            mode="outlined" 
                            compact
                            onPress={(e) => {
                              e.stopPropagation();
                              Alert.alert('Highlight', 'Highlight feature coming soon!');
                            }}
                            style={styles.chatAnswerBtn}
                            labelStyle={styles.chatAnswerBtnText}
                          >
                            ⭐
                          </Button>
                        </View>
                      </View>
                    </Pressable>
                    {expandedQuestion === q.id && q.answers && q.answers.length > 0 && (
                      <View style={styles.chatAnswersSection}>
                        {q.answers.map((ans, index) => (
                          <View key={index} style={styles.chatAnswerCard}>
                            <Text style={styles.chatAnswerText}>{ans.answer}</Text>
                            <Text style={styles.chatAnswerMeta}>By {ans.answeredByName}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );

  const renderParentView = () => (
    <ScrollView style={styles.content}>
      {/* Child Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Child's Progress</Text>
        <View style={styles.childCard}>
          <Text style={styles.childName}>👤 Child: John Doe</Text>
          <Text style={styles.childGrade}>📚 Grade: {userGrade || 'N/A'}</Text>
          <Text style={styles.childPoints}>🏆 Points: 150</Text>
          <Text style={styles.childRank}>🥇 Class Rank: #12</Text>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityCard}>
          <Text style={styles.activityText}>✅ Answered 3 questions today</Text>
          <Text style={styles.activityText}>📖 Downloaded Math notes</Text>
          <Text style={styles.activityText}>🏆 Earned "Helper" badge</Text>
        </View>
      </View>

      {/* Weekly Digest */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Digest</Text>
        <View style={styles.digestCard}>
          <Text style={styles.digestText}>📊 Questions Asked: 5</Text>
          <Text style={styles.digestText}>💡 Questions Answered: 12</Text>
          <Text style={styles.digestText}>⭐ Points Earned: 45</Text>
          <Text style={styles.digestText}>📈 Improvement: +15%</Text>
        </View>
      </View>

      {/* Child's Questions (Read-only) */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Child's Questions</Text>
        {questions.slice(0, 3).map((q) => (
          <View key={q.id} style={styles.readOnlyCard}>
            <Text style={styles.questionText}>{q.question}</Text>
            <Text style={styles.readOnlyText}>Status: {q.status}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderContent = () => {
    switch (userRole) {
      case 'student':
        return renderStudentView();
      case 'tutor':
        return renderTutorView();
      case 'teacher':
        return renderTeacherView();
      case 'parent':
        return renderParentView();
      default:
        return renderStudentView();
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>
          {classroom?.title || `${userRole?.charAt(0).toUpperCase() + userRole?.slice(1)} Dashboard`}
        </Text>
        <View style={styles.nameTag}>
          {userRole === 'tutor' ? (
            <Text style={styles.tutorBadgeText}>🎓 TUTOR</Text>
          ) : (
            <Text style={styles.nameText}>{userName}</Text>
          )}
        </View>
      </View>

      {renderContent()}
      
      {/* Ask Question Modal */}
      <Modal
        visible={showQuestionForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowQuestionForm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ask a Question</Text>
              <Pressable 
                style={styles.closeButton}
                onPress={() => setShowQuestionForm(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <TextInput
                style={styles.questionInput}
                placeholder="Question title..."
                value={questionTitle}
                onChangeText={setQuestionTitle}
              />
              
              <TextInput
                style={styles.questionInput}
                placeholder="Describe your question in detail..."
                value={question}
                onChangeText={setQuestion}
                multiline
                numberOfLines={4}
              />
              
              <View style={styles.subjectSection}>
                <Text style={styles.fieldLabel}>Subject:</Text>
                <View style={styles.subjectButtons}>
                  {['Mathematics', 'Science', 'English', 'History', 'Geography', 'Other'].map(subject => (
                    <Pressable 
                      key={subject}
                      style={[styles.subjectButton, selectedSubject === subject && styles.activeSubject]}
                      onPress={() => setSelectedSubject(subject)}
                    >
                      <Text style={[styles.subjectText, selectedSubject === subject && styles.activeSubjectText]}>{subject}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              
              <View style={styles.buttonRow}>
                <Button mode="contained" onPress={handleAskQuestion} style={styles.askButton}>
                  Ask Question
                </Button>
                <Button mode="outlined" onPress={() => Alert.alert('Feature', 'Snap & Solve coming soon!')}>
                  📷 Snap & Solve
                </Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Answer Question Modal */}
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
              />
              
              <View style={styles.buttonRow}>
                <Button mode="contained" onPress={handleSubmitAnswer} style={styles.submitButton}>
                  Submit Answer
                </Button>
                <Button mode="outlined" onPress={() => setShowAnswerForm(false)}>
                  Cancel
                </Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* My Questions Modal */}
      <Modal
        visible={showMyQuestions}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMyQuestions(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{userRole === 'teacher' ? 'Questions I Answered' : 'My Questions & Answers'}</Text>
              <Pressable 
                style={styles.closeButton}
                onPress={() => setShowMyQuestions(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            
            <ScrollView style={styles.modalBody}>
              {(userRole === 'teacher' ? allQuestions : questions).filter(q => 
                userRole === 'teacher' 
                  ? q.answers?.some(ans => ans.answeredBy === auth.currentUser?.uid)
                  : q.askedBy === auth.currentUser?.uid
              ).map((q) => (
                <View key={q.id} style={styles.questionCard}>
                  <Pressable onPress={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}>
                    {q.image && (
                      <Pressable onPress={() => { setModalImage(q.image); setShowImageModal(true); }}>
                        <Image source={{ uri: q.image }} style={styles.questionImage} />
                      </Pressable>
                    )}
                    <Text style={styles.questionText}>{q.question}</Text>
                    <Text style={styles.statusText}>Status: {q.status} • 💬 {q.answers?.length || 0}</Text>
                  </Pressable>
                  {expandedQuestion === q.id && q.answers && q.answers.length > 0 && (
                    <View style={styles.answersSection}>
                      <Text style={styles.answersTitle}>Answers:</Text>
                      {q.answers.map((ans, index) => {
                        const isMyAnswer = ans.answeredBy === auth.currentUser?.uid;
                        return (
                        <View key={index} style={[styles.answerCard, isMyAnswer && styles.myAnswerCard]}>
                          <View style={styles.answerHeader}>
                            <Text style={[styles.answerText, isMyAnswer && styles.myAnswerText]}>{ans.answer}</Text>
                            {!ans.rating && (
                              <Pressable 
                                style={styles.deleteAnswerBtn}
                                onPress={() => {
                                  console.log('Delete button pressed for answer:', index);
                                  console.log('Answer data:', ans);
                                  handleDeleteAnswer(q.id, index);
                                }}
                              >
                                <Text style={styles.deleteAnswerText}>×</Text>
                              </Pressable>
                            )}
                          </View>
                          <View style={styles.answerMetaRow}>
                            <Text style={[styles.answerMeta, isMyAnswer && styles.myAnswerMeta]}>By {ans.answeredByName}</Text>
                            {ans.rating ? (
                              <Text style={styles.ratedText}>Rated: ⭐{ans.rating}</Text>
                            ) : (
                              q.askedBy === auth.currentUser?.uid && (
                                <View style={styles.ratingButtons}>
                                  {[5, 10, 15, 20, 25].map(rating => (
                                    <Pressable
                                      key={rating}
                                      style={styles.ratingBtn}
                                      onPress={() => handleRateAnswer(q.id, index, rating, ans.answeredBy)}
                                    >
                                      <Text style={styles.ratingText}>⭐{rating}</Text>
                                    </Pressable>
                                  ))}
                                </View>
                              )
                            )}
                          </View>
                        </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Bottom Input Bar for Students and Tutors */}
      {(userRole === 'student' || userRole === 'tutor') && (
        <View>
          {selectedImage && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: selectedImage }} style={styles.previewImage} />
              <Pressable style={styles.removeImageBtn} onPress={() => setSelectedImage(null)}>
                <Text style={styles.removeImageText}>×</Text>
              </Pressable>
            </View>
          )}
          <View style={styles.bottomSubjectBar}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectScroll}>
              {['Mathematics', 'Science', 'English', 'History', 'Geography', 'Other'].map(subject => (
                <Pressable 
                  key={subject}
                  style={[styles.bottomSubjectButton, selectedSubject === subject && styles.bottomActiveSubject]}
                  onPress={() => setSelectedSubject(subject)}
                >
                  <Text style={[styles.bottomSubjectText, selectedSubject === subject && styles.bottomActiveSubjectText]}>{subject}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <View style={styles.inputBar}>
            <Pressable style={styles.imageButton} onPress={pickImage}>
              <Text style={styles.imageButtonText}>📷</Text>
            </Pressable>
            <TextInput
              style={styles.inputField}
              placeholder="Ask a question..."
              value={question}
              onChangeText={setQuestion}
              multiline
            />
            <Pressable style={styles.sendButton} onPress={handleAskQuestion}>
              <Text style={styles.sendButtonText}>➤</Text>
            </Pressable>
          </View>
        </View>
      )}
      
      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        transparent={true}
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles.imageModalOverlay}>
          <Pressable style={styles.imageModalClose} onPress={() => setShowImageModal(false)}>
            <Text style={styles.imageModalCloseText}>×</Text>
          </Pressable>
          {modalImage && (
            <Image source={{ uri: modalImage }} style={styles.fullscreenImage} />
          )}
        </View>
      </Modal>

      {/* My Questions FAB */}
      <Animated.View
        style={[styles.fab, { bottom: userRole === 'student' ? 80 : 50, transform: [{ translateX: pan.x }, { translateY: pan.y }] }]}
        {...panResponder.panHandlers}
      >
        <Pressable style={styles.fabPressable} onPress={handleFabPress}>
          <Text style={styles.fabText}>📋</Text>
        </Pressable>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 50,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: '#2563EB',
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },
  nameTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  nameText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  questionForm: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  questionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    marginBottom: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  fieldHalf: {
    flex: 0.48,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
  },
  picker: {
    padding: 12,
  },
  pickerText: {
    fontSize: 16,
    color: '#374151',
  },
  priorityButtons: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  activePriority: {
    backgroundColor: '#2563EB',
  },
  priorityText: {
    fontSize: 14,
    color: '#374151',
  },
  activePriorityText: {
    color: 'white',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  askButton: {
    flex: 1,
  },
  questionCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  questionText: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 8,
  },
  questionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  resourceCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  resourceMeta: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  progressCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  progressText: {
    fontSize: 16,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2563EB',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  profileCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  profileText: {
    fontSize: 16,
    marginBottom: 8,
  },
  analyticsCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  analyticsText: {
    fontSize: 16,
    marginBottom: 8,
  },
  childCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  childName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  childGrade: {
    fontSize: 16,
    marginBottom: 4,
  },
  childPoints: {
    fontSize: 16,
    marginBottom: 4,
  },
  childRank: {
    fontSize: 16,
  },
  activityCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  activityText: {
    fontSize: 16,
    marginBottom: 8,
  },
  digestCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  digestText: {
    fontSize: 16,
    marginBottom: 8,
  },
  readOnlyCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#6B7280',
  },
  readOnlyText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#6B7280',
    fontWeight: '600',
  },
  modalBody: {
    padding: 20,
  },
  questionPreview: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  previewText: {
    fontSize: 16,
    color: '#111827',
  },
  answerInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#059669',
  },
  answersSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  answersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  answerCard: {
    backgroundColor: '#F9FAFB',
    padding: 10,
    borderRadius: 6,
    marginBottom: 6,
  },
  myAnswerCard: {
    backgroundColor: '#E0F2FE',
    borderLeftWidth: 3,
    borderLeftColor: '#0284C7',
  },
  answerText: {
    fontSize: 14,
    color: '#111827',
    marginBottom: 4,
  },
  myAnswerText: {
    color: '#0F172A',
    fontWeight: '600',
  },
  answerMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  myAnswerMeta: {
    color: '#0284C7',
    fontWeight: '600',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  askedByText: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    alignItems: 'center',
    gap: 12,
  },
  fabSecondary: {
    backgroundColor: '#059669',
  },
  twoColumnContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  leftColumn: {
    flex: 1,
  },
  rightColumn: {
    flex: 1,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 16,
    textAlign: 'center',
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
  },
  smallQuestionCard: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2563EB',
    shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  smallQuestionText: {
    fontSize: 14,
    color: '#111827',
    marginBottom: 4,
    fontWeight: '500',
  },
  smallStatusText: {
    fontSize: 12,
    color: '#6B7280',
  },
  smallAnswersSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  smallAnswerCard: {
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 6,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  smallAnswerText: {
    fontSize: 12,
    color: '#111827',
    marginBottom: 2,
  },
  smallAnswerMeta: {
    fontSize: 10,
    color: '#6B7280',
  },
  chatContainer: {
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  chatNameLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
    marginLeft: 4,
  },
  myQuestionContainer: {
    alignItems: 'flex-end',
  },
  othersQuestionContainer: {
    alignItems: 'flex-start',
  },
  chatBubble: {
    width: '80%',
    padding: 12,
    borderRadius: 16,
  },
  myQuestionBubble: {
    backgroundColor: '#2563EB',
    borderBottomRightRadius: 4,
  },
  othersQuestionBubble: {
    backgroundColor: '#E8F5E8',
    borderBottomLeftRadius: 4,
  },
  chatQuestionText: {
    fontSize: 15,
    marginBottom: 4,
  },
  myQuestionText: {
    color: 'white',
  },
  othersQuestionText: {
    color: '#111827',
  },
  chatAskedBy: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },
  chatMeta: {
    fontSize: 11,
    marginTop: 4,
  },
  myQuestionMeta: {
    color: '#E5E7EB',
  },
  othersQuestionMeta: {
    color: '#6B7280',
  },
  chatAnswersSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  chatAnswerCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  chatAnswerText: {
    fontSize: 13,
    color: '#111827',
    marginBottom: 2,
  },
  myChatAnswerText: {
    color: 'white',
  },
  chatAnswerMeta: {
    fontSize: 10,
    color: '#6B7280',
  },
  myChatAnswerMeta: {
    color: 'white',
  },
  chatMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  chatAnswerBtn: {
    borderColor: '#6B7280',
    borderWidth: 1,
  },
  myChatAnswerBtn: {
    borderColor: 'white',
  },
  chatAnswerBtnText: {
    color: '#6B7280',
    fontSize: 10,
  },
  myChatAnswerBtnText: {
    color: 'white',
  },
  chatAnswerBtnContained: {
    backgroundColor: '#059669',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  inputField: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  imageButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageButtonText: {
    fontSize: 20,
  },
  questionImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  imagePreview: {
    position: 'relative',
    padding: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  previewImage: {
    width: 100,
    height: 75,
    borderRadius: 8,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  imageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  imageModalCloseText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
  },
  fullscreenImage: {
    width: '90%',
    height: '70%',
    resizeMode: 'contain',
  },
  answerMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingButtons: {
    flexDirection: 'row',
    gap: 4,
  },
  ratingBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  ratingText: {
    fontSize: 10,
    color: '#374151',
    fontWeight: '600',
  },
  ratedText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  subjectSection: {
    marginBottom: 16,
  },
  subjectButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  subjectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  activeSubject: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  subjectText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  activeSubjectText: {
    color: 'white',
    fontWeight: '600',
  },
  subjectTag: {
    fontSize: 11,
    marginBottom: 4,
    fontWeight: '600',
  },
  mySubjectTag: {
    color: '#E5E7EB',
  },
  othersSubjectTag: {
    color: '#6B7280',
  },
  bottomSubjectBar: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  subjectScroll: {
    flexDirection: 'row',
  },
  bottomSubjectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginRight: 8,
  },
  bottomActiveSubject: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  bottomSubjectText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  bottomActiveSubjectText: {
    color: 'white',
    fontWeight: '600',
  },
  answerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  deleteAnswerBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  deleteAnswerText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  tutorBadgeText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  fabPressable: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
};