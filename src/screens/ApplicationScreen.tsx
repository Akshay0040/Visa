import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import ApplicationReviewStep from '../components/application/steps/ApplicationReviewStep';
import FareBreakupModal from '../components/application/applicationComponents/FareBreakupModal';
import { RootStackParamList } from '../navigations/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation, useFocusEffect, CommonActions } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// traveler draft + storage utils
import {
  getTravelers,
  setTravelers,
  seedFromMockIfEmpty,
  startNewDraft,
  updateDraft,
  commitDraft,
  getDraft,
  Traveler,
  startEditDraft,
} from '../utils/travelers';
import { useTranslation } from 'react-i18next';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ApplicationScreen'>;

const ApplicationScreen: React.FC = () => {
  const { t } = useTranslation();
  const [applicationConfig, setApplicationConfig] =
    useState<ApplicationConfig | null>(null);
  const [currentStepData, setCurrentStepData] =
    useState<ApplicationStep | null>(null);
  const [currentScreen, setCurrentScreen] = useState<ScreenConfig | null>(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFareModalVisible, setIsFareModalVisible] = useState(false);
  const navigation = useNavigation<NavigationProp>();

  const [isLogin, setIsLogin] = useState(false);
  const [cameFromLogin, setCameFromLogin] = useState(false);


  // Form data for dynamic fields
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [totalCompletedFields, setTotalCompletedFields] = useState(0);

  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [flowMode, setFlowMode] = useState<'normal' | 'adding' | 'editing'>('normal'); // 👈 identifies add-traveler flow
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    (async () => {
      const d = await getDraft();
      setDraft(d);
    })();
  }, []);

  // ✅ Track if we came from login flow
  // useFocusEffect(
  //   useCallback(() => {
  //     const state = navigation.getState();
  //     if (state) {
  //       const routes = state.routes;
  //       const currentIndex = state.index;
        
  //       // Check if any previous screen in the stack is a login screen
  //       const loginScreenNames = ['VerificationScreen', 'OTPVerificationScreen', 'LoginDetails'];
  //       const hasLoginScreen = routes.slice(0, currentIndex).some(route => 
  //         loginScreenNames.includes(route.name)
  //       );
        
  //       setCameFromLogin(hasLoginScreen);
  //     }
  //   }, [navigation])
  // );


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

  const handleShowToast = useCallback((
    message: string,
    type: 'success' | 'error' | 'info',
  ) => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }, []);

  // Load application configuration
  const loadApplicationConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      const config = await ApplicationService.getApplicationConfig();
      // ✅ Always sort by stepNumber before using
      config.steps = [...config.steps].sort(
        (a, b) => a.stepNumber - b.stepNumber,
      );

      // ✅ Check if step 1 is completed from AsyncStorage
      try {
        const step1Completed = await AsyncStorage.getItem('step1Completed');
        if (step1Completed === 'true') {
          const step1 = config.steps.find(s => s.id === 1);
          if (step1) {
            step1.isCompleted = true;
            step1.progressPercentage = 100;
            console.log('✅ Step 1 marked as completed from storage');
          }
        }
      } catch (error) {
        console.error('Error checking step 1 status:', error);
      }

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

        // ✅ Seed travelers from mock for first load
        const reviewScreen = config.steps
          .find(s => s.id === 4)?.screens
          .find(sc => sc.id === 'application-review');

        await seedFromMockIfEmpty(reviewScreen?.travelers ?? []);
        const allTravelers = await getTravelers();
        // ✅ Filter out Ayisha traveler - only keep Harsh Chaudhari and others
        const filteredTravelers = allTravelers.filter(t => t.name !== 'Ayisha');
        // ✅ If Ayisha was found and filtered out, save the updated list
        if (filteredTravelers.length !== allTravelers.length) {
          await setTravelers(filteredTravelers);
        }
        setTravelers(filteredTravelers);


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
    }, [handleShowToast]);

  // Load on mount
  useEffect(() => {
    loadApplicationConfig();
  }, [loadApplicationConfig]);

  // ✅ Reload when screen comes into focus (e.g., returning from verification)
  useFocusEffect(
    useCallback(() => {
      loadApplicationConfig();
    }, [loadApplicationConfig])
  );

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
    console.log('Back pressed'); // Handle navigation back
    
    // ✅ Check if we can go back - if previous screen is a login screen, navigate to Dashboard instead
    const state = navigation.getState();
    if (state) {
      const routes = state.routes;
      const currentIndex = state.index;
      
      // Check if previous screen in stack is a login screen
      if (currentIndex > 0) {
        const previousRoute = routes[currentIndex - 1];
        const loginScreenNames = ['VerificationScreen', 'OTPVerificationScreen', 'LoginDetails', 'LoginMainScreen'];
        
        if (loginScreenNames.includes(previousRoute.name)) {
          console.log('Previous screen is a login screen, navigating to Dashboard instead');
          // Reset stack and navigate to Dashboard to prevent going back to login screens
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'DashBoard' }],
            })
          );
          return;
        }
      }
    }
    
    // Navigate back to previous screen if it's not a login screen
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // If we can't go back, navigate to Dashboard as fallback
      navigation.navigate('DashBoard');
    }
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
    // ✅ If user just finished personal details and is adding/editing traveler
    if (currentScreen?.id === 'personal-details' && (flowMode === 'adding' || flowMode === 'editing')) {
      await commitDraft();
      const list = await getTravelers();
      setTravelers(list);
      setFlowMode('normal');

      // ✅ Go back to review screen
      const reviewStep = applicationConfig?.steps.find(s => s.id === 4);
      if (reviewStep) {
        setCurrentStepData(reviewStep);
        setCurrentScreen(reviewStep.screens[0]); // application-review screen
        setCurrentProgress(100);
      }

      handleShowToast(
        flowMode === 'editing' ? 'Traveler updated successfully' : 'Traveler added successfully',
        'success'
      );
      return; // ✅ Stop here so it doesn't continue to normal flow
    }


    // ✅ Special case: Navigate to VerificationScreen when on step 1's passport-review screen (2nd UI)
    if (currentStepData.stepNumber === 1 && currentScreen.id === 'passport-review' && !isLogin) {
      console.log('➡️ Navigating to VerificationScreen from passport-review');

      // ✅ Mark step 1 as completed and save to AsyncStorage
      if (applicationConfig) {
        const step1 = applicationConfig.steps.find(s => s.id === 1);
        if (step1) {
          step1.isCompleted = true;
          step1.progressPercentage = 100;

          // Save step 1 completion status to AsyncStorage
          try {
            await AsyncStorage.setItem('step1Completed', 'true');
            await AsyncStorage.setItem('step1FormData', JSON.stringify(formData));
            console.log('✅ Step 1 marked as completed and data saved');
          } catch (error) {
            console.error('Error saving step 1 data:', error);
          }
        }
      }

      navigation.navigate('VerificationScreen', {
        mode: "login",
        inputType: 'phoneOrEmail',
        fromApplicationScreen: true,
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
        // ✅ If we're in normal flow and completing personal details, commit draft to first traveler (Harsh Chaudhari)
        if (currentScreen.id === 'personal-details' && flowMode === 'normal') {
          const draft = await getDraft();
          if (draft) {
            const travelersList = await getTravelers();
            // Check if first traveler is Harsh Chaudhari and update him
            const firstTraveler = travelersList[0];
            if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
              // Update the draft to be in edit mode for first traveler
              await updateDraft({
                mode: 'edit',
                editIndex: 0,
                id: firstTraveler.id,
              });
              await commitDraft();
              const updatedList = await getTravelers();
              setTravelers(updatedList);
              handleShowToast('Traveler details saved successfully!', 'success');
            }
          }
        }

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
        // ✅ If we're completing the last step in normal flow, commit draft to first traveler
        if (flowMode === 'normal') {
          const draft = await getDraft();
          if (draft) {
            const travelersList = await getTravelers();
            const firstTraveler = travelersList[0];
            if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
              await updateDraft({
                mode: 'edit',
                editIndex: 0,
                id: firstTraveler.id,
              });
              await commitDraft();
              const updatedList = await getTravelers();
              setTravelers(updatedList);
            }
          }
        }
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

  const handleToastHide = () => {
    setToastVisible(false);
  };

  // ✅ Calculate dynamic payment based on travelers
  const calculateDynamicPayment = (travelersList: Traveler[]) => {
    const adultCount = travelersList.length; // All travelers are treated as adults for now
    const childCount = 0; // Can be extended later if we add child traveler type

    // Base prices from mock data
    const adultBasePrice = 2600;
    const childBasePrice = 1600;
    const governmentFeesPerTraveler = 1600; // 3200 for 2 travelers in original mock = 1600 per traveler
    const serviceFees = 800; // Fixed service/platform fees
    const taxPercentage = 5;

    // Calculate traveler costs
    const adultTravelerAmount = adultBasePrice * adultCount;
    const childTravelerAmount = childCount > 0 && adultCount > 1 ? childBasePrice * childCount : 0;

    // Calculate government fees (per traveler)
    const totalTravelers = adultCount + childCount;
    const governmentFees = governmentFeesPerTraveler * totalTravelers;

    // Calculate subtotal before taxes (travelers + government fees + service fees)
    const subtotal = adultTravelerAmount + childTravelerAmount + governmentFees + serviceFees;

    // Calculate taxes (5% of subtotal)
    const taxes = Math.round((subtotal * taxPercentage) / 100);

    // Calculate total fare
    const totalFare = subtotal + taxes;

    // Build breakup array
    const breakup: any[] = [];

    // Adult travelers (always show if there are any)
    if (adultCount > 0) {
      breakup.push({
        title: t("Adult traveler"),
        count: adultCount,
        basePrice: adultBasePrice,
        amount: adultTravelerAmount
      });
    }

    // Child travelers (only show if more than 1 adult traveler exists)
    // ✅ As per requirement: "if there is only 1 adult traveler donot add child traveler"
    if (childCount > 0 && adultCount > 1) {
      breakup.push({
        title: t("Child traveler"),
        count: childCount,
        basePrice: childBasePrice,
        amount: childTravelerAmount
      });
    }

    // Government fees (scales with number of travelers)
    breakup.push({
      title: t("Government fees"),
      amount: governmentFees
    });

    // Service/platform fees (fixed)
    breakup.push({
      title: t("Service/platform fees"),
      amount: serviceFees
    });

    // Taxes (5% of subtotal)
    breakup.push({
      title: t("Taxes(5%)"),
      percentage: taxPercentage,
      amount: taxes
    });

    return {
      currency: "₹",
      totalFare,
      breakup
    };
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

  const handleEditTraveler = async (index: number) => {
    try {
      await startEditDraft(index);
      const d = await getDraft();   // ✅ re-read draft from storage
      setDraft(d);

      setFlowMode('editing');

      const step1 = applicationConfig.steps.find(s => s.id === 1);
      const passportReview = step1.screens.find(s => s.id === 'passport-review') || step1.screens[0];

      setCurrentStepData(step1);
      setCurrentScreen(passportReview);
      setCurrentProgress(100);

    } catch (e) {
      handleShowToast('Could not start edit', 'error');
    }
  };



  // Render screen content based on screen type
  const renderScreenContent = () => {
    if (!currentScreen) return null;

    switch (currentScreen.screenType) {
      case 'upload':
        // For passport upload specifically
        if (currentScreen.id === 'passport-upload') {
          return (
            <AddPassportStep
              initialValues={draft}
              onFileUploaded={async ({ id, file }) => {
                // ✅ Ensure draft exists and is associated with first traveler in normal flow
                let currentDraft = draft;
                if (!currentDraft && flowMode === 'normal') {
                  const travelersList = await getTravelers();
                  const firstTraveler = travelersList[0];
                  if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                    currentDraft = await startEditDraft(0);
                    setDraft(currentDraft);
                  }
                }
                if (!currentDraft) {
                  currentDraft = await startNewDraft();
                  setDraft(currentDraft);
                }
                await updateDraft({ passport: { [id]: file } }); // ✅ save file
                handleFileUploaded({ id, file });
              }}
              onProgressUpdate={handleProgressUpdate}
              onFieldChange={async (id, value) => {
                let currentDraft = draft;
                if (!currentDraft && flowMode === 'normal') {
                  const travelersList = await getTravelers();
                  const firstTraveler = travelersList[0];
                  if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                    currentDraft = await startEditDraft(0);
                    setDraft(currentDraft);
                  }
                }
                if (!currentDraft) {
                  currentDraft = await startNewDraft();
                  setDraft(currentDraft);
                }
                await updateDraft({ passport: { [id]: value } });
              }}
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
              initialValues={draft}
              onFileUploaded={async ({ id, file }) => {
                // ✅ Ensure draft exists and is associated with first traveler in normal flow
                let currentDraft = draft;
                if (!currentDraft && flowMode === 'normal') {
                  const travelersList = await getTravelers();
                  const firstTraveler = travelersList[0];
                  if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                    currentDraft = await startEditDraft(0);
                    setDraft(currentDraft);
                  }
                }
                if (!currentDraft) {
                  currentDraft = await startNewDraft();
                  setDraft(currentDraft);
                }
                await updateDraft({ documents: { [id]: file } });
              }}
              onFieldChange={async (key, data) => {
                // ✅ Ensure draft exists and is associated with first traveler in normal flow
                let currentDraft = draft;
                if (!currentDraft && flowMode === 'normal') {
                  const travelersList = await getTravelers();
                  const firstTraveler = travelersList[0];
                  if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                    currentDraft = await startEditDraft(0);
                    setDraft(currentDraft);
                  }
                }
                if (!currentDraft) {
                  currentDraft = await startNewDraft();
                  setDraft(currentDraft);
                }
                await updateDraft({ documents: data });
              }}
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
              // onFieldUpdate={(id, value) => {
              //   console.log('[Screen] onFieldUpdate', { id, value });
              //   const field = currentScreen.fields?.find(f => f.id === id);
              //   if (field) field.defaultValue = value; // update mock config
              // }}
              initialValues={draft}
              onFieldUpdate={async (id, value) => {
                // ✅ Ensure draft exists and is associated with first traveler in normal flow
                let currentDraft = draft;
                if (!currentDraft && flowMode === 'normal') {
                  const travelersList = await getTravelers();
                  const firstTraveler = travelersList[0];
                  if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                    currentDraft = await startEditDraft(0);
                    setDraft(currentDraft);
                  }
                }
                if (!currentDraft) {
                  currentDraft = await startNewDraft();
                  setDraft(currentDraft);
                }
                await updateDraft({ personal: { [id]: value } });
              }}
              onProgressUpdate={handleProgressUpdate}
            />
          );
        }

        // For any other generic file upload
        return <Text>Generic Upload Screen</Text>;

      case 'review':

        if (currentScreen.id === "application-review") {
          return (
            <ApplicationReviewStep
              travelers={travelers}   // ✅ real storage data
              itinerary={currentScreen.itinerary}
              whyChooseMusafir={currentScreen.whyChooseMusafir}
              // onAddTraveler={async () => {
              //   await startNewDraft();     // ✅ start empty traveler
              //   setFlowMode('adding');

              //   // Jump to Step 1 (passport upload)
              //   const step1 = applicationConfig.steps.find(s => s.id === 1);
              //   setCurrentStepData(step1);
              //   setCurrentScreen(step1.screens[0]);
              //   setCurrentProgress(0);
              // }}
              onAddTraveler={async () => {
                await startNewDraft();
                setFlowMode('adding');
                const d = await getDraft();
                setDraft(d);
                const step1 = applicationConfig?.steps.find(s => s.id === 1);
                if (!step1) return;
                setCurrentStepData(step1);
                setCurrentScreen(step1.screens[0]); // passport-upload
                setCurrentProgress(0);
              }}
              onEditTraveler={handleEditTraveler}
            />

          );
        }

        // For passport review specifically
        if (currentScreen.id === 'passport-review') {
          // ✅ Get default values from mock data for pre-filling
          const mockDefaults: Record<string, any> = {};
          if (currentScreen.fields) {
            currentScreen.fields.forEach(field => {
              if (field.defaultValue) {
                mockDefaults[field.id] = field.defaultValue;
              }
            });
          }

          // ✅ Merge draft with mock defaults (draft takes precedence if exists)
          // If draft is null (first time), use mock defaults
          const initialPassportData = draft?.passport || {};
          const mergedInitialValues = {
            ...(draft || {}),
            passport: {
              fullName: initialPassportData.fullName || mockDefaults.fullName || '',
              nationality: initialPassportData.nationality || mockDefaults.nationality || '',
              passportNumber: initialPassportData.passportNumber || mockDefaults.passportNumber || '',
              passportExpiry: initialPassportData.passportExpiry || mockDefaults.passportExpiry || '',
              dateOfBirth: initialPassportData.dateOfBirth || mockDefaults.dateOfBirth || '',
              // Preserve passport file if it exists
              ...(initialPassportData.passportFileUri && {
                passportFileUri: initialPassportData.passportFileUri,
                passportFileName: initialPassportData.passportFileName,
                fileType: initialPassportData.fileType,
              }),
            }
          };

          return (
            <ReviewPassportStep
              initialValues={mergedInitialValues}
              onFieldChange={async (id, v) => {
                // ✅ Ensure draft exists before updating
                let currentDraft = draft;
                if (!currentDraft) {
                  // ✅ In normal flow, associate draft with first traveler (Harsh Chaudhari)
                  if (flowMode === 'normal') {
                    const travelersList = await getTravelers();
                    const firstTraveler = travelersList[0];
                    if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                      // Create draft in edit mode for first traveler
                      currentDraft = await startEditDraft(0);
                    } else {
                      currentDraft = await startNewDraft();
                    }
                  } else {
                    currentDraft = await startNewDraft();
                  }
                  setDraft(currentDraft);
                }

                // ✅ If updating fullName, also update the draft name field
                const updateData: any = { passport: { [id]: v } };
                if (id === 'fullName' && v) {
                  updateData.name = v; // ✅ Update name when fullName changes
                }

                await updateDraft(updateData);
                // ✅ Don't update draft state immediately - let user continue typing
                // The draft will be read on next navigation or screen change
              }}
              onFileChange={async (id, file) => {
                let currentDraft = draft;
                if (!currentDraft) {
                  // ✅ In normal flow, associate draft with first traveler (Harsh Chaudhari)
                  if (flowMode === 'normal') {
                    const travelersList = await getTravelers();
                    const firstTraveler = travelersList[0];
                    if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                      currentDraft = await startEditDraft(0);
                    } else {
                      currentDraft = await startNewDraft();
                    }
                  } else {
                    currentDraft = await startNewDraft();
                  }
                  setDraft(currentDraft);
                }
                await updateDraft({ passport: { [id]: file } });
              }}
              onFieldUpdate={async (id: any, value: any) => {
                let currentDraft = draft;
                if (!currentDraft) {
                  // ✅ In normal flow, associate draft with first traveler (Harsh Chaudhari)
                  if (flowMode === 'normal') {
                    const travelersList = await getTravelers();
                    const firstTraveler = travelersList[0];
                    if (firstTraveler && firstTraveler.name === 'Harsh Chaudhari') {
                      currentDraft = await startEditDraft(0);
                    } else {
                      currentDraft = await startNewDraft();
                    }
                  } else {
                    currentDraft = await startNewDraft();
                  }
                  setDraft(currentDraft);
                }
                await updateDraft({ passport: { [id]: value } });
                // ✅ Don't update draft state immediately to prevent re-render loops
              }}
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

      {/* <View style={styles.footerContainer}>
        <ApplicationFooter
          onNextPress={handleNextPress}
          isNextEnabled={isNextEnabled}
          nextButtonText="Next"
        />
      </View> */}
      {currentScreen.id !== "application-review" ? (
        <View style={styles.footerContainer}>
          {/* ✅ Show special footer when editing traveler */}
          {flowMode === 'editing' ? (
            <View style={styles.editFooterContainer}>
              <TouchableOpacity
                style={styles.nextButtonEdit}
                onPress={handleNextPress}
                disabled={!isNextEnabled}
              >
                <Text style={styles.nextButtonEditText}>{t("Next")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.skipToPaymentButton}
                onPress={async () => {
                  // ✅ Skip to payment - go directly to ApplicationReviewStep
                  await commitDraft();
                  const list = await getTravelers();
                  setTravelers(list);
                  setFlowMode('normal');

                  const reviewStep = applicationConfig?.steps.find(s => s.id === 4);
                  if (reviewStep) {
                    setCurrentStepData(reviewStep);
                    setCurrentScreen(reviewStep.screens[0]); // application-review screen
                    setCurrentProgress(100);
                  }
                  handleShowToast('Traveler updated successfully', 'success');
                }}
              >
                <Text style={styles.skipToPaymentButtonText}>{t("Skip to payment")}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ApplicationFooter
              onNextPress={handleNextPress}
              isNextEnabled={isNextEnabled}
              nextButtonText="Next"
            />
          )}
        </View>
      ) : (
        <View style={styles.reviewFooterContainer}>
          {/* ✅ Calculate dynamic payment based on travelers */}
          {(() => {
            const dynamicPayment = calculateDynamicPayment(travelers);
            return (
              <>
                <View style={styles.fareRow}>
                  <Text style={styles.fareLabel}>{t("Total fare")}</Text>
                  <Text style={styles.fareValue}>
                    {dynamicPayment.currency}
                    {dynamicPayment.totalFare}
                  </Text>
                </View>

                <TouchableOpacity onPress={() => setIsFareModalVisible(true)}>
                  <Text style={styles.breakupLink}>{t("view breakup")}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.payButton}>
                  <Text style={styles.payButtonText}>{t("Proceed to payment")}</Text>
                </TouchableOpacity>
              </>
            );
          })()}
        </View>
      )}




      {/* Terms and Conditions Modal */}
      <Modal
        visible={isTermsModalVisible}
        transparent
        animationType="none"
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
                {t("i_have_read_&_accept_the")}{' '}
                <Text style={styles.modalLinkText}>{t("privacy_policy")}</Text> {t("&")}{' '}
                <Text style={styles.modalLinkText}>{t("terms_conditions")}</Text>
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

      <FareBreakupModal
        visible={isFareModalVisible}
        onClose={() => setIsFareModalVisible(false)}
        payment={
          currentScreen?.id === 'application-review'
            ? calculateDynamicPayment(travelers)
            : currentScreen?.payment
        }
        travelers={currentScreen?.id === 'application-review' ? travelers : undefined}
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
  reviewFooterContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(20),
    borderTopWidth: 1,
    borderTopColor: "#E6F2FF",
  },

  fareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    // marginBottom: ScaleFont(5),
  },
  fareLabel: {
    fontSize: ScaleFont(14),
    color: "#707478",
    fontFamily: Fonts.PoppinsRegular,
  },
  fareValue: {
    fontSize: ScaleFont(20),
    color: "#00366B",
    fontFamily: Fonts.PoppinsSemiBold,
  },
  breakupLink: {
    fontSize: ScaleFont(12),
    color: "#0080FF",
    textAlign: "right",
    marginBottom: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },
  payButton: {
    backgroundColor: "#0087FA",
    borderWidth: ScaleFont(1),
    borderColor: "#0087FA",
    paddingVertical: ScaleFont(14),
    borderRadius: ScaleFont(10),
    alignItems: "center",
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: "#0868cf",
    marginBottom: ScaleFont(30),

  },
  payButtonText: {
    fontSize: ScaleFont(14),
    color: "#FFF",
    fontFamily: Fonts.PoppinsMedium,
  },
  // ✅ Edit mode footer styles
  editFooterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: ScaleFont(40),
    paddingHorizontal: ScaleFont(15)
  },
  nextButtonEdit: {
    flex: 1,
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: ScaleFont(1),
    borderColor: '#BDBFC1',
    marginRight: ScaleFont(6),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: "#BDBFC1",
  },
  nextButtonEditText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  skipToPaymentButton: {
    flex: 1,
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: "#0087FA",
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0087FA',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cf',
    marginLeft: ScaleFont(6),
  },
  skipToPaymentButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
  },

});
