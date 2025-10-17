import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Alert, Image } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth, db } from '../services/firebaseAuth';
import { doc, getDoc, collection, query, where, getDocs, orderBy, limit, updateDoc } from 'firebase/firestore';

export default function HomeScreen({ navigation }) {
  const [userGrade, setUserGrade] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [classrooms, setClassrooms] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const [unansweredQuestions, setUnansweredQuestions] = useState([]);
  const [recentAnswers, setRecentAnswers] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [encouragements, setEncouragements] = useState([]);

  useEffect(() => {
    fetchUserGrade();
    fetchClassroomData();
    fetchUserProfile();
    fetchUnreadNotifications();
    fetchEncouragements();
    
    // Refresh notifications every 10 seconds
    const interval = setInterval(fetchUnreadNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (userRole && (userGrade || userRole === 'teacher')) {
      fetchGradeQuestions();
    }
  }, [userGrade, userRole]);

  async function fetchUserProfile() {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setProfileImage(userData.profileImage);
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  }

  async function fetchClassroomData() {
    try {
      const grades = ['6', '7', '8', '9', '10', '11'];
      const classroomData = [];
      
      for (const grade of grades) {
        // Get student count
        const studentsQuery = query(collection(db, 'users'), where('role', '==', 'student'), where('grade', '==', grade));
        const studentsSnapshot = await getDocs(studentsQuery);
        
        // Get unanswered questions count
        const questionsQuery = query(
          collection(db, 'questions'),
          where('grade', '==', grade),
          where('status', '==', 'unanswered')
        );
        const questionsSnapshot = await getDocs(questionsQuery);
        
        classroomData.push({
          id: parseInt(grade),
          title: `Grade ${grade}`,
          students: studentsSnapshot.size,
          unansweredQuestions: questionsSnapshot.size
        });
      }
      
      setClassrooms(classroomData);
    } catch (error) {
      console.error('Error fetching classroom data:', error);
    }
  }

  function calculateCurrentGrade(initialGrade, registrationYear) {
    const currentYear = new Date().getFullYear();
    const yearsPassed = currentYear - registrationYear;
    const currentGrade = parseInt(initialGrade) + yearsPassed;
    return Math.min(currentGrade, 12).toString(); // Cap at grade 12
  }

  async function fetchUserGrade() {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserRole(userData.role);
          setUserPoints(userData.points || 0);
          if (userData.registrationYear) {
            const currentGrade = calculateCurrentGrade(userData.grade, userData.registrationYear);
            setUserGrade(currentGrade);
          } else {
            setUserGrade(userData.grade);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user grade:', error);
    } finally {
      setLoading(false);
    }
  }

  // Filter classrooms based on user role and peer tutor status
  const getUserClassrooms = () => {
    if (userRole === 'teacher') {
      return classrooms.map(classroom => ({ ...classroom, grade: classroom.title.replace('Grade ', '') }));
    }
    
    if ((userRole === 'student' && userPoints >= 200) || userRole === 'tutor') {
      // Peer tutors and tutors can access their grade and below
      return userGrade ? classrooms.filter(classroom => {
        const classroomGrade = parseInt(classroom.title.replace('Grade ', ''));
        return classroomGrade <= parseInt(userGrade);
      }) : [];
    }
    
    // Regular students see only their grade
    return userGrade ? classrooms.filter(classroom => classroom.title === `Grade ${userGrade}`) : [];
  };
  
  const userClassrooms = getUserClassrooms();

  const fetchGradeQuestions = async () => {
    try {
      let gradeQuery;
      if (userRole === 'teacher') {
        // Teachers see questions from all grades
        gradeQuery = query(
          collection(db, 'questions'),
          orderBy('createdAt', 'desc')
        );
      } else {
        // Students see questions from their grade only
        gradeQuery = query(
          collection(db, 'questions'),
          where('grade', '==', userGrade)
        ); 
      }
      
      const snapshot = await getDocs(gradeQuery);
      const allQuestions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().createdAt?.toDate?.()?.toLocaleDateString() || 'Recent'
      }));

      // Filter unanswered questions
      const unanswered = allQuestions
        .filter(q => q.status === 'unanswered')
        .slice(0, 2);
      setUnansweredQuestions(unanswered);

      // Get answered questions with their answers (limit to 2)
      const answeredQuestions = allQuestions
        .filter(q => q.status === 'answered' && q.answers && q.answers.length > 0)
        .slice(0, 2);
      
      setRecentAnswers(answeredQuestions);
    } catch (error) {
      console.error('Error fetching grade questions:', error);
    }
  };

  const fetchUnreadNotifications = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', user.uid),
        where('read', '==', false)
      );
      
      const querySnapshot = await getDocs(q);
      setUnreadNotifications(querySnapshot.size);
    } catch (error) {
      console.error('Error fetching unread notifications:', error);
    }
  };

  const fetchEncouragements = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', user.uid),
        where('type', '==', 'kudos'),
        where('read', '==', false)
      );
      
      const querySnapshot = await getDocs(q);
      const kudos = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEncouragements(kudos);
    } catch (error) {
      console.error('Error fetching encouragements:', error);
    }
  };

  const deleteEncouragement = async (encouragementId) => {
    try {
      await updateDoc(doc(db, 'notifications', encouragementId), {
        read: true
      });
      setEncouragements(prev => prev.filter(e => e.id !== encouragementId));
    } catch (error) {
      console.error('Error deleting encouragement:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <Text style={styles.title}>My Dashboard</Text>
        <View style={styles.topIcons}>
          <Pressable 
            style={styles.iconButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Text style={styles.icon}>🔔</Text>
            {unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>{unreadNotifications}</Text>
              </View>
            )}
          </Pressable>
          <Pressable 
            style={styles.logoutButton}
            onPress={async () => {
              try {
                await signOut(auth);
                Alert.alert('Success', 'Logged out successfully');
              } catch (e) {
                Alert.alert('Error', e?.message ?? 'Logout failed');
              }
            }}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
          <Pressable style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
            {profileImage ? (
              <Image 
                source={{ uri: profileImage }} 
                style={styles.avatarImage}
                onError={() => setProfileImage(null)}
              />
            ) : (
              <Text style={styles.avatarText}>U</Text>
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Encouragement Section */}
        {encouragements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💝 Encouragement from Parent</Text>
            {encouragements.map((encouragement) => (
              <View key={encouragement.id} style={styles.encouragementCard}>
                <View style={styles.encouragementContent}>
                  <Text style={styles.encouragementTitle}>{encouragement.title}</Text>
                  <Text style={styles.encouragementMessage}>{encouragement.message}</Text>
                </View>
                <Pressable 
                  style={styles.deleteButton}
                  onPress={() => deleteEncouragement(encouragement.id)}
                >
                  <Text style={styles.deleteButtonText}>×</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* My Classroom Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Classroom</Text>
          <View style={styles.classroomGrid}>
            {userClassrooms.map((classroom) => (
              <Pressable 
                key={classroom.id} 
                style={styles.classroomCard}
                onPress={() => navigation.navigate('ClassroomDetail', { 
                  classroom: { 
                    ...classroom, 
                    grade: classroom.grade || classroom.title.replace('Grade ', '') 
                  } 
                })}
              >
                <View style={styles.classroomImage}>
                  <Text style={styles.classroomIcon}>🏫📚🎓👨🏻‍🎓🎒✎</Text>
                </View>
                <Text style={styles.classroomTitle}>{classroom.title}</Text>
                <Text style={styles.classroomMeta}>👥 Students: {classroom.students}</Text>
                <Text style={styles.classroomMeta}>❓ Unanswered: {classroom.unansweredQuestions}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Unanswered Questions Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Unanswered Questions {userRole === 'teacher' ? '(All Grades)' : `(Grade ${userGrade})`}</Text>
          </View>
          
          {unansweredQuestions.length > 0 ? unansweredQuestions.map((question) => (
            <View key={question.id} style={styles.questionRowSimple}>
              <Text style={styles.questionText} numberOfLines={1}>{question.question}</Text>
              <Text style={styles.questionMeta}>Grade {question.grade} • {question.date}</Text>
            </View>
          )) : (
            <Text style={styles.emptyText}>No unanswered questions {userRole === 'teacher' ? 'available' : `for Grade ${userGrade}`}</Text>
          )}
          <Pressable  
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('Q&A')}
            >
              <Text style={styles.viewAllText}>View All</Text>
          </Pressable>
        </View>

        {/* Recent Answers Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Answers {userRole === 'teacher' ? '(All Grades)' : `(Grade ${userGrade})`}</Text>
          </View>
          {recentAnswers.length > 0 ? recentAnswers.map((question) => (
            <View key={question.id} style={styles.questionCard}>
              <Pressable 
                onPress={() => setExpandedQuestions(prev => ({
                  ...prev,
                  [question.id]: !prev[question.id]
                }))}
              >
                <Text style={styles.questionText}>{question.question}</Text>
                <Text style={styles.clickHint}>Tap to {expandedQuestions[question.id] ? 'hide' : 'view'} answers</Text>
              </Pressable>
              {expandedQuestions[question.id] && (
                <View style={styles.answersSection}>
                  <Text style={styles.answersTitle}>Answers:</Text>
                  {(question.answers || []).map((answer, index) => (
                    <View key={index} style={styles.answerCard}>
                      <Text style={styles.answerText}>{answer.answer}</Text>
                      <Text style={styles.answerMeta}>By {answer.answeredByName || 'Anonymous'} • {answer.createdAt?.toDate?.()?.toLocaleDateString() || 'Recent'}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )) : (
            <Text style={styles.emptyText}>No recent answers {userRole === 'teacher' ? 'available' : `for Grade ${userGrade}`}</Text>
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <Pressable 
        style={styles.fab}
        onPress={() => navigation.navigate('AskQuestion')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </View>
  );
}


const styles = {
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  topIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 8,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  icon: {
    fontSize: 20,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarText: {
    color: 'white',
    fontWeight: '600',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewAllText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  classroomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  classroomCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  classroomImage: {
    alignItems: 'center',
    marginBottom: 8,
  },
  classroomIcon: {
    fontSize: 32,
  },
  classroomTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  classroomMeta: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 2,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  questionRowSimple: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  questionInfo: {
    flex: 1,
    marginRight: 12,
  },
  questionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  questionMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  answerButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  answerButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  answerItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  answerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  answerAvatarText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  answerContent: {
    flex: 1,
  },
  answerText: {
    fontSize: 14,
    color: '#111827',
    marginBottom: 4,
  },
  answerMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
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
  fabIcon: {
    fontSize: 24,
    color: 'white',
    fontWeight: '300',
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  questionCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
  clickHint: {
    fontSize: 12,
    color: '#2563EB',
    fontStyle: 'italic',
    marginTop: 4,
  },
  pointsSection: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 20,
    alignItems: 'center',
  },
  pointsCard: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 1,
  },
  pointsNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  pointsLabel: {
    fontSize: 12,
    color: 'white',
    marginTop: 4,
  },
  levelCard: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 1,
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  levelLabel: {
    fontSize: 12,
    color: 'white',
    marginTop: 4,
  },
  tutorBadge: {
    backgroundColor: '#F59E0B',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tutorBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  encouragementCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  encouragementContent: {
    flex: 1,
  },
  encouragementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  encouragementMessage: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  deleteButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
};