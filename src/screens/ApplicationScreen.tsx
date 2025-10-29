import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Animated,
  Modal,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ApplicationHeader,
  ApplicationFooter,
  AddPassportStep,
  ReviewPassportStep,
} from '../components/application';
import {
  ApplicationService,
  ApplicationConfig,
  ApplicationStep,
} from '../data/mockApplicationData';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import CommonToast from '../common/CommonToast';

const ApplicationScreen: React.FC = () => {
  const [applicationConfig, setApplicationConfig] =
    useState<ApplicationConfig | null>(null);
  const [currentStepData, setCurrentStepData] =
    useState<ApplicationStep | null>(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Terms modal state
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [isTermsModalVisible, setIsTermsModalVisible] = useState(true);

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  // Animation values for collapsible header
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const headerTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loadApplicationConfig = async () => {
      try {
        setIsLoading(true);
        const config = await ApplicationService.getApplicationConfig();
        setApplicationConfig(config);

        const currentStep = config.steps.find(
          step => step.id === config.currentStep,
        );
        setCurrentStepData(currentStep || null);

        if (currentStep) {
          setCurrentProgress(currentStep.progressPercentage);
        }
      } catch (error) {
        console.error('Error loading application config:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadApplicationConfig();
  }, []);

  const handleBackPress = () => {
    console.log('Back pressed');
  };

  const handleNextPress = async () => {
    if (!currentStepData || !applicationConfig) return;

    if (currentProgress >= 100) {
      await ApplicationService.completeStep(currentStepData.id);

      const nextStep = applicationConfig.steps.find(
        step => step.id === currentStepData.id + 1 && step.isAvailable,
      );

      if (nextStep) {
        setCurrentStepData(nextStep);
        setCurrentProgress(nextStep.progressPercentage);
        console.log(`Moving to step ${nextStep.id}: ${nextStep.title}`);
      } else {
        console.log('No more steps available');
      }
    }
  };

  const handleFileUploaded = async (file: any) => {
    console.log('File uploaded:', file);
  };

  const handleProgressUpdate = async (completedFields: number) => {
    if (!currentStepData) return;

    try {
      setIsSaving(true);
      setIsSaved(false);

      const progressPercentage = await ApplicationService.updateStepFields(
        currentStepData.id,
        completedFields,
      );
      setCurrentProgress(progressPercentage);

      await new Promise(resolve => setTimeout(resolve, 1000));

      setIsSaving(false);
      setIsSaved(true);

      setTimeout(() => {
        setIsSaved(false);
      }, 2000);

      console.log(
        `Step ${currentStepData.id}: ${completedFields}/${currentStepData.totalFields} fields completed (${progressPercentage}%)`,
      );
    } catch (error) {
      console.error('Error updating step progress:', error);
      setIsSaving(false);
      setIsSaved(false);
    }
  };

  const handleTermsToggle = () => {
    const newValue = !isTermsAccepted;
    setIsTermsAccepted(newValue);

    // Close modal only when checkbox is checked
    if (newValue) {
      setTimeout(() => {
        setIsTermsModalVisible(false);
      }, 300); // Small delay for better UX
    }
  };

  const handleShowToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const currentScrollY = event.nativeEvent.contentOffset.y;
        const scrollDiff = currentScrollY - lastScrollY.current;

        // Only start hiding after scrolling past threshold
        if (currentScrollY > 50) {
          if (scrollDiff > 0) {
            // Scrolling down - hide header
            Animated.timing(headerTranslateY, {
              toValue: -150, // Adjust based on actual header height
              duration: 200,
              useNativeDriver: true,
            }).start();
          } else if (scrollDiff < -5) {
            // Scrolling up (with small threshold) - show header
            Animated.timing(headerTranslateY, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }).start();
          }
        } else if (currentScrollY <= 50) {
          // Near top - always show header
          Animated.timing(headerTranslateY, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start();
        }

        lastScrollY.current = currentScrollY;
      },
    },
  );

  if (isLoading || !applicationConfig || !currentStepData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading application...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Collapsible Header */}
      <Animated.View
        style={[
          styles.headerContainer,
          {
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <ApplicationHeader
          countryName={applicationConfig.countryName}
          currentStep={currentStepData.id}
          totalSteps={applicationConfig.totalSteps}
          stepTitle={currentStepData.title}
          progressPercentage={currentProgress}
          onBackPress={handleBackPress}
          stepType={currentStepData.stepType}
          completedFields={currentStepData.componentType === 'passportReview' ? undefined : currentStepData.completedFields}
          totalFields={currentStepData.componentType === 'passportReview' ? undefined : currentStepData.totalFields}
          isSaving={isSaving}
          isSaved={isSaved}
        />
      </Animated.View>

      {/* Scrollable Content */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {currentStepData.componentType === 'passport' && (
          <AddPassportStep
            onFileUploaded={handleFileUploaded}
            onProgressUpdate={handleProgressUpdate}
            onShowToast={handleShowToast}
          />
        )}
        {currentStepData.componentType === 'passportReview' && (
          <ReviewPassportStep
            onProgressUpdate={(completedFields) => handleProgressUpdate(completedFields)}
            onShowToast={handleShowToast}
          />
        )}
      </Animated.ScrollView>

      {/* Fixed Footer */}
      <View style={styles.footerContainer}>
        <ApplicationFooter
          onNextPress={handleNextPress}
          isNextEnabled={currentProgress >= 100}
          nextButtonText="Next"
        />
      </View>

      {/* Terms and Conditions Modal */}
      <Modal
        visible={isTermsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {}} // Prevent closing by back button
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalCheckboxContainer}
              onPress={handleTermsToggle}
            >
              <View
                style={[
                  styles.modalCheckbox,
                  isTermsAccepted
                    ? styles.modalCheckboxChecked
                    : styles.modalCheckboxUnchecked,
                ]}
              >
                {isTermsAccepted && (
                  // <Text style={styles.modalCheckmark}>✓</Text>
                  <Image source={require('../assets/white_check.png')} style={styles.modalCheckmark} />
                )}
              </View>
              <Text style={styles.modalTermsText}>
                I have read & accept the{' '}
                <Text style={styles.modalLinkText}>Privacy policy</Text> &{' '}
                <Text style={styles.modalLinkText}>Terms & conditions</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Toast Notification */}
      <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </SafeAreaView>
  );
};

export default ApplicationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 130, // Space for header (adjust based on actual header height)
    paddingBottom: 100, // Space for footer (adjust based on actual footer height)
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    elevation: 8, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: ScaleFont(20),
    borderTopRightRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(24),
    paddingBottom: ScaleFont(40),
  },
  modalCheckboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  modalCheckbox: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(8),
    marginTop: ScaleFont(2),
    borderWidth: ScaleFont(1),
  },
  modalCheckboxChecked: {
    backgroundColor: '#0080FF',
    borderColor: '#0080FF',
  },
  modalCheckboxUnchecked: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
  },
  modalCheckmark: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain'
  },
  modalTermsText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    lineHeight: ScaleFont(20),
    flex: 1,
    marginTop: ScaleFont(2)
  },
  modalLinkText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#0080FF',
    textDecorationLine: 'underline',
  },
});
