import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert, Modal, Linking, Platform, Image } from 'react-native';
import { WebView } from 'react-native-webview';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { auth, db } from '../services/firebaseAuth';
import { collection, addDoc, query, where, getDocs, doc, getDoc, orderBy } from 'firebase/firestore';
import { Ionicons, MaterialIcons, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';

export default function ResourcesScreen({ navigation }) {
const [resources, setResources] = useState([]);
  const [userGrade, setUserGrade] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    subject: 'Mathematics',
    grade: '6'
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloadedFiles, setDownloadedFiles] = useState([]);
  const [showDownloadsModal, setShowDownloadsModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('All');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('All');


  const subjects = ['Mathematics', 'Science', 'English', 'History', 'Geography', 'Other'];
  const grades = ['6', '7', '8', '9', '10', '11'];

  useEffect(() => {
    fetchUserGrade();
  }, []);

  useEffect(() => {
    if (userRole || userGrade) {
      fetchResources();
      fetchDownloads();
    }
  }, [userGrade, userRole]);

  const fetchUserGrade = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserGrade(userData.grade);
          setUserRole(userData.role);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchDownloads = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      
      const q = query(
        collection(db, 'downloads'),
        where('userId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const downloads = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        downloadedAt: doc.data().downloadedAt?.toDate()
      }));
      
      // Get full resource data for each download
      const downloadedFilesData = [];
      for (const download of downloads) {
        try {
          const resourceDoc = await getDoc(doc(db, 'resources', download.resourceId));
          if (resourceDoc.exists()) {
            downloadedFilesData.push({
              ...resourceDoc.data(),
              id: resourceDoc.id,
              fileName: download.fileName,
              downloadedAt: download.downloadedAt
            });
          }
        } catch (error) {
          console.error('Error fetching resource for download:', error);
        }
      }
      
      // Sort downloads by newest first
      downloadedFilesData.sort((a, b) => (b.downloadedAt || new Date()) - (a.downloadedAt || new Date()));
      setDownloadedFiles(downloadedFilesData);
    } catch (error) {
      console.error('Error fetching downloads:', error);
    }
  };

  const fetchResources = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'resources'));
      const querySnapshot = await getDocs(q);
      let resourcesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      
      // Filter by role and grade
      if (userRole === 'teacher') {
        // Teachers see all grades
      } else if (userRole === 'tutor' && userGrade) {
        // Tutors see their grade and below
        const allowedGrades = [];
        for (let i = 6; i <= parseInt(userGrade); i++) {
          allowedGrades.push(i.toString());
        }
        resourcesData = resourcesData.filter(r => allowedGrades.includes(r.grade));
      } else if (userGrade) {
        // Students see only their grade
        resourcesData = resourcesData.filter(r => r.grade === userGrade);
      }
      
      resourcesData.sort((a, b) => (b.createdAt || new Date()) - (a.createdAt || new Date()));
      setResources(resourcesData);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setSelectedFile({
          name: file.name,
          type: file.mimeType?.includes('pdf') ? 'pdf' : 'image',
          uri: file.uri,
          size: file.size
        });
      }
    } catch (error) {
      console.error('Error picking file:', error);
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  const uploadResource = async () => {
    if (!uploadData.title.trim() || !selectedFile) {
      Alert.alert('Error', 'Please fill all fields and select a file type');
      return;
    }

    setUploading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        Alert.alert('Error', 'User data not found');
        return;
      }

      const userData = userDoc.data();
      const userName = userData.name || userData.fullName || userData.displayName || user.displayName || user.email?.split('@')[0] || 'Anonymous';

      // For students, use their grade; for teachers and tutors, use selected grade
      const resourceGrade = userRole === 'student' ? userGrade : uploadData.grade;

      const resourceData = {
        title: uploadData.title,
        description: uploadData.description,
        subject: uploadData.subject,
        grade: resourceGrade,
        fileType: selectedFile.type,
        fileName: selectedFile.name,
        fileUri: selectedFile.uri,
        uploadedBy: user.uid,
        uploadedByName: userName,
        createdAt: new Date()
      };
      
      console.log('Uploading resource with user name:', userName);
      console.log('User data:', userData);
      const docRef = await addDoc(collection(db, 'resources'), resourceData);
      console.log('Resource uploaded with ID:', docRef.id);

      Alert.alert('Success', 'Resource shared successfully!');
      setShowUploadModal(false);
      setUploadData({ title: '', description: '', subject: 'Mathematics', grade: '6' });
      setSelectedFile(null);
      fetchResources();
    } catch (error) {
      console.error('Error sharing resource:', error);
      Alert.alert('Error', 'Failed to share resource: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const filteredResources = resources.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         r.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubjectFilter === 'All' || r.subject === selectedSubjectFilter;
    const matchesGrade = selectedGradeFilter === 'All' || r.grade === selectedGradeFilter;
    return matchesSearch && matchesSubject && matchesGrade;
  });

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'pdf': return '📄';
      case 'video': return '🎥';
      case 'image': return '🖼️';
      default: return '📁';
    }
  };

  const viewResource = async (resource) => {
    if (resource.fileType === 'image' && resource.fileUri) {
      setSelectedImage(resource);
      setShowImageModal(true);
    } else if (resource.fileType === 'pdf' && resource.fileUri) {
      try {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(resource.fileUri);
        } else {
          Alert.alert('PDF Viewer', `Title: ${resource.title}\nFile: ${resource.fileName}\nDescription: ${resource.description}`);
        }
      } catch (error) {
        Alert.alert('Error', 'Cannot open PDF file');
      }
    } else {
      Alert.alert(
        resource.title,
        `Description: ${resource.description}\nSubject: ${resource.subject}\nGrade: ${resource.grade}\nFile Type: ${resource.fileType}\nUploaded by: ${resource.uploadedByName}`,
        [{ text: 'OK' }]
      );
    }
  };

  const downloadResource = async (resource) => {
    try {
      const fileName = resource.fileName;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      // Copy the actual file to downloads directory
      await FileSystem.copyAsync({
        from: resource.fileUri,
        to: fileUri
      });
      
      // Add to downloaded files list (local state)
      const downloadedFile = {
        ...resource,
        fileName,
        fileUri,
        originalUri: resource.fileUri,
        downloadedAt: new Date()
      };
      setDownloadedFiles(prev => [downloadedFile, ...prev]);
      
      // Save to Firebase for persistence
      await addDoc(collection(db, 'downloads'), {
        userId: auth.currentUser.uid,
        resourceId: resource.id,
        resourceTitle: resource.title,
        fileName,
        downloadedAt: new Date()
      });
      
      Alert.alert('Downloaded', `${fileName} saved successfully!`);
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Download Failed', 'Could not download the file');
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Resources</Text>
          <Text style={styles.classroom}>
            {userRole === 'teacher' ? 'All Grades' : 
             userRole === 'tutor' ? `Grade ${userGrade} & Below` : 
             userGrade ? `Grade ${userGrade}` : 'All Grades'}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable 
            style={styles.downloadsButton} 
            onPress={() => setShowDownloadsModal(true)}
          >
            <Ionicons name="folder-open" size={20} color="#fff" />
            <Text style={styles.downloadsButtonText}>{downloadedFiles.length}</Text>
          </Pressable>
          <Pressable style={styles.addButton} onPress={() => setShowUploadModal(true)}>
            <Ionicons name="share-outline" size={16} color="#fff" />
            <Text style={styles.addButtonText}>Share</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#64748B" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search resources..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <Text style={styles.filterLabel}>Subject:</Text>
          {['All', ...subjects].map(subject => (
            <Pressable
              key={subject}
              style={[
                styles.filterOption,
                selectedSubjectFilter === subject && styles.selectedFilter
              ]}
              onPress={() => setSelectedSubjectFilter(subject)}
            >
              <Text style={[
                styles.filterOptionText,
                selectedSubjectFilter === subject && styles.selectedFilterText
              ]}>
                {subject}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        
        {(userRole === 'teacher' || userRole === 'tutor') && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            <Text style={styles.filterLabel}>Grade:</Text>
            {(() => {
              let gradeOptions = ['All'];
              if (userRole === 'teacher') {
                gradeOptions = ['All', ...grades];
              } else if (userRole === 'tutor' && userGrade) {
                for (let i = 6; i <= parseInt(userGrade); i++) {
                  gradeOptions.push(i.toString());
                }
              }
              return gradeOptions.map(grade => (
                <Pressable
                  key={grade}
                  style={[
                    styles.filterOption,
                    selectedGradeFilter === grade && styles.selectedFilter
                  ]}
                  onPress={() => setSelectedGradeFilter(grade)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedGradeFilter === grade && styles.selectedFilterText
                  ]}>
                    {grade === 'All' ? 'All' : `Grade ${grade}`}
                  </Text>
                </Pressable>
              ));
            })()} 
          </ScrollView>
        )}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Ionicons name="cloud-download-outline" size={40} color="#3B82F6" />
            <Text style={styles.loadingText}>Loading resources...</Text>
          </View>
        ) : filteredResources.map((resource) => (
          <View key={resource.id} style={styles.resourceCard}>
            <View style={styles.resourceHeader}>
              <View style={[
                styles.fileIconContainer,
                resource.fileType === 'pdf' && styles.pdfIcon,
                resource.fileType === 'image' && styles.imageIcon
              ]}>
                {resource.fileType === 'pdf' ? (
                  <MaterialCommunityIcons name="file-pdf-box" size={24} color="#EF4444" />
                ) : resource.fileType === 'image' ? (
                  <MaterialCommunityIcons name="image" size={24} color="#10B981" />
                ) : (
                  <MaterialCommunityIcons name="file" size={24} color="#6B7280" />
                )}
              </View>
              <View style={styles.resourceInfo}>
                <Text style={styles.fileName} numberOfLines={1}>{resource.fileName}</Text>
                <Text style={styles.resourceTitle}>{resource.title}</Text>
                {resource.description ? (
                  <Text style={styles.resourceDescription} numberOfLines={2}>{resource.description}</Text>
                ) : null}
              </View>
              <View style={styles.tagsContainer}>
                <View style={styles.subjectTag}>
                  <Text style={styles.subjectText}>{resource.subject}</Text>
                </View>
                {(userRole === 'teacher' || userRole === 'tutor') && (
                  <View style={styles.gradeTag}>
                    <Text style={styles.gradeText}>Grade {resource.grade}</Text>
                  </View>
                )}
              </View>
            </View>
            
            <View style={styles.resourceMeta}>
              <View style={styles.metaLeft}>
                <Text style={styles.metaText}>
                  By {resource.uploadedByName}
                </Text>
                <Text style={styles.dateText}>
                  {resource.createdAt?.toLocaleDateString() || 'Recent'}
                </Text>
              </View>
              <View style={styles.actionButtons}>
                <Pressable 
                  style={styles.viewButton}
                  onPress={() => viewResource(resource)}
                >
                  <Ionicons name="eye-outline" size={16} color="#fff" />
                  <Text style={styles.viewText}>View</Text>
                </Pressable>
                <Pressable 
                  style={styles.downloadButton}
                  onPress={() => downloadResource(resource)}
                >
                  <Ionicons name="download-outline" size={16} color="#fff" />
                  <Text style={styles.downloadText}>Download</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}

        {!loading && filteredResources.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialIcons name="find-in-page" size={50} color="#CBD5E1" />
            <Text style={styles.emptyText}>No resources found</Text>
            <Text style={styles.emptySubtext}>Be the first to share a resource for Grade {userGrade}!</Text>
            <Pressable 
              style={styles.debugButton}
              onPress={() => {
                console.log('Debug - userGrade:', userGrade);
                console.log('Debug - resources:', resources);
                console.log('Debug - filteredResources:', filteredResources);
                Alert.alert('Debug Info', `Grade: ${userGrade}, Resources: ${resources.length}`);
              }}
            >
              <Text style={styles.debugButtonText}>Debug Info</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <Pressable 
        style={styles.fab}
        onPress={() => setShowUploadModal(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </Pressable>

      {/* Upload Modal */}
      <Modal
        visible={showUploadModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Resource</Text>
              <Pressable 
                style={styles.closeButton}
                onPress={() => setShowUploadModal(false)}
              >
                <Ionicons name="close" size={24} color="#64748B" />
              </Pressable>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Resource Title</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter a descriptive title"
                placeholderTextColor="#94A3B8"
                value={uploadData.title}
                onChangeText={(text) => setUploadData(prev => ({ ...prev, title: text }))}
              />
              
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe what this resource contains"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={4}
                value={uploadData.description}
                onChangeText={(text) => setUploadData(prev => ({ ...prev, description: text }))}
              />
              
              <Text style={styles.inputLabel}>Subject</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectScroll}>
                {subjects.map(subject => (
                  <Pressable
                    key={subject}
                    style={[
                      styles.subjectOption,
                      uploadData.subject === subject && styles.selectedSubject
                    ]}
                    onPress={() => setUploadData(prev => ({ ...prev, subject }))}
                  >
                    <Text style={[
                      styles.subjectOptionText,
                      uploadData.subject === subject && styles.selectedSubjectText
                    ]}>
                      {subject}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              
              {(userRole === 'teacher' || userRole === 'tutor') && (
                <>
                  <Text style={styles.inputLabel}>Grade</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectScroll}>
                    {grades.map(grade => (
                      <Pressable
                        key={grade}
                        style={[
                          styles.subjectOption,
                          uploadData.grade === grade && styles.selectedSubject
                        ]}
                        onPress={() => setUploadData(prev => ({ ...prev, grade }))}
                      >
                        <Text style={[
                          styles.subjectOptionText,
                          uploadData.grade === grade && styles.selectedSubjectText
                        ]}>
                          Grade {grade}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </>
              )}
              
              {userRole === 'student' && (
                <View style={styles.studentGradeInfo}>
                  <Text style={styles.label}>Grade: {userGrade}</Text>
                  <Text style={styles.gradeInfoText}>Resources will be shared with your grade</Text>
                </View>
              )}
              
              <Text style={styles.inputLabel}>File Attachment</Text>
              <Pressable style={styles.filePickerButton} onPress={pickFile}>
                {selectedFile ? (
                  <View style={styles.selectedFileContainer}>
                    <MaterialCommunityIcons 
                      name={selectedFile.type === 'pdf' ? 'file-pdf' : 'image'} 
                      size={24} 
                      color="#3B82F6" 
                    />
                    <View style={styles.selectedFileInfo}>
                      <Text style={styles.selectedFileName} numberOfLines={1}>{selectedFile.name}</Text>
                      <Text style={styles.selectedFileSize}>
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </Text>
                    </View>
                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  </View>
                ) : (
                  <View style={styles.filePickerContent}>
                    <Ionicons name="cloud-upload-outline" size={32} color="#3B82F6" />
                    <Text style={styles.filePickerText}>Select PDF or Image file</Text>
                    <Text style={styles.filePickerSubtext}>Max file size: 10MB</Text>
                  </View>
                )}
              </Pressable>
              
              <Pressable 
                style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]} 
                onPress={uploadResource}
                disabled={uploading}
              >
                {uploading ? (
                  <View style={styles.uploadingContainer}>
                    <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
                    <Text style={styles.uploadButtonText}>Uploading...</Text>
                  </View>
                ) : (
                  <View style={styles.uploadingContainer}>
                    <Ionicons name="cloud-upload" size={20} color="#fff" />
                    <Text style={styles.uploadButtonText}>Share Resource</Text>
                  </View>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Downloads Modal */}
      <Modal
        visible={showDownloadsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDownloadsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>My Downloads</Text>
              <Pressable 
                style={styles.closeButton}
                onPress={() => setShowDownloadsModal(false)}
              >
                <Ionicons name="close" size={24} color="#64748B" />
              </Pressable>
            </View>
            
            <ScrollView style={styles.modalBody}>
              {downloadedFiles.length > 0 ? downloadedFiles.map((file, index) => (
                <View key={index} style={styles.downloadedFileCard}>
                  <View style={styles.downloadedFileHeader}>
                    <MaterialCommunityIcons 
                      name={file.fileType === 'pdf' ? 'file-pdf-box' : 'image'} 
                      size={24} 
                      color={file.fileType === 'pdf' ? '#EF4444' : '#10B981'} 
                    />
                    <View style={styles.downloadedFileInfo}>
                      <Text style={styles.downloadedFileName} numberOfLines={1}>{file.fileName}</Text>
                      <Text style={styles.downloadedFileTitle} numberOfLines={1}>{file.title}</Text>
                    </View>
                  </View>
                  <Text style={styles.downloadedFileDate}>
                    Downloaded: {file.downloadedAt.toLocaleDateString()}
                  </Text>
                  <Pressable 
                    style={styles.openFileButton}
                    onPress={async () => {
                      if (file.fileType === 'image' && file.fileUri) {
                        setSelectedImage(file);
                        setShowImageModal(true);
                      } else if (file.fileType === 'pdf' && file.fileUri) {
                        try {
                          if (await Sharing.isAvailableAsync()) {
                            await Sharing.shareAsync(file.fileUri);
                          } else {
                            Alert.alert('PDF Info', `Title: ${file.title}\nFile: ${file.fileName}`);
                          }
                        } catch (error) {
                          Alert.alert('Error', 'Cannot open PDF file');
                        }
                      } else {
                        Alert.alert(
                          file.title,
                          `Downloaded: ${file.downloadedAt?.toLocaleDateString()}\nFile: ${file.fileName}\nOriginal: ${file.title}`,
                          [{ text: 'OK' }]
                        );
                      }
                    }}
                  >
                    <Text style={styles.openFileText}>
                      {file.fileType === 'image' ? 'View Image' : file.fileType === 'pdf' ? 'Open PDF' : 'View Details'}
                    </Text>
                  </Pressable>
                </View>
              )) : (
                <View style={styles.noDownloadsContainer}>
                  <Ionicons name="folder-open-outline" size={50} color="#CBD5E1" />
                  <Text style={styles.noDownloadsText}>No downloads yet</Text>
                </View>
              )}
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
                if (selectedImage && selectedImage.fileUri) {
                  try {
                    await Sharing.shareAsync(selectedImage.fileUri);
                  } catch (error) {
                    Alert.alert('Error', 'Failed to share image');
                  }
                }
              }}
            >
              <Ionicons name="share-outline" size={24} color="white" />
            </Pressable>
            <Pressable 
              style={styles.imageModalClose}
              onPress={() => setShowImageModal(false)}
            >
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>
          {selectedImage && (
            <View style={styles.imageModalContent}>
              <Image 
                source={{ uri: selectedImage.fileUri }} 
                style={styles.modalImage}
                resizeMode="contain"
              />
              <View style={styles.imageInfo}>
                <Text style={styles.imageTitle}>{selectedImage.title}</Text>
                {selectedImage.description ? (
                  <Text style={styles.imageDescription}>{selectedImage.description}</Text>
                ) : null}
                <View style={styles.imageMeta}>
                  <Text style={styles.imageMetaText}>
                    {selectedImage.subject} • Grade {selectedImage.grade}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addButton: {
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  downloadsButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  downloadsButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  classroom: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1E293B',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterScroll: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginRight: 12,
    alignSelf: 'center',
  },
  filterOption: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedFilter: {
    backgroundColor: '#3B82F6',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  selectedFilterText: {
    color: 'white',
  },
  studentGradeInfo: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#0EA5E9',
  },
  gradeInfoText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  contentContainer: {
    paddingBottom: 100,
  },
  resourceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  fileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pdfIcon: {
    backgroundColor: '#FEF2F2',
  },
  imageIcon: {
    backgroundColor: '#F0FDF4',
  },
  resourceInfo: {
    flex: 1,
    marginRight: 12,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  resourceTitle: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
    marginBottom: 4,
  },
  resourceDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  tagsContainer: {
    alignItems: 'flex-end',
    gap: 6,
  },
  subjectTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subjectText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
  gradeTag: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  gradeText: {
    fontSize: 12,
    color: '#16A34A',
    fontWeight: '600',
  },
  resourceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  metaLeft: {
    flex: 1,
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  viewButton: {
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  viewText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  downloadButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  downloadText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 12,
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
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  subjectScroll: {
    marginBottom: 16,
  },
  subjectOption: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 8,
  },
  selectedSubject: {
    backgroundColor: '#3B82F6',
  },
  subjectOptionText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  selectedSubjectText: {
    color: 'white',
  },
  filePickerButton: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    backgroundColor: '#F8FAFC',
  },
  filePickerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  filePickerText: {
    fontSize: 16,
    color: '#3B82F6',
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  filePickerSubtext: {
    fontSize: 12,
    color: '#94A3B8',
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedFileInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  selectedFileName: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '600',
    marginBottom: 2,
  },
  selectedFileSize: {
    fontSize: 12,
    color: '#64748B',
  },
  uploadButton: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  uploadButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  debugButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  debugButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  downloadedFileCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  downloadedFileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  downloadedFileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  downloadedFileName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 2,
  },
  downloadedFileTitle: {
    fontSize: 12,
    color: '#64748B',
  },
  downloadedFileDate: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 12,
  },
  openFileButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  openFileText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  noDownloadsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  noDownloadsText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 12,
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
  imageModalClose: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalContent: {
    width: '90%',
    height: '80%',
    alignItems: 'center',
  },
  modalImage: {
    width: '100%',
    flex: 1,
    borderRadius: 8,
  },
  imageInfo: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    width: '100%',
  },
  imageTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  imageDescription: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  imageMeta: {
    flexDirection: 'row',
  },
  imageMetaText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
};