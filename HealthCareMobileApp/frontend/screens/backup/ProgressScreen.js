import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, Image, Modal, Pressable } from 'react-native';
import { auth, db } from '../services/firebaseAuth';
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { calculateUserStats } from '../utils/userStatsCalculator';

export default function ProgressScreen({ navigation }) {
  const [userStats, setUserStats] = useState({
    points: 0,
    rank: 0,
    questionsAsked: 0,
    answersGiven: 0,
    upvotesReceived: 0,
    badges: [],
    level: 1,
    nextLevelPoints: 200,
    currentLevelProgress: 0
  });
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userGrade, setUserGrade] = useState(null);
  const [userRole, setUserRole] = useState('student');
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const POINTS_PER_LEVEL = 200; // <- updated to 200 points per level

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Get user profile
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();
      const grade = userData?.grade;
      const currentRole = userData?.role || 'student';
      setUserGrade(grade);
      setUserRole(currentRole);

      // Use shared stats calculator for activity stats only
      const { questionsAsked, answersGiven, upvotesReceived } = await calculateUserStats(user.uid);
      
      // Use actual points from database instead of calculated points
      const points = userData?.points || 0;

      // Calculate level and progress based on 200 points per level
      const level = points > 0 ? Math.floor(points / POINTS_PER_LEVEL) + 1 : 1;
      const currentLevelProgress = points > 0 ? points % POINTS_PER_LEVEL : 0;
      const nextLevelPoints = (level) * POINTS_PER_LEVEL; // points needed for current level

      // Check for peer tutor promotion
      if (points >= 200 && currentRole === 'student') {
        await promoteToPeerTutor(user.uid, userData.name);
        setUserRole('tutor');
      }

      // Generate badges
      const badges = [];
      if (questionsAsked >= 1) badges.push('First Question');
      if (answersGiven >= 4) badges.push('Helpful Answer');
      if (answersGiven >= 10) badges.push('Top Contributor');
      if (questionsAsked >= 5) badges.push('Curious Mind');
      if (points >= 400) badges.push('Peer Club');
      if (points >= 200) badges.push('Peer Tutor');
      if (level >= 5) badges.push('Level Master');

      setUserStats({
        points,
        rank: 0,
        questionsAsked,
        answersGiven,
        upvotesReceived,
        badges,
        level,
        nextLevelPoints,
        currentLevelProgress
      });

      // Fetch leaderboard for same grade
      await fetchLeaderboard(grade, points, userData.name || 'You');
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async (grade, userPoints, userName) => {
    try {
      const usersQuery = query(
        collection(db, 'users'),
        where('grade', '==', grade)
      );
      const usersSnapshot = await getDocs(usersQuery);

      const leaderboardData = [];

      for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        const userId = userDoc.id;
        const { points: calculatedPoints } = await calculateUserStats(userId);
        const points = userData.points || 0; // Use database points

        leaderboardData.push({
          userId,
          name: userData.displayName || userData.name || 'Anonymous',
          points,
          profileImage: userData.profileImage || null,
          isCurrentUser: userId === auth.currentUser?.uid
        });
      }

      leaderboardData.sort((a, b) => b.points - a.points);
      const rankedLeaderboard = leaderboardData.map((user, index) => ({
        ...user,
        rank: index + 1,
        badge: index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''
      }));

      const currentUserRank = rankedLeaderboard.find(user => user.isCurrentUser)?.rank || 0;
      setUserStats(prev => ({ ...prev, rank: currentUserRank }));

      setLeaderboard(rankedLeaderboard.slice(0, 10));
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const promoteToPeerTutor = async (userId, userName) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: 'tutor'
      });
      Alert.alert(
        'Congratulations! 🎉',
        `${userName || 'You'} have been promoted to Peer Tutor for reaching 200 points!`,
        [{ text: 'Awesome!', style: 'default' }]
      );
    } catch (error) {
      console.error('Error promoting to peer tutor:', error);
    }
  };

  const progressToNext = userStats.currentLevelProgress / POINTS_PER_LEVEL;

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Loading your progress...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Progress & Leaderboard</Text>
        <View style={styles.headerDecoration}></View>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.pointsSection}>
          <View style={styles.pointsCircle}>
            <Text style={styles.pointsNumber}>{userStats.points}</Text>
            <Text style={styles.pointsLabel}>Points</Text>
          </View>
          <Text style={styles.rankText}>Rank #{userStats.rank}</Text>
        </View>

        <View style={styles.progressSection}>
          <Text style={styles.levelText}>Level {userStats.level}</Text>
          <Text style={styles.progressLabel}>Progress to Level {userStats.level + 1}</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressToNext * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {userStats.currentLevelProgress}/{POINTS_PER_LEVEL} points
          </Text>
          {userStats.points >= 100 && userStats.points < 200 && (
            <View style={styles.centuryBadge}>
              <Text style={styles.centuryText}>💯 Century Club</Text>
            </View>
          )}
          {userStats.points >= 200 && userRole === 'tutor' && (
            <View style={styles.peerTutorBadge}>
              <Text style={styles.peerTutorText}>🎓 Peer Tutor</Text>
            </View>
          )}
        </View>
      </View>

      {/* Activity Stats */}
      <View style={styles.activityCard}>
        <Text style={styles.cardTitle}>My Activity</Text>
        <View style={styles.activityGrid}>
          <View style={styles.activityItem}>
            <View style={styles.activityIconContainer}>
              <Text style={styles.activityIcon}>❓</Text>
            </View>
            <Text style={styles.activityNumber}>{userStats.questionsAsked}</Text>
            <Text style={styles.activityLabel}>Questions Asked</Text>
          </View>
          <View style={styles.activityItem}>
            <View style={styles.activityIconContainer}>
              <Text style={styles.activityIcon}>💬</Text>
            </View>
            <Text style={styles.activityNumber}>{userStats.answersGiven}</Text>
            <Text style={styles.activityLabel}>Answers Given</Text>
          </View>
        </View>
      </View>

      {/* Badges */}
      <View style={styles.badgesCard}>
        <Text style={styles.cardTitle}>Achievements</Text>
        <View style={styles.badgesGrid}>
          {userStats.badges.map((badge, index) => (
            <View key={index} style={styles.badge}>
              <Text style={styles.badgeIcon}>🏅</Text>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ))}
          {userStats.badges.length === 0 && (
            <Text style={styles.emptyBadgeText}>Earn badges by being active!</Text>
          )}
        </View>
      </View>

      {/* Leaderboard */}
      <View style={[styles.leaderboardCard, { marginBottom: 40 }]}>
        <Text style={styles.cardTitle}>Class Leaderboard</Text>
        {leaderboard.map((user) => (
          <View key={user.userId} style={[styles.leaderboardItem, user.isCurrentUser && styles.currentUser]}>
            <View style={styles.leaderboardLeft}>
              <Text style={styles.leaderboardRank}>#{user.rank}{user.badge}</Text>
              {user.profileImage ? (
                <Pressable onPress={() => {
                  setSelectedImage({ uri: user.profileImage, name: user.name });
                  setShowImageModal(true);
                }}>
                  <Image source={{ uri: user.profileImage }} style={styles.profileImage} />
                </Pressable>
              ) : (
                <View style={styles.defaultAvatar}>
                  <Text style={styles.avatarText}>{(user.name || 'A').charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <Text style={[styles.leaderboardName, user.isCurrentUser && styles.currentUserName]}>
                {user.isCurrentUser ? 'You' : user.name}
              </Text>
            </View>
            <Text style={styles.leaderboardPoints}>{user.points} pts</Text>
          </View>
        ))}
        {leaderboard.length === 0 && <Text style={styles.emptyText}>No leaderboard data available</Text>}
      </View>

      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles.imageModalOverlay}>
          <Pressable 
            style={styles.imageModalClose}
            onPress={() => setShowImageModal(false)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>
          {selectedImage && (
            <View style={styles.imageModalContent}>
              <Image 
                source={{ uri: selectedImage.uri }} 
                style={styles.modalImage}
                resizeMode="contain"
              />
              <Text style={styles.imageUserName}>{selectedImage.name}</Text>
            </View>
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
    padding: 16,
  },
  header: {
    paddingTop: 40,
    margin:-16,
    backgroundColor: 'white',
    paddingVertical: 25,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'black',
    textAlign: 'center',
    zIndex: 1,
  },
  headerDecoration: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -30,
    right: -30,
  },
  statsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pointsSection: {
    alignItems: 'center',
  },
  pointsCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E9ECF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 3,
    borderColor: '#4C6EF5',
  },
  pointsNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#4C6EF5',
  },
  pointsLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  rankText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    marginTop: 4,
  },
  progressSection: {
    flex: 1,
    marginLeft: 16,
  },
  levelText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4C6EF5',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4C6EF5',
    borderRadius: 5,
  },
  progressText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  centuryBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 12,
  },
  centuryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  peerTutorBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 12,
  },
  peerTutorText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  activityCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  activityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  activityItem: {
    alignItems: 'center',
    flex: 1,
  },
  activityIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityIcon: {
    fontSize: 20,
  },
  activityNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4C6EF5',
    marginTop: 4,
  },
  activityLabel: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
  badgesCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  badgeIcon: {
    fontSize: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  emptyBadgeText: {
    fontSize: 14,
    color: '#94A3B8',
    fontStyle: 'italic',
    textAlign: 'center',
    width: '100%',
    paddingVertical: 10,
  },
  leaderboardCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  leaderboardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  currentUser: {
    backgroundColor: '#EFF6FF',
    marginHorizontal: -20,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  leaderboardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  leaderboardRank: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    width: 36,
  },
  leaderboardName: {
    fontSize: 16,
    color: '#1E293B',
    flex: 1,
  },
  currentUserName: {
    fontWeight: '600',
    color: '#4C6EF5',
  },
  leaderboardPoints: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4C6EF5',
  },
  emptyText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  profileImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  defaultAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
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
    zIndex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  imageModalContent: {
    alignItems: 'center',
  },
  modalImage: {
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  imageUserName: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
};