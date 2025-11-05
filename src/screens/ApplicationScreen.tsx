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
import ApplicationHeader from '../components/application/ApplicationHeader';
import ApplicationFooter from '../components/application/ApplicationFooter';
import AddPassportStep from '../components/application/steps/AddPassportStep';
import ReviewPassportStep from '../components/application/steps/ReviewPassportStep';
import DynamicFormRenderer from '../components/application/DynamicFormRenderer';
import {
  ApplicationService,
  ApplicationConfig,
  ApplicationStep,
  ScreenConfig,
} from '../data/mockApplicationData';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import CommonToast from '../common/CommonToast';
import DocumentsUploadStep from '../components/application/steps/AddDocumentsStep';
import AddPersonalDetailsStep from '../components/application/steps/AddPersonalDetailsStep';
import { RootStackParamList } from '../navigations/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ApplicationScreen'>;

const ApplicationScreen: React.FC = () => {
  const [applicationConfig, setApplicationConfig] =
    useState<ApplicationConfig | null>(null);
  const [currentStepData, setCurrentStepData] =
    useState<ApplicationStep | null>(null);
  const [currentScreen, setCurrentScreen] = useState<ScreenConfig | null>(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const [isLogin, setIsLogin] = useState(false);

  // Form data for dynamic fields
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [totalCompletedFields, setTotalCompletedFields] = useState(0);

  // Terms modal state
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [isTermsModalVisible, setIsTermsModalVisible] = useState(true);

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'success',
  );

  // Animation values for collapsible header
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const headerTranslateY = useRef(new Animated.Value(0)).current;

  // Load application configuration
  useEffect(() => {
    const loadApplicationConfig = async () => {
      try {
        setIsLoading(true);
        const config = await ApplicationService.getApplicationConfig();
        // ✅ Always sort by stepNumber before using
        config.steps = [...config.steps].sort(
          (a, b) => a.stepNumber - b.stepNumber,
        );

        // ✅ Check if step 1 is completed from AsyncStorage
        // try {
        //   const step1Completed = await AsyncStorage.getItem('step1Completed');
        //   if (step1Completed === 'true') {
        //     const step1 = config.steps.find(s => s.id === 1);
        //     if (step1) {
        //       step1.isCompleted = true;
        //       step1.progressPercentage = 100;
        //       console.log('✅ Step 1 marked as completed from storage');
        //     }
        //   }
        // } catch (error) {
        //   console.error('Error checking step 1 status:', error);
        // }

        // ✅ Pick the first available step based on stepNumber
        const currentStep =
          config.steps.find(step => step.isAvailable && !step.isCompleted) ||
          config.steps[0];

        // 🔧 Debug check
        console.log(
          'Current Step Loaded:',
          currentStep.title,
          currentStep.stepNumber,
        );

        setApplicationConfig(config);
        setCurrentStepData(currentStep);

        if (currentStep) {
          const screen = ApplicationService.getCurrentScreen(currentStep);
          setCurrentScreen(screen);
          setCurrentProgress(currentStep.progressPercentage);

          // Initialize form data with default values
          if (screen?.fields) {
            const initialData: Record<string, any> = {};
            screen.fields.forEach(field => {
              if (field.defaultValue) {
                initialData[field.id] = field.defaultValue;
              }
            });


            // Try to load saved form data for this step/screen
            // try {
            //   const savedStep1Data = await AsyncStorage.getItem('step1FormData');
            //   if (savedStep1Data && currentStep.stepNumber === 1) {
            //     const savedData = JSON.parse(savedStep1Data);
            //     // Merge saved data with field defaults
            //     screen.fields.forEach(field => {
            //       if (savedData[field.id] !== undefined) {
            //         initialData[field.id] = savedData[field.id];
            //       } else if (field.defaultValue) {
            //         initialData[field.id] = field.defaultValue;
            //       }
            //     });
            //     console.log('✅ Loaded saved form data for step 1');
            //   } else {
            //     // No saved data, use defaults
            //     screen.fields.forEach(field => {
            //       if (field.defaultValue) {
            //         initialData[field.id] = field.defaultValue;
            //       }
            //     });
            //   }
            // } catch (error) {
            //   console.error('Error loading saved form data:', error);
            //   // Fallback to defaults
            //   screen.fields.forEach(field => {
            //     if (field.defaultValue) {
            //       initialData[field.id] = field.defaultValue;
            //     }
            //   });
            // }

            setFormData(initialData);
          }
        }
      } catch (error) {
        console.error('Error loading application config:', error);
        handleShowToast('Failed to load application', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadApplicationConfig();
  }, []);

  // Calculate completed fields whenever form data changes
  useEffect(() => {
    if (currentScreen?.fields) {
      const completed = currentScreen.fields.filter(field => {
        const value = formData[field.id];
        return value && value.toString().trim() !== '';
      }).length;
      setTotalCompletedFields(completed);
    }
  }, [formData, currentScreen]);

  const handleBackPress = () => {
    console.log('Back pressed'); // Handle navigation back // Navigate back to previous screen 
    navigation.goBack();
  };


  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData(prevData => {
      const updated = { ...prevData, [fieldId]: value };

      // ✅ Recalculate Next button enablement
      const requiredFields =
        currentScreen?.fields?.filter(f => f.required) || [];
      const completedCount = requiredFields.filter(f => {
        const val = updated[f.id];
        return val !== undefined && val !== '' && val !== null;
      }).length;

      // Optional: if you have a state for isNextEnabled
      // setIsNextEnabled(completedCount === requiredFields.length);

      return updated;
    });
  };

  const handleFieldBlur = (fieldId: string) => {
    const field = currentScreen?.fields?.find(f => f.id === fieldId);
    if (field) {
      const error = ApplicationService.validateField(field, formData[fieldId]);
      if (error) {
        setFormErrors(prev => ({ ...prev, [fieldId]: error }));
      }
    }
  };

  const handleAutoSave = async (fieldId: string, value: any) => {
    if (!currentStepData || !currentScreen) return;

    try {
      setIsSaving(true);
      setIsSaved(false);

      // Save to backend
      await ApplicationService.saveScreenData(
        currentStepData.id,
        currentScreen.id,
        {
          [fieldId]: value,
        },
      );

      // Calculate progress
      const allFieldsCount = currentStepData.totalFields || 0;
      const completedFieldsCount = totalCompletedFields;

      await ApplicationService.updateStepFields(
        currentStepData.id,
        completedFieldsCount,
      );

      const progress = ApplicationService.calculateStepProgress(
        currentStepData,
        completedFieldsCount,
      );
      setCurrentProgress(progress);

      await new Promise(resolve => setTimeout(resolve, 800));
      setIsSaving(false);
      setIsSaved(true);

      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    } catch (error) {
      console.error('Error auto-saving:', error);
      setIsSaving(false);
      setIsSaved(false);
    }
  };

  const handleNextPress = async () => {
    if (!applicationConfig || !currentStepData || !currentScreen) return;

    // ✅ Special case: Navigate to VerificationScreen when on step 1's passport-review screen (2nd UI)
    if (currentStepData.stepNumber === 1 && currentScreen.id === 'passport-review' && !isLogin) {
      console.log('➡️ Navigating to VerificationScreen from passport-review');

      // Mark step 1 as completed and save form data
      // if (applicationConfig) {
      //   const step1 = applicationConfig.steps.find(s => s.id === 1);
      //   if (step1) {
      //     step1.isCompleted = true;
      //     step1.progressPercentage = 100;

      //     // Save step 1 completion status to AsyncStorage
      //     try {
      //       await AsyncStorage.setItem('step1Completed', 'true');
      //       await AsyncStorage.setItem('step1FormData', JSON.stringify(formData));
      //       console.log('✅ Step 1 marked as completed and data saved');
      //     } catch (error) {
      //       console.error('Error saving step 1 data:', error);
      //     }
      //   }
      // }

      navigation.navigate('VerificationScreen', {
        mode: "login",
        inputType: 'phoneOrEmail',
      });
      return;
    }

    try {
      // ✅ Step 1: Get all steps sorted by stepNumber
      const sortedSteps = [...applicationConfig.steps].sort(
        (a, b) => a.stepNumber - b.stepNumber,
      );

      // ✅ Step 2: Find current step index
      const currentIndex = sortedSteps.findIndex(
        step => step.id === currentStepData.id,
      );
      // ✅ Step 3: Check if current step has another screen
      const currentScreens = currentStepData.screens || [];
      const currentScreenIndex = currentScreens.findIndex(
        s => s.id === currentScreen.id,
      );
      const hasNextScreen = currentScreenIndex < currentScreens.length - 1;

      if (hasNextScreen) {
        // ✅ Move to next screen within same step
        const nextScreen = currentScreens[currentScreenIndex + 1];
        console.log('➡️ Moving to next screen:', nextScreen.title);

        setCurrentScreen(nextScreen);

        // Re-init form data
        const initialData: Record<string, any> = {};
        nextScreen.fields?.forEach(field => {
          if (field.defaultValue) initialData[field.id] = field.defaultValue;
        });
        setFormData(initialData);
        setFormErrors({});
        setTotalCompletedFields(0);
        handleShowToast('Moving to next section', 'info');
        return;
      }

      // ✅ Step 4: If no more screens, go to next step
      const nextStep = sortedSteps.find(
        (step, index) => index > currentIndex && step.isAvailable,
      );

      if (nextStep) {
        console.log(
          `➡️ Moving from "${currentStepData.title}" → "${nextStep.title}" (step ${nextStep.stepNumber})`,
        );

        setCurrentStepData(nextStep);
        const firstScreen = nextStep.screens[nextStep.currentScreenIndex || 0];
        setCurrentScreen(firstScreen);

        const initialData: Record<string, any> = {};
        firstScreen.fields?.forEach(field => {
          if (field.defaultValue) initialData[field.id] = field.defaultValue;
        });

        setFormData(initialData);
        setFormErrors({});
        setTotalCompletedFields(0);
        setCurrentProgress(nextStep.progressPercentage);

        handleShowToast('Step completed successfully!', 'success');
        setCurrentProgress(100);
      } else {
        console.log('✅ No more steps — Application completed');
        handleShowToast('Application completed!', 'success');
      }
    } catch (error) {
      console.error('Error moving to next:', error);
      handleShowToast('Failed to proceed', 'error');
    }
  };

  // const handleFileUploaded = async (file: any) => {
  //   console.log('File uploaded:', file);

  //   if (currentStepData) {

  //     await handleAutoSave('passport-file', file);
  //     // ✅ Update progress to 100 after successful upload
  //     setCurrentProgress(100);
  //   }
  // };

  const handleFileUploaded = async ({ id, file }: any) => {
    console.log('📎 Saving file to formData:', id);

    setFormData(prev => ({
      ...prev,
      [id]: file, // ✅ store uploaded file as field value
    }));

    await handleAutoSave(id, file);

    setCurrentProgress(prev => 100);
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
    } catch (error) {
      console.error('Error updating progress:', error);
      setIsSaving(false);
      setIsSaved(false);
    }
  };

  const handleTermsToggle = () => {
    const newValue = !isTermsAccepted;
    setIsTermsAccepted(newValue);

    if (newValue) {
      setTimeout(() => {
        setIsTermsModalVisible(false);
      }, 300);
    }
  };

  const handleShowToast = (
    message: string,
    type: 'success' | 'error' | 'info',
  ) => {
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

        if (currentScrollY > 50) {
          if (scrollDiff > 0) {
            Animated.timing(headerTranslateY, {
              toValue: -150,
              duration: 200,
              useNativeDriver: true,
            }).start();
          } else if (scrollDiff < -5) {
            Animated.timing(headerTranslateY, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }).start();
          }
        } else if (currentScrollY <= 50) {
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

  // Render screen content based on screen type
  const renderScreenContent = () => {
    if (!currentScreen) return null;

    switch (currentScreen.screenType) {
      case 'upload':
        // For passport upload specifically
        if (currentScreen.id === 'passport-upload') {
          return (
            <AddPassportStep
              onFileUploaded={handleFileUploaded}
              onProgressUpdate={handleProgressUpdate}
              onFieldChange={handleFieldChange}
              onShowToast={handleShowToast}
            />
          );
        }
        // For documents upload (you can create DocumentsUploadStep component with same UI)
        if (
          currentScreen.screenType === 'upload' &&
          currentScreen.id === 'documents-upload'
        ) {
          function handleNext() {
            throw new Error('Function not implemented.');
          }

          return (
            <DocumentsUploadStep
              fields={currentScreen.fields ?? []}
              screenIcon={currentScreen.icon}
              description={currentScreen.description}
              onFileUploaded={handleFileUploaded}
              onProgressUpdate={handleProgressUpdate}
              onShowToast={handleShowToast}
              onUploadComplete={() => handleNext()}
            />
          );
        }

        // ✅ Personal Details Step
        if (currentScreen.id === 'personal-details') {
          console.log('[Screen] Rendering personal-details', {
            fields: currentScreen.fields?.map(f => ({
              id: f.id,
              type: f.fieldType,
              req: f.required,
            })),
            stepId: currentStepData.id,
            stepTotalFields: currentStepData.totalFields,
          });

          return (
            <AddPersonalDetailsStep
              fields={currentScreen.fields || []}
              description={currentScreen.description}
              screenIcon={currentScreen.icon}
              onFieldUpdate={(id, value) => {
                console.log('[Screen] onFieldUpdate', { id, value });
                const field = currentScreen.fields?.find(f => f.id === id);
                if (field) field.defaultValue = value; // update mock config
              }}
              onProgressUpdate={handleProgressUpdate}
            />
          );
        }

        // For any other generic file upload
        return <Text>Generic Upload Screen</Text>;

      case 'review':
        // For passport review specifically
        if (currentScreen.id === 'passport-review') {
          return (
            <ReviewPassportStep
              onProgressUpdate={handleProgressUpdate}
              onShowToast={handleShowToast}
            />
          );
        }
        // For any other review screens, use dynamic form
        return (
          <View style={styles.formWrapper}>
            {currentScreen.description && (
              <View style={styles.successBanner}>
                <Image
                  source={require('../assets/passport_autofill.png')}
                  style={styles.successBannerIcon}
                />
                <View style={styles.successTextContainer}>
                  <Text style={styles.successBannerTitle}>
                    {currentScreen.title}
                  </Text>
                  <Text style={styles.successSubtitle}>
                    {currentScreen.description}
                  </Text>
                </View>
              </View>
            )}
            <DynamicFormRenderer
              fields={currentScreen.fields || []}
              formData={formData}
              errors={formErrors}
              onFieldChange={handleFieldChange}
              onFieldBlur={handleFieldBlur}
            />
          </View>
        );

      case 'form':
        // Render dynamic form for any form screen
        return (
          <View style={styles.formWrapper}>
            {currentScreen.description && (
              <Text style={styles.screenDescription}>
                {currentScreen.description}
              </Text>
            )}
            <DynamicFormRenderer
              fields={currentScreen.fields || []}
              formData={formData}
              errors={formErrors}
              onFieldChange={handleFieldChange}
              onFieldBlur={handleFieldBlur}
            />
          </View>
        );

      case 'summary':
        return (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryTitle}>Review your application</Text>
            <Text style={styles.summaryText}>
              Please review all details before submitting
            </Text>
          </View>
        );

      default:
        return <Text>Unknown screen type</Text>;
    }
  };

  if (isLoading || !applicationConfig || !currentStepData || !currentScreen) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading application...</Text>
        </View>
      </SafeAreaView>
    );
  }

  console.log('🧪 DEBUG → Next Button Check', {
    screenType: currentScreen.screenType,
    currentProgress,
    isUpload: currentScreen.screenType === 'upload',
    isScreenComplete: ApplicationService.isScreenComplete(
      currentScreen,
      formData,
    ),
    result:
      currentScreen.screenType === 'upload'
        ? currentProgress >= 100
        : ApplicationService.isScreenComplete(currentScreen, formData),
  });

  // Check if next button should be enabled
  const isNextEnabled =
    currentProgress >= 100 ||
    ApplicationService.isScreenComplete(currentScreen, formData);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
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
          currentStep={currentStepData.stepNumber}
          totalSteps={applicationConfig.totalSteps}
          stepTitle={currentScreen.title}
          progressPercentage={currentProgress}
          onBackPress={handleBackPress}
          stepType={currentStepData.stepType}
          isSaving={isSaving}
          isSaved={isSaved}
        />
      </Animated.View>

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {renderScreenContent()}
      </Animated.ScrollView>

      <View style={styles.footerContainer}>
        <ApplicationFooter
          onNextPress={handleNextPress}
          isNextEnabled={isNextEnabled}
          nextButtonText="Next"
        />
      </View>

      {/* Terms and Conditions Modal */}
      <Modal
        visible={isTermsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => { }}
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
                  <Image
                    source={require('../assets/white_check.png')}
                    style={styles.modalCheckmark}
                  />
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
    paddingTop: 130,
    paddingBottom: 100,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  formWrapper: {
    flex: 1,
    paddingHorizontal: ScaleFont(30),
  },
  screenDescription: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(20),
  },
  summaryContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(30),
  },
  summaryTitle: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(12),
    textAlign: 'center',
  },
  summaryText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    textAlign: 'center',
  },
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
    resizeMode: 'contain',
  },
  modalTermsText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    lineHeight: ScaleFont(20),
    flex: 1,
    marginTop: ScaleFont(2),
  },
  modalLinkText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#0080FF',
    textDecorationLine: 'underline',
  },
  successBanner: {
    flexDirection: 'row',
    backgroundColor: '#E6F6EE',
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(12),
    marginBottom: ScaleFont(20),
    width: '100%',
  },
  successBannerIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    marginRight: ScaleFont(12),
    alignSelf: 'center',
  },
  successTextContainer: { flex: 1 },
  successBannerTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#07A654',
    marginBottom: ScaleFont(2),
  },
  successSubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#07A654',
  },
});