import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Pressable, 
  Modal, 
  Alert,
  StyleSheet,
  Dimensions 
} from 'react-native';
import { 
  TextInput, 
  Button, 
  Card, 
  Title, 
  Chip,
  IconButton,
  FAB,
  Portal,
  Dialog,
  Paragraph
} from 'react-native-paper';
import { 
  doc, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../services/firebaseAuth';

const { width } = Dimensions.get('window');

export default function StudyPlannerScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [studySessions, setStudySessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddSession, setShowAddSession] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [pausedTime, setPausedTime] = useState(0);
  const [pauseStartTime, setPauseStartTime] = useState(null);

  // Task form states
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskSubject, setTaskSubject] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDueDate, setTaskDueDate] = useState(new Date());
  const [taskEstimatedTime, setTaskEstimatedTime] = useState('');

  // Session form states
  const [sessionSubject, setSessionSubject] = useState('');
  const [sessionDescription, setSessionDescription] = useState('');
  const [sessionDuration, setSessionDuration] = useState('60');

  const subjects = ['Math', 'Science', 'English', 'History', 'Geography', 'Physics', 'Chemistry', 'Biology', 'Other'];

  useEffect(() => {
    fetchTasks();
    fetchStudySessions();
  }, [selectedDate]);

  // Update duration display every second when session is active
  useEffect(() => {
    let interval;
    if (activeSession && !isPaused) {
      interval = setInterval(() => {
        // Force re-render to update duration display
        setActiveSession(prev => prev ? { ...prev } : null);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeSession, isPaused]);

  const fetchTasks = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // First get all tasks for the user, then filter by date on the client side
      const q = query(
        collection(db, 'studyTasks'),
        where('userId', '==', user.uid)
      );

      const querySnapshot = await getDocs(q);
      const allTasks = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dueDate: doc.data().dueDate?.toDate?.() || new Date()
      }));

      // Filter tasks for the selected date on the client side
      const startOfDay = new Date(selectedDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(selectedDate);
      endOfDay.setHours(23, 59, 59, 999);

      const tasksForDate = allTasks.filter(task => {
        const taskDate = task.dueDate;
        return taskDate >= startOfDay && taskDate <= endOfDay;
      });

      // Sort by due date, then by creation date
      tasksForDate.sort((a, b) => {
        if (a.dueDate.getTime() === b.dueDate.getTime()) {
          return (b.createdAt?.toDate?.() || new Date(0)) - (a.createdAt?.toDate?.() || new Date(0));
        }
        return a.dueDate - b.dueDate;
      });

      setTasks(tasksForDate);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudySessions = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Get all study sessions for the user, then filter by date on the client side
      const q = query(
        collection(db, 'studySessions'),
        where('userId', '==', user.uid)
      );

      const querySnapshot = await getDocs(q);
      const allSessions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate?.() || new Date()
      }));

      // Filter sessions for the selected date on the client side
      const startOfDay = new Date(selectedDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(selectedDate);
      endOfDay.setHours(23, 59, 59, 999);

      const sessionsForDate = allSessions.filter(session => {
        const sessionDate = session.date;
        return sessionDate >= startOfDay && sessionDate <= endOfDay;
      });

      // Sort by date (most recent first), then by creation date
      sessionsForDate.sort((a, b) => {
        if (a.date.getTime() === b.date.getTime()) {
          return (b.createdAt?.toDate?.() || new Date(0)) - (a.createdAt?.toDate?.() || new Date(0));
        }
        return b.date - a.date;
      });

      setStudySessions(sessionsForDate);
    } catch (error) {
      console.error('Error fetching study sessions:', error);
    }
  };

  const addTask = async () => {
    if (!taskTitle.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) return;

      // Use the selected date instead of current date
      const taskDueDate = new Date(selectedDate);
      taskDueDate.setHours(23, 59, 59, 999); // Set to end of selected day

      const taskData = {
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        subject: taskSubject || 'General',
        priority: taskPriority,
        dueDate: taskDueDate,
        estimatedTime: taskEstimatedTime || '30',
        completed: false,
        userId: user.uid,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'studyTasks'), taskData);
      
      setTaskTitle('');
      setTaskDescription('');
      setTaskSubject('');
      setTaskPriority('medium');
      setTaskEstimatedTime('');
      setShowAddTask(false);
      
      fetchTasks();
      Alert.alert('Success', `Task added for ${formatDate(selectedDate)}!`);
    } catch (error) {
      console.error('Error adding task:', error);
      Alert.alert('Error', 'Failed to add task');
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      await updateDoc(doc(db, 'studyTasks', taskId), updates);
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await deleteDoc(doc(db, 'studyTasks', taskId));
      fetchTasks();
      Alert.alert('Success', 'Task deleted successfully!');
    } catch (error) {
      console.error('Error deleting task:', error);
      Alert.alert('Error', 'Failed to delete task');
    }
  };

  const startStudySession = () => {
    if (!sessionSubject.trim()) {
      Alert.alert('Error', 'Please select a subject');
      return;
    }

    const sessionData = {
      subject: sessionSubject,
      description: sessionDescription.trim(),
      duration: parseInt(sessionDuration),
      startTime: new Date(),
      userId: auth.currentUser.uid,
      date: selectedDate, // Use the selected date
      completed: false,
      createdAt: serverTimestamp()
    };

    setActiveSession(sessionData);
    setSessionStartTime(new Date());
    setIsPaused(false);
    setPausedTime(0);
    setPauseStartTime(null);
    setShowAddSession(false);
    setSessionSubject('');
    setSessionDescription('');
    setSessionDuration('60');
  };

  const pauseStudySession = () => {
    if (!activeSession || isPaused) return;
    
    setIsPaused(true);
    setPauseStartTime(new Date());
  };

  const resumeStudySession = () => {
    if (!activeSession || !isPaused) return;
    
    const currentPauseTime = pauseStartTime ? Math.round((new Date() - pauseStartTime) / 60000) : 0;
    setPausedTime(prev => prev + currentPauseTime);
    setIsPaused(false);
    setPauseStartTime(null);
  };

  const endStudySession = async () => {
    if (!activeSession) return;

    try {
      const endTime = new Date();
      let totalPausedTime = pausedTime;
      
      // Add current pause time if session is currently paused
      if (isPaused && pauseStartTime) {
        totalPausedTime += Math.round((endTime - pauseStartTime) / 60000);
      }
      
      const actualDuration = Math.round((endTime - sessionStartTime) / 60000) - totalPausedTime; // in minutes

      const sessionData = {
        ...activeSession,
        endTime: endTime,
        actualDuration: Math.max(0, actualDuration), // Ensure non-negative duration
        pausedTime: totalPausedTime,
        completed: true
      };

      await addDoc(collection(db, 'studySessions'), sessionData);
      
      setActiveSession(null);
      setSessionStartTime(null);
      setIsPaused(false);
      setPausedTime(0);
      setPauseStartTime(null);
      fetchStudySessions();
      Alert.alert('Great job!', `Study session completed! Duration: ${Math.max(0, actualDuration)} minutes`);
    } catch (error) {
      console.error('Error ending study session:', error);
      Alert.alert('Error', 'Failed to save study session');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getTotalStudyTime = () => {
    return studySessions.reduce((total, session) => {
      return total + (session.actualDuration || 0);
    }, 0);
  };

  const getCurrentSessionDuration = () => {
    if (!activeSession || !sessionStartTime) return 0;
    
    const now = new Date();
    let totalPausedTime = pausedTime;
    
    // Add current pause time if session is currently paused
    if (isPaused && pauseStartTime) {
      totalPausedTime += Math.round((now - pauseStartTime) / 60000);
    }
    
    const totalElapsed = Math.round((now - sessionStartTime) / 60000);
    return Math.max(0, totalElapsed - totalPausedTime);
  };

  const getCompletedTasks = () => {
    return tasks.filter(task => task.completed).length;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading your study planner...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Title style={styles.headerTitle}>📚 Study Planner</Title>
        <View style={styles.dateSelector}>
          <IconButton
            icon="chevron-left"
            size={20}
            onPress={() => setSelectedDate(new Date(selectedDate.getTime() - 24 * 60 * 60 * 1000))}
          />
          <Pressable 
            style={styles.dateContainer}
            onPress={() => setSelectedDate(new Date())}
          >
            <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
            {selectedDate.toDateString() !== new Date().toDateString() && (
              <Text style={styles.todayHint}>Tap for Today</Text>
            )}
          </Pressable>
          <IconButton
            icon="chevron-right"
            size={20}
            onPress={() => setSelectedDate(new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000))}
          />
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>{tasks.length}</Text>
              <Text style={styles.statLabel}>Tasks</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>{getCompletedTasks()}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>{getTotalStudyTime()}</Text>
              <Text style={styles.statLabel}>Min Studied</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Active Study Session */}
        {activeSession && (
          <Card style={[styles.activeSessionCard, isPaused && styles.pausedSessionCard]}>
            <Card.Content>
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionTitle}>
                  {isPaused ? '⏸️ Paused Study Session' : '🎯 Active Study Session'}
                </Text>
                <Text style={styles.sessionSubject}>{activeSession.subject}</Text>
              </View>
              <Text style={styles.sessionDescription}>{activeSession.description}</Text>
              <View style={styles.sessionStatus}>
                <Text style={[styles.statusText, isPaused ? styles.pausedStatus : styles.activeStatus]}>
                  {isPaused ? 'PAUSED' : 'ACTIVE'}
                </Text>
              </View>
              <View style={styles.sessionActions}>
                <View style={styles.actionButtons}>
                  {!isPaused ? (
                    <Button
                      mode="outlined"
                      onPress={pauseStudySession}
                      style={styles.pauseButton}
                      theme={{ colors: { primary: '#f59e0b' } }}
                      icon="pause"
                      compact
                    >
                      Pause
                    </Button>
                  ) : (
                    <Button
                      mode="contained"
                      onPress={resumeStudySession}
                      style={styles.resumeButton}
                      theme={{ colors: { primary: '#10b981' } }}
                      icon="play"
                      compact
                    >
                      Resume
                    </Button>
                  )}
                  <Button
                    mode="contained"
                    onPress={endStudySession}
                    style={styles.endSessionButton}
                    theme={{ colors: { primary: '#ef4444' } }}
                    icon="stop"
                    compact
                  >
                    End
                  </Button>
                </View>
              </View>
              
              {/* Duration Info - Separate section for better layout */}
              <View style={styles.durationSection}>
                <View style={styles.durationRow}>
                  <Text style={styles.durationLabel}>Duration:</Text>
                  <Text style={styles.durationValue}>{getCurrentSessionDuration()} min</Text>
                </View>
                <View style={styles.durationRow}>
                  <Text style={styles.estimatedLabel}>Estimated:</Text>
                  <Text style={styles.estimatedValue}>{activeSession.duration} min</Text>
                </View>
                {pausedTime > 0 && (
                  <View style={styles.durationRow}>
                    <Text style={styles.pausedLabel}>Paused:</Text>
                    <Text style={styles.pausedValue}>{pausedTime} min</Text>
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Tasks Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 Tasks for {formatDate(selectedDate)}</Text>
            <Button
              mode="outlined"
              onPress={() => setShowAddTask(true)}
              style={styles.addButton}
              theme={{ colors: { primary: '#1976d2' } }}
            >
              Add Task
            </Button>
          </View>

           {tasks.length === 0 ? (
             <Card style={styles.emptyCard}>
               <Card.Content style={styles.emptyContent}>
                 <Text style={styles.emptyText}>No tasks for {formatDate(selectedDate)}</Text>
                 <Text style={styles.emptySubtext}>Add a task to get started!</Text>
               </Card.Content>
             </Card>
           ) : (
             <ScrollView 
               style={styles.tasksScrollView} 
               showsVerticalScrollIndicator={false}
               nestedScrollEnabled={true}
             >
               {tasks.map((task) => (
                 <Card key={task.id} style={styles.taskCard}>
                   <Card.Content>
                     <View style={styles.taskHeader}>
                       <View style={styles.taskInfo}>
                         <Text style={styles.taskTitle}>{task.title}</Text>
                         <Text style={styles.taskSubject}>{task.subject}</Text>
                       </View>
                       <View style={styles.taskActions}>
                         <Chip
                           style={[styles.priorityChip, { backgroundColor: getPriorityColor(task.priority) }]}
                           textStyle={styles.priorityText}
                         >
                           {task.priority}
                         </Chip>
                         <IconButton
                           icon={task.completed ? "check-circle" : "circle-outline"}
                           size={20}
                           onPress={() => updateTask(task.id, { completed: !task.completed })}
                           iconColor={task.completed ? '#10b981' : '#6b7280'}
                         />
                         <IconButton
                           icon="delete"
                           size={20}
                           onPress={() => deleteTask(task.id)}
                           iconColor="#ef4444"
                         />
                       </View>
                     </View>
                     {task.description && (
                       <Text style={styles.taskDescription}>{task.description}</Text>
                     )}
                     <View style={styles.taskMeta}>
                       <Text style={styles.taskMetaText}>
                         Due: {formatTime(task.dueDate)} • Est: {task.estimatedTime || 0} min
                       </Text>
                     </View>
                   </Card.Content>
                 </Card>
               ))}
             </ScrollView>
           )}
        </View>

        {/* Study Sessions Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⏱️ Study Sessions</Text>
            <Button
              mode="outlined"
              onPress={() => setShowAddSession(true)}
              style={styles.addButton}
              theme={{ colors: { primary: '#1976d2' } }}
            >
              Start Session
            </Button>
          </View>

           {studySessions.length === 0 ? (
             <Card style={styles.emptyCard}>
               <Card.Content style={styles.emptyContent}>
                 <Text style={styles.emptyText}>No study sessions for {formatDate(selectedDate)}</Text>
                 <Text style={styles.emptySubtext}>Start a session to track your study time!</Text>
               </Card.Content>
             </Card>
           ) : (
             <ScrollView 
               style={styles.sessionsScrollView} 
               showsVerticalScrollIndicator={false}
               nestedScrollEnabled={true}
             >
               {studySessions.map((session) => (
                 <Card key={session.id} style={styles.sessionCard}>
                   <Card.Content>
                     <View style={styles.sessionInfo}>
                       <Text style={styles.sessionSubject}>{session.subject}</Text>
                       <View style={styles.durationContainer}>
                       <Text style={styles.sessionDuration}>
                         {session.actualDuration || session.duration || 0} min
                       </Text>
                         {session.actualDuration && session.duration && (
                           <Text style={styles.durationLabel}>
                             (Est: {session.duration} min)
                           </Text>
                         )}
                       </View>
                     </View>
                     {session.description && (
                       <Text style={styles.sessionDescription}>{session.description}</Text>
                     )}
                     <View style={styles.sessionMeta}>
                       <Text style={styles.sessionTime}>
                         {formatTime(session.date)} • {session.completed ? 'Completed' : 'In Progress'}
                       </Text>
                       {session.actualDuration && session.duration && (
                         <View style={styles.timeComparison}>
                         <Text style={[
                           styles.timeDiff,
                           session.actualDuration > session.duration ? styles.timeOver : styles.timeUnder
                         ]}>
                           {session.actualDuration > session.duration ? '+' : ''}
                           {Math.abs(session.actualDuration - session.duration)} min
                         </Text>
                         </View>
                       )}
                     </View>
                   </Card.Content>
                 </Card>
               ))}
             </ScrollView>
           )}
        </View>
      </ScrollView>

      {/* Add Task Modal */}
      <Portal>
        <Dialog visible={showAddTask} onDismiss={() => setShowAddTask(false)}>
          <Dialog.Title>Add Task for {formatDate(selectedDate)}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Task Title *"
              value={taskTitle}
              onChangeText={setTaskTitle}
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
            <TextInput
              label="Description"
              value={taskDescription}
              onChangeText={setTaskDescription}
              multiline
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
            <TextInput
              label="Subject"
              value={taskSubject}
              onChangeText={setTaskSubject}
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
            <View style={styles.priorityContainer}>
              <Text style={styles.priorityLabel}>Priority:</Text>
              <View style={styles.priorityButtons}>
                {['low', 'medium', 'high'].map((priority) => (
                  <Chip
                    key={priority}
                    selected={taskPriority === priority}
                    onPress={() => setTaskPriority(priority)}
                    style={[
                      styles.priorityChip,
                      { backgroundColor: taskPriority === priority ? getPriorityColor(priority) : '#f3f4f6' }
                    ]}
                    textStyle={styles.priorityText}
                  >
                    {priority}
                  </Chip>
                ))}
              </View>
            </View>
            <TextInput
              label="Estimated Time (minutes)"
              value={taskEstimatedTime}
              onChangeText={setTaskEstimatedTime}
              keyboardType="numeric"
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddTask(false)}>Cancel</Button>
            <Button onPress={addTask} mode="contained" theme={{ colors: { primary: '#1976d2' } }}>
              Add Task
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Add Study Session Modal */}
      <Portal>
        <Dialog visible={showAddSession} onDismiss={() => setShowAddSession(false)}>
          <Dialog.Title>Start Study Session for {formatDate(selectedDate)}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Subject *"
              value={sessionSubject}
              onChangeText={setSessionSubject}
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
            <TextInput
              label="What are you studying?"
              value={sessionDescription}
              onChangeText={setSessionDescription}
              multiline
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
            <TextInput
              label="Planned Duration (minutes)"
              value={sessionDuration}
              onChangeText={setSessionDuration}
              keyboardType="numeric"
              style={styles.input}
              theme={{ colors: { primary: '#1976d2' } }}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddSession(false)}>Cancel</Button>
            <Button onPress={startStudySession} mode="contained" theme={{ colors: { primary: '#1976d2' } }}>
              Start Session
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e3f2fd',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
  },
  header: {
    backgroundColor: '#1976d2',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  dateText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  todayHint: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    elevation: 4,
    shadowColor: '#1976d2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  activeSessionCard: {
    backgroundColor: '#f0f9ff',
    borderLeftWidth: 4,
    borderLeftColor: '#1976d2',
    marginVertical: 10,
  },
  pausedSessionCard: {
    backgroundColor: '#fef3c7',
    borderLeftColor: '#f59e0b',
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  sessionSubject: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1565c0',
  },
  sessionDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
  },
  sessionActions: {
    marginBottom: 15,
  },
  sessionStatus: {
    marginBottom: 12,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    textAlign: 'center',
  },
  activeStatus: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  pausedStatus: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  pauseButton: {
    borderRadius: 20,
    minWidth: 80,
  },
  resumeButton: {
    borderRadius: 20,
    minWidth: 80,
  },
  endSessionButton: {
    borderRadius: 20,
    minWidth: 80,
  },
  durationSection: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  durationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  durationLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    flex: 1,
  },
  durationValue: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: 'bold',
    textAlign: 'right',
  },
  estimatedLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    flex: 1,
  },
  estimatedValue: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
  },
  pausedLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    flex: 1,
  },
  pausedValue: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: '600',
    textAlign: 'right',
  },
  section: {
    marginVertical: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1565c0',
  },
  addButton: {
    borderRadius: 20,
  },
  emptyCard: {
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#1976d2',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  taskCard: {
    backgroundColor: 'white',
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#1976d2',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskInfo: {
    flex: 1,
    marginRight: 10,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  taskSubject: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityChip: {
    marginRight: 5,
  },
  priorityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  taskDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    lineHeight: 20,
  },
  taskMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taskMetaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  sessionCard: {
    backgroundColor: 'white',
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#1976d2',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sessionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  durationContainer: {
    alignItems: 'flex-end',
  },
  durationLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
  },
  sessionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sessionTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  timeComparison: {
    alignItems: 'flex-end',
  },
  timeDiff: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timeOver: {
    color: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  timeUnder: {
    color: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  input: {
    marginBottom: 15,
    backgroundColor: '#f8f9ff',
  },
  priorityContainer: {
    marginBottom: 15,
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
   priorityButtons: {
     flexDirection: 'row',
     gap: 8,
   },
   tasksScrollView: {
     maxHeight: 300, // Limit to show approximately 3 tasks
   },
   sessionsScrollView: {
     maxHeight: 300, // Limit to show approximately 3 sessions
   },
 });
