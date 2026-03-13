import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Animated,
  Modal,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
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
import InsuranceStep from '../components/application/steps/InsuranceStep';
import TravelDetailsStep from '../components/application/steps/TravelDetailsStep';
import FareBreakupModal from '../components/application/applicationComponents/FareBreakupModal';
import ApplicationDetailsReviewModal from '../components/application/applicationComponents/ApplicationDetailsReviewModal';
import DeleteTravelerModal from '../components/application/applicationComponents/DeleteTravelerModal';
import { RootStackParamList } from '../navigations/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation, useFocusEffect, CommonActions } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// traveler draft + storage utils
import {
  getTravelers,
  setTravelers as setTravelersStorage,
  seedFromMockIfEmpty,
  startNewDraft,
  updateDraft,
  commitDraft,
  getDraft,
  Traveler,
  startEditDraft,
  clearDraft,
} from '../utils/travelers';
import { useTranslation } from 'react-i18next';
import { getLoginStatus } from '../utils/loginStorage';
import { Images } from '../assets/images';
import { AppColors } from '../common/Colors';
import { trackEvent } from '../analytics/tracker';
import { EventConstants } from '../common/EventsConstant';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ApplicationScreen'>;

const ApplicationScreen = ({route}: any) => {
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
  const [screenFormData, setScreenFormData] = useState<
    Record<string, Record<string, any>>
  >({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [totalCompletedFields, setTotalCompletedFields] = useState(0);

  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [flowMode, setFlowMode] = useState<'normal' | 'adding' | 'editing'>('normal'); // 👈 identifies add-traveler flow
  const [sectionEditStepId, setSectionEditStepId] = useState<number | null>(null);
  const [draft, setDraft] = useState<any>(null);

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
  const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'success',
  );
  const [isAccepted, setIsAccepted] = useState(false);
  
  const [selectedTravelerPreview, setSelectedTravelerPreview] = useState<Traveler | null>(null);
  const [selectedTravelerToDelete, setSelectedTravelerToDelete] = useState<Traveler | null>(null);
  const [selectedTravelerDeleteIndex, setSelectedTravelerDeleteIndex] = useState<number | null>(null);

  // Animation values for collapsible header
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const headerTranslateY = useRef(new Animated.Value(0)).current;

  const getApplicationReviewTarget = useCallback((step: ApplicationStep) => {
    const index = step.screens.findIndex(s => s.id === 'application-review');
    return {
      screen: index >= 0 ? step.screens[index] : step.screens[0],
      index: index >= 0 ? index : 0,
    };
  }, []);

  const handleShowToast = useCallback((
    message: string,
    type: 'success' | 'error' | 'info',
  ) => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }, []);

  const applyFormDataToScreen = useCallback(
    (screenId: string | null, data: Record<string, any>) => {
      const snapshot = { ...data };
      setFormData(snapshot);
      if (screenId) {
        setScreenFormData(prev => ({
          ...prev,
          [screenId]: snapshot,
        }));
      }
    },
    [],
  );

  const clearCachedScreens = useCallback((screenIds: string[]) => {
    if (!screenIds.length) return;
    setScreenFormData(prev => {
      const next = { ...prev };
      screenIds.forEach(id => {
        delete next[id];
      });
      return next;
    });
  }, []);

  const buildInitialFormDataForScreen = useCallback(
    async (screen: ScreenConfig | null, existingDraft?: any) => {
      const initialData: Record<string, any> = {};
      if (!screen) {
        return initialData;
      }

      const cached = screenFormData[screen.id];
      if (cached) {
        return { ...cached };
      }

      screen.fields?.forEach(field => {
        if (field.defaultValue) {
          initialData[field.id] = field.defaultValue;
        }
      });

      const draftData = existingDraft ?? (await getDraft());
      if (!draftData) {
        return initialData;
      }

      const mergeDocuments = (documents: any) => {
        const fieldIds =
          screen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) ||
          [];

        fieldIds.forEach(fieldId => {
          const docValue = documents[fieldId];
          if (!docValue) return;

          if (typeof docValue === 'string' && docValue.trim() !== '') {
            initialData[fieldId] = {
              uri: docValue,
              name: fieldId,
              type: docValue.includes('.pdf') ? 'pdf' : 'image',
            };
          } else if (
            typeof docValue === 'object' &&
            docValue !== null &&
            (docValue.uri || (docValue.name && docValue.type))
          ) {
            initialData[fieldId] = docValue;
          }
        });

        if (!initialData['passport-photo'] && documents.passportPhotoUri) {
          const value = documents.passportPhotoUri;
          if (typeof value === 'string' && value.trim() !== '') {
            initialData['passport-photo'] = {
              uri: value,
              name: 'passport-photo',
              type: value.includes('.pdf') ? 'pdf' : 'image',
            };
          } else if (typeof value === 'object' && value !== null) {
            initialData['passport-photo'] = value;
          }
        }

        if (!initialData['bank-statement'] && documents.bankStatementUri) {
          const value = documents.bankStatementUri;
          if (typeof value === 'string' && value.trim() !== '') {
            initialData['bank-statement'] = {
              uri: value,
              name: 'bank-statement',
              type: value.includes('.pdf') ? 'pdf' : 'image',
            };
          } else if (typeof value === 'object' && value !== null) {
            initialData['bank-statement'] = value;
          }
        }

        Object.keys(documents).forEach(key => {
          if (
            initialData[key] ||
            key === 'passportPhotoUri' ||
            key === 'bankStatementUri'
          ) {
            return;
          }

          const value = documents[key];
          if (value === undefined || value === null) return;

          if (fieldIds.includes(key)) {
            if (typeof value === 'string' && value.trim() !== '') {
              initialData[key] = {
                uri: value,
                name: key,
                type: value.includes('.pdf') ? 'pdf' : 'image',
              };
            } else if (
              typeof value === 'object' &&
              value !== null &&
              (value.uri || (value.name && value.type))
            ) {
              initialData[key] = value;
            }
          }
        });
      };

      switch (screen.id) {
        case 'passport-review':
          if (draftData.passport) {
            const passport = draftData.passport;
            if (passport.fullName) initialData.fullName = passport.fullName;
            if (passport.nationality)
              initialData.nationality = passport.nationality;
            if (passport.passportNumber)
              initialData.passportNumber = passport.passportNumber;
            if (passport.passportExpiry)
              initialData.passportExpiry = passport.passportExpiry;
            if (passport.dateOfBirth)
              initialData.dateOfBirth = passport.dateOfBirth;
          }
          break;
        case 'travel-details-list':
          if (
            draftData.travelDetails &&
            typeof draftData.travelDetails === 'object' &&
            !Array.isArray(draftData.travelDetails)
          ) {
            const td: any = draftData.travelDetails;
            initialData.travelDetails = td;
            if (td.travelDate) initialData.travelDate = td.travelDate;
            if (td.reasonOfTravel)
              initialData.reasonOfTravel = td.reasonOfTravel;
            if (td.countriesToBeVisited)
              initialData.countriesToBeVisited = td.countriesToBeVisited;
            if (td.travelledInternationally)
              initialData.travelledInternationally = td.travelledInternationally;
            if (td.itineraryDetails)
              initialData.itineraryDetails = td.itineraryDetails;
            if (td.saveForFuture !== undefined)
              initialData.saveForFuture = td.saveForFuture;
          }
          break;
        case 'personal-details':
          if (draftData.personal) {
            const personal = draftData.personal;
            if (personal.email) {
              initialData['email'] = personal.email;
            }
            if (personal.emiratesIdUri) {
              const value = personal.emiratesIdUri;
              if (typeof value === 'string' && value.trim() !== '') {
                initialData['id-photo'] = {
                  uri: value,
                  name: 'id-photo',
                  type: value.includes('.pdf') ? 'pdf' : 'image',
                };
              } else if (typeof value === 'object' && value !== null) {
                initialData['id-photo'] = value;
              }
            }

            Object.keys(personal).forEach(key => {
              if (key === 'email' || key === 'emiratesIdUri') return;
              const value = personal[key];
              if (value === undefined || value === null) return;

              if (typeof value === 'string' && value.trim() !== '') {
                initialData[key] = value;
              } else if (typeof value === 'object') {
                initialData[key] = value;
              }
            });
          }
          break;
        case 'documents-upload':
          if (draftData.documents) {
            mergeDocuments(draftData.documents);
          }
          break;
        case 'passport-upload':
          if (draftData.passport) {
            const passport = draftData.passport;
            const passportFileFieldId =
              screen.fields?.find(f => f.fieldType === 'file')?.id ||
              'passport-file';

            const fileValue =
              passport[passportFileFieldId] || passport.passportFileUri;
            if (fileValue) {
              if (typeof fileValue === 'string' && fileValue.trim() !== '') {
                initialData[passportFileFieldId] = {
                  uri: fileValue,
                  name: passport.passportFileName || 'passport',
                  type: passport.fileType || 'image',
                };
              } else if (typeof fileValue === 'object' && fileValue !== null) {
                initialData[passportFileFieldId] = fileValue;
              }
            }
          }
          break;
        default:
          if (draftData[screen.id]) {
            Object.assign(initialData, draftData[screen.id]);
          }
          break;
      }

      return initialData;
    },
    [screenFormData],
  );

  useEffect(() => {
    const load = async () => {
      try {
        const value = await AsyncStorage.getItem('termsAccepted');
        setIsAccepted(value === 'true');
      } catch (e) {
        console.warn("Failed to load terms acceptance", e);
      } finally {
      }
    };
    load();
  }, []);

  // Load application configuration
  const loadApplicationConfig = useCallback(async () => {
    try {
      setIsLoading(true);

      // ✅ FIRST: Check if step1Completed exists in AsyncStorage (before any clearing logic)
      let step1CompletedExists = false;
      try {
        step1CompletedExists = (await AsyncStorage.getItem('step1Completed')) === 'true';
      } catch (error) {
        // Ignore errors
      }

      // ✅ Check if we're coming from login screen (to preserve step1Completed)
      // Use both navigation state AND the goingToLogin flag for reliability
      const state = navigation.getState();
      let isComingFromLogin = false;
      let goingToLoginFlag = false;

      // Check the goingToLogin flag first (most reliable)
      try {
        goingToLoginFlag = (await AsyncStorage.getItem('goingToLogin')) === 'true';
      } catch (error) {
        // Ignore errors
      }

      if (state?.routes) {
        // Check ALL routes in the stack, not just the previous one
        // This is more reliable as navigation might go through multiple screens
        const loginScreenNames = ['VerificationScreen', 'OTPVerificationScreen', 'LoginDetails', 'LoginMainScreen'];

        // Check if any route before current index is a login screen
        for (let i = 0; i < state.index && i < state.routes.length; i++) {
          const route = state.routes[i];
          if (loginScreenNames.includes(route.name)) {
            isComingFromLogin = true;
            break;
          }
        }

        // Also check the previous route directly (most common case)
        if (!isComingFromLogin && state.index > 0) {
          const previousRoute = state.routes[state.index - 1];
          if (loginScreenNames.includes(previousRoute.name)) {
            isComingFromLogin = true;
          }
        }
      }

      // ✅ Combine both checks: if goingToLogin flag exists OR navigation state shows login, we're coming from login
      const isReturningFromLogin = goingToLoginFlag || isComingFromLogin;

      // Check if user previously reached review screen
      let reachedReviewScreen = false;
      try {
        reachedReviewScreen = (await AsyncStorage.getItem('reachedReviewScreen')) === 'true';
      } catch (error) {
        // Ignore errors
      }

      const config = await ApplicationService.getApplicationConfig(t);
      let forcedStep: ApplicationStep | null = null;
      // Get country name from navigation state (previous route - CountryScreen)


      try {
        const state = navigation.getState();
        if (state?.routes) {
          // Look for CountryScreen in the navigation stack
          for (let i = state.routes.length - 1; i >= 0; i--) {
            const route = state.routes[i];
            if (route.name === 'CountryScreen' && (route.params as any)?.selectedCountry) {
              const selectedCountry = (route.params as any).selectedCountry;
              if (selectedCountry?.nationality) {
                config.countryName = selectedCountry.nationality;
                // Also store it in AsyncStorage for future use
                await AsyncStorage.setItem('selectedCountryName', selectedCountry.name);
                break;
              }
            }
          }

          // Fallback: Get country name from AsyncStorage if not found in navigation state
          if (config.countryName === 'France') {
            const storedCountryName = await AsyncStorage.getItem('selectedCountryName');
            if (storedCountryName) {
              config.countryName = storedCountryName;
            }
          }
        }
      } catch (error) {
        // Ignore errors, use default from config
      }



      // Always sort by stepNumber before using
      config.steps = [...config.steps].sort(
        (a, b) => a.stepNumber - b.stepNumber,
      );

      // If we just committed an added traveler, jump straight to review once and consume the flag
      try {
        const addingJustCommitted = (await AsyncStorage.getItem('addingJustCommitted')) === 'true';
        if (addingJustCommitted) {
          await AsyncStorage.removeItem('addingJustCommitted');
          const reviewStep = config.steps.find(s => s.id === 6);
          if (reviewStep) {
            const target = getApplicationReviewTarget(reviewStep);
            setApplicationConfig(config);
            setCurrentStepData(reviewStep);
            reviewStep.currentScreenIndex = target.index;
            setCurrentScreen(target.screen);
            setCurrentProgress(100);
            setScreenFormData({});
            setFormData({});
            setFormErrors({});
            setIsLoading(false);
            return; // prevent step-1 auto-initialization loop
          }
        }
      } catch { }

      // Logic for handling return from login:
      // 1. If returning from login after passport-review → return to passport-review screen (don't mark step 1 as completed)
      // 2. If user reached review screen and NOT returning from login → clear step1Completed (start fresh from step 1)
      // 3. If NOT returning from login → clear step1Completed (start fresh from step 1)
      // 4. If editing/adding mode → preserve step1Completed if it exists

      // Check which screen we were on when navigating to login
      let loginFromScreen = null;
      try {
        loginFromScreen = await AsyncStorage.getItem('loginFromScreen');
      } catch (error) {
        // Ignore errors
      }

      if (flowMode === 'normal') {
        if (isReturningFromLogin) {
          // Clear the goingToLogin flag since we've detected the return
          try {
            await AsyncStorage.removeItem('goingToLogin');
          } catch (error) {
            // Ignore errors
          }

          // Determine if login was successfully completed when coming back from passport-review
          let loggedInAfterPassportReview = false;
          if (loginFromScreen === 'passport-review') {
            try {
              loggedInAfterPassportReview = await getLoginStatus();
            } catch (error) {
              loggedInAfterPassportReview = false;
            }
          }

          // If we were on passport-review, decide whether to advance to next step based on login status
          if (loginFromScreen === 'passport-review') {
            try {
              await AsyncStorage.removeItem('loginFromScreen');
            } catch (error) {
              // Ignore errors
            }

            const step1 = config.steps.find(s => s.id === 1);
            if (step1) {
              if (loggedInAfterPassportReview) {
                step1.isCompleted = true;
                step1.progressPercentage = 100;
                step1CompletedExists = true;
                try {
                  await AsyncStorage.setItem('step1Completed', 'true');
                } catch (error) {
                  // Ignore errors
                }
              } else {
                step1.isCompleted = false;
                step1.progressPercentage = 0;
                try {
                  await AsyncStorage.removeItem('step1Completed');
                } catch (error) {
                  // Ignore errors
                }
              }
            }
          }
          // Fallback: if step1Completed exists, continue from step 2
          else if (step1CompletedExists) {
            try {
              await AsyncStorage.removeItem('loginFromScreen');
              await AsyncStorage.removeItem('reachedReviewScreen');
            } catch (error) {
              // Ignore errors
            }
            const step1 = config.steps.find(s => s.id === 1);
            if (step1) {
              step1.isCompleted = true;
              step1.progressPercentage = 100;
            }
          }
        } else {
          // NOT returning from login: clear step1Completed to start fresh from step 1
          // This handles:
          // - New application start
          // - Returning after reaching review screen
          // - Any other navigation that's not from login
          try {
            await AsyncStorage.removeItem('step1Completed');
            await AsyncStorage.removeItem('step1FormData');
            await AsyncStorage.removeItem('goingToLogin'); // Clear flag if it exists
            await AsyncStorage.removeItem('loginFromScreen'); // Clear flag if it exists
            // Clear review screen flag if it exists
            if (reachedReviewScreen) {
              await AsyncStorage.removeItem('reachedReviewScreen');
            }
          } catch (error) {
            // Ignore errors
          }
          // Ensure step 1 is not marked as completed
          const step1 = config.steps.find(s => s.id === 1);
          if (step1) {
            step1.isCompleted = false;
            step1.progressPercentage = 0;
          }
        }
      } else {
        const step1 = config.steps.find(s => s.id === 1);
        if (flowMode === 'adding') {
          if (step1) {
            step1.isCompleted = false;
            step1.progressPercentage = 0;
            step1.currentScreenIndex = 0;
            forcedStep = step1;
          }
          try {
            await AsyncStorage.removeItem('step1Completed');
          } catch (error) {
            // Ignore errors
          }
          step1CompletedExists = false;
        } else if (flowMode === 'editing') {
          if (step1) {
            step1.isCompleted = false;
            step1.progressPercentage = Math.min(step1.progressPercentage ?? 0, 100);
            step1.currentScreenIndex = 0;
            forcedStep = step1;
          }
          step1CompletedExists = false;
        } else if (step1CompletedExists && step1) {
          step1.isCompleted = true;
          step1.progressPercentage = 100;
        }
      }

      // Draft resume: if draftId passed, always jump to review (last) step
      if (route?.params?.draftId) {
        const reviewStep =
          config.steps.find(s => s.id === 6) || config.steps[config.steps.length - 1];
        if (reviewStep) {
          forcedStep = reviewStep;
          const target = getApplicationReviewTarget(reviewStep);
          reviewStep.currentScreenIndex = target.index;
        }
      }

      // Pick the first available step based on stepNumber
      let currentStep =
        forcedStep ||
        config.steps.find(step => step.isAvailable && !step.isCompleted) ||
        config.steps[0];

      // Special handling: Only stick to step 1 when returning from login without completing verification
      if (
        isReturningFromLogin &&
        loginFromScreen === 'passport-review' &&
        currentStep.id === 1 &&
        !step1CompletedExists
      ) {
        currentStep = config.steps.find(s => s.id === 1) || currentStep;
      }

      setApplicationConfig(config);
      setCurrentStepData(currentStep);

      // Seed travelers from mock for first load
      const reviewScreen = config.steps
        .find(s => s.id === 6)?.screens
        .find(sc => sc.id === 'application-review');

      await seedFromMockIfEmpty(reviewScreen?.travelers ?? []);
      const allTravelers = await getTravelers();
      // Filter out Ayisha traveler - only keep Harsh Chaudhari and others
      const filteredTravelers = allTravelers.filter(t => t.name !== 'Ayisha');
      // If Ayisha was found and filtered out, save the updated list
      if (filteredTravelers.length !== allTravelers.length) {
        await setTravelers(filteredTravelers);
      }
      setTravelers(filteredTravelers);


      if (currentStep) {
        // Special handling: If returning from login after passport-review, go to passport-review screen
        // BUT: Only if user actually completed login. If they clicked back without completing, stay on passport-review
        let screen = ApplicationService.getCurrentScreen(currentStep);

        // Special handling: If in editing mode and on step 1, start from passport-upload screen
        if (flowMode === 'editing' && currentStep.id === 1) {
          const step1 = config.steps.find(s => s.id === 1);
          if (step1) {
            const passportUploadScreen =
              step1.screens.find(s => s.id === 'passport-upload') ||
              step1.screens[0];
            if (passportUploadScreen) {
              screen = passportUploadScreen;
              step1.currentScreenIndex = step1.screens.findIndex(
                s => s.id === passportUploadScreen.id,
              );
            }
          }
        }

        if (
          isReturningFromLogin &&
          loginFromScreen === 'passport-review' &&
          currentStep.id === 1 &&
          !step1CompletedExists
        ) {
          // Check if user actually completed login (is logged in)
          // If not logged in, they clicked back, so stay on passport-review
          try {
            const isLoggedIn = await getLoginStatus();
            if (isLoggedIn) {
              // User completed login - go to passport-review screen
              const step1 = config.steps.find(s => s.id === 1);
              if (step1) {
                const passportReviewScreen = step1.screens.find(s => s.id === 'passport-review');
                if (passportReviewScreen) {
                  screen = passportReviewScreen;
                }
              }
            } else {
              // User clicked back without completing login - stay on passport-review
              const step1 = config.steps.find(s => s.id === 1);
              if (step1) {
                const passportReviewScreen = step1.screens.find(s => s.id === 'passport-review');
                if (passportReviewScreen) {
                  screen = passportReviewScreen;
                }
              }
              // Clear the login flags since user didn't complete login
              try {
                await AsyncStorage.removeItem('goingToLogin');
                await AsyncStorage.removeItem('loginFromScreen');
              } catch (error) {
                // Ignore errors
              }
            }
          } catch (error) {
            // If error checking login status, default to passport-review (safer)
            const step1 = config.steps.find(s => s.id === 1);
            if (step1) {
              const passportReviewScreen = step1.screens.find(s => s.id === 'passport-review');
              if (passportReviewScreen) {
                screen = passportReviewScreen;
              }
            }
          }
        }
          setCurrentScreen(screen);

          // Initialize form data with default values AND draft data
          const initialData: Record<string, any> = {};

        // First, get default values from screen fields
        if (screen?.fields) {
          screen.fields.forEach(field => {
            if (field.defaultValue) {
              initialData[field.id] = field.defaultValue;
            }
          });
        }

        // Then, merge with draft data if it exists
        const currentDraft = await getDraft();
        if (currentDraft && screen) {
          // For passport-review screen, check draft.passport
          if (screen.id === 'passport-review' && currentDraft.passport) {
            const passport = currentDraft.passport;
            if (passport.fullName) initialData.fullName = passport.fullName;
            if (passport.nationality) initialData.nationality = passport.nationality;
            if (passport.passportNumber) initialData.passportNumber = passport.passportNumber;
            if (passport.passportExpiry) initialData.passportExpiry = passport.passportExpiry;
            if (passport.dateOfBirth) initialData.dateOfBirth = passport.dateOfBirth;
          }
          // For personal-details screen, check draft.personal
          else if (screen.id === 'personal-details' && currentDraft.personal) {
            const personal = currentDraft.personal;

            // Map draft fields to screen field IDs
            // Screen field 'email' → draft.personal.email
            if (personal.email) {
              initialData['email'] = personal.email;
            }

            // Screen field 'id-photo' → draft.personal.emiratesIdUri
            if (personal.emiratesIdUri) {
              const uriValue = personal.emiratesIdUri;
              // Convert string URI to file object if needed
              if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                initialData['id-photo'] = {
                  uri: uriValue,
                  name: 'id-photo',
                  type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                };
              } else if (typeof uriValue === 'object' && uriValue !== null) {
                // Already a file object
                initialData['id-photo'] = uriValue;
              }
            }

            // Also check for any other fields that might be stored with screen field IDs
            Object.keys(personal).forEach(key => {
              // Skip fields we've already handled
              if (key === 'email' || key === 'emiratesIdUri') return;

              const value = (personal as any)[key];
              if (value !== undefined && value !== null) {
                if (typeof value === 'string' && value.trim() !== '') {
                  initialData[key] = value;
                } else if (typeof value === 'object') {
                  // File object - store as-is (for progress calculation)
                  initialData[key] = value;
                }
              }
            });
          }
          // For documents-upload screen, check draft.documents
          else if (screen.id === 'documents-upload') {
            if (currentDraft?.documents) {
              const documents = currentDraft.documents;

              // FIRST: Check if documents are stored with screen field IDs directly (new format)
              const fieldIds = screen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) || [];

              fieldIds.forEach(fieldId => {
                const docValue = (documents as any)[fieldId];

                if (docValue) {
                  const value = docValue;

                  if (typeof value === 'string' && value.trim() !== '') {
                    initialData[fieldId] = {
                      uri: value,
                      name: fieldId,
                      type: value.includes('.pdf') ? 'pdf' : 'image'
                    };
                  } else if (typeof value === 'object' && value !== null) {
                    if (value.uri || (value.name && value.type)) {
                      initialData[fieldId] = value;
                    }
                  }
                }
              });

              // SECOND: Fallback to old format (URI properties)
              if (!initialData['passport-photo'] && documents.passportPhotoUri) {
                const uriValue = documents.passportPhotoUri;
                if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                  initialData['passport-photo'] = {
                    uri: uriValue,
                    name: 'passport-photo',
                    type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                  };
                } else if (typeof uriValue === 'object' && uriValue !== null) {
                  initialData['passport-photo'] = uriValue;
                }
              }

              if (!initialData['bank-statement'] && documents.bankStatementUri) {
                const uriValue = documents.bankStatementUri;
                if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                  initialData['bank-statement'] = {
                    uri: uriValue,
                    name: 'bank-statement',
                    type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                  };
                } else if (typeof uriValue === 'object' && uriValue !== null) {
                  initialData['bank-statement'] = uriValue;
                }
              }

              // THIRD: Check ALL keys in documents object
              Object.keys(documents).forEach(key => {
                if (initialData[key] || key === 'passportPhotoUri' || key === 'bankStatementUri') return;

                const value = (documents as any)[key];
                if (value !== undefined && value !== null && fieldIds.includes(key)) {
                  if (typeof value === 'string' && value.trim() !== '') {
                    initialData[key] = {
                      uri: value,
                      name: key,
                      type: value.includes('.pdf') ? 'pdf' : 'image'
                    };
                  } else if (typeof value === 'object' && value !== null && (value.uri || (value.name && value.type))) {
                    initialData[key] = value;
                  }
                }
              });
            }
          }
          // For passport-upload screen, check draft.passport for passport file
          else if (screen.id === 'passport-upload' && currentDraft.passport) {
            // Check for passport file in draft
            const passport = currentDraft.passport;
            const passportFileFieldId = screen.fields?.find(f => f.fieldType === 'file')?.id || 'passport-file';

            // Check both field ID (new format) and passportFileUri (old format)
            const fileValue = (passport as any)[passportFileFieldId] || passport.passportFileUri;

            if (fileValue) {
              if (typeof fileValue === 'string' && fileValue.trim() !== '') {
                initialData[passportFileFieldId] = {
                  uri: fileValue,
                  name: (passport as any).passportFileName || 'passport',
                  type: (passport as any).fileType || 'image'
                };
              } else if (typeof fileValue === 'object' && fileValue !== null) {
                // Already a file object
                initialData[passportFileFieldId] = fileValue;
              }
            }
          }
        }

        applyFormDataToScreen(screen?.id ?? null, initialData);

        // Calculate initial progress based on required fields
        if (screen) {
          const initialProgress = ApplicationService.calculateStepProgress(
            screen,
            initialData,
          );
          setCurrentProgress(initialProgress);
        } else {
          setCurrentProgress(0);
        }
      }
    } catch (error) {
      handleShowToast(t('failed_to_load_application'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [handleShowToast, flowMode, navigation, getApplicationReviewTarget]);

  // Load on mount
  useEffect(() => {
    loadApplicationConfig();
  }, [loadApplicationConfig]);

  // Reload when screen comes into focus (e.g., returning from verification)
  useFocusEffect(
    useCallback(() => {
      loadApplicationConfig();
    }, [loadApplicationConfig])
  );

  // Show terms modal only on step 1, first screen (passport-upload)
  useEffect(() => {
    if (currentStepData && currentScreen) {
      // Only show modal on step 1, first screen (passport-upload)
      const shouldShowModal =
        currentStepData.stepNumber === 1 &&
        currentScreen.id === 'passport-upload' &&
        !isTermsAccepted;

      setIsTermsModalVisible(shouldShowModal);
    } else {
      setIsTermsModalVisible(false);
    }
  }, [currentStepData, currentScreen]);

  // Set flag when user reaches review screen (application-review)
  useEffect(() => {
    (async () => {
      if (currentScreen && currentScreen.id === 'application-review' && flowMode === 'normal') {
        try {
          await AsyncStorage.setItem('reachedReviewScreen', 'true');
        } catch (error) {
          // Ignore errors
        }
      }
    })();
  }, [currentScreen, flowMode]);


  // Calculate progress based on required fields only whenever form data or screen changes
  useEffect(() => {
    if (currentScreen) {
      const requiredFields = currentScreen.fields?.filter(f => f.required) || [];

      const progress = ApplicationService.calculateStepProgress(
        currentScreen,
        formData,
      );

      setCurrentProgress(progress);

      // Also calculate completed fields count for display/other purposes
      if (currentScreen.fields) {
        const requiredFields = currentScreen.fields.filter(f => f.required);
        const completed = requiredFields.filter(field => {
          const value = formData[field.id];
          // For file fields, check if file is uploaded
          if (field.fieldType === 'file') {
            if (value) {
              if (typeof value === 'object' && (value.uri || value.passportFileUri || (value.name && value.type))) {
                return true;
              } else if (typeof value === 'string' && value.trim() !== '') {
                return true;
              }
            }
            return false;
          }
          // For other fields, check if value exists and not empty
          return value !== undefined && value !== null && value.toString().trim() !== '';
        }).length;
        setTotalCompletedFields(completed);
      }
    }
  }, [formData, currentScreen]);

  const handleBackPress = async () => {

    if (!applicationConfig || !currentStepData || !currentScreen) {
      // Fallback: navigate to Dashboard
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('DashBoard');
      }
      return;
    }

    // If opened from Drafts (draftId present), back should exit to Drafts screen
    if (route?.params?.draftId) {
      try {
        const state = navigation.getState();
        const previousRoute =
          state && state.index > 0 ? state.routes[state.index - 1] : undefined;

        if (previousRoute?.name === 'Drafts' && navigation.canGoBack()) {
          navigation.goBack();
        } else {
          // @ts-ignore - navigation type handled by stack
          navigation.navigate('Drafts');
        }
      } catch {
        // @ts-ignore - navigation type handled by stack
        navigation.navigate('Drafts');
      }
      return;
    }

    // Check if we're coming back from VerificationScreen (user clicked back without completing login)
    // If so, clear the login flags and ensure we stay on the correct screen (passport-review)
    const state = navigation.getState();
    if (state && state.index > 0) {
      const previousRoute = state.routes[state.index - 1];
      if (previousRoute.name === 'VerificationScreen') {
        // User clicked back from VerificationScreen - clear login flags and go back to the screen we came from
        let loginFromScreen = null;
        try {
          loginFromScreen = await AsyncStorage.getItem('loginFromScreen');
          await AsyncStorage.removeItem('goingToLogin');
          await AsyncStorage.removeItem('loginFromScreen');
        } catch (error) {
          // Ignore errors
        }

        // If we're on step 1, go back to passport-review (since that's where we navigate to verification from)
        if (currentStepData.stepNumber === 1 && loginFromScreen === 'passport-review') {
          const step1 = applicationConfig.steps.find(s => s.id === 1);
          if (step1) {
            const passportReviewScreen = step1.screens.find(s => s.id === 'passport-review');
            if (passportReviewScreen) {
              // Initialize form data for passport-review screen
              const initialData: Record<string, any> = {};

              // Get default values from screen fields
              passportReviewScreen.fields?.forEach(field => {
                if (field.defaultValue) {
                  initialData[field.id] = field.defaultValue;
                }
              });

              // Merge with draft data if it exists
              const currentDraft = await getDraft();
              if (currentDraft?.passport) {
                const passport = currentDraft.passport;
                if (passport.fullName) initialData.fullName = passport.fullName;
                if (passport.nationality) initialData.nationality = passport.nationality;
                if (passport.passportNumber) initialData.passportNumber = passport.passportNumber;
                if (passport.passportExpiry) initialData.passportExpiry = passport.passportExpiry;
                if (passport.dateOfBirth) initialData.dateOfBirth = passport.dateOfBirth;
              }

              setCurrentScreen(passportReviewScreen);
              applyFormDataToScreen(passportReviewScreen.id, initialData);
              setFormErrors({});

              // Calculate progress
              const progress = ApplicationService.calculateStepProgress(
                passportReviewScreen,
                initialData,
              );
              setCurrentProgress(progress);

              // Navigate back
              if (navigation.canGoBack()) {
                navigation.goBack();
              }
              return;
            }
          }
        }
      }
    } 

    const currentScreens = currentStepData.screens || [];
    const currentScreenIndex = currentScreens.findIndex(
      s => s.id === currentScreen.id,
    );

    if (
      sectionEditStepId &&
      currentStepData.id === sectionEditStepId &&
      currentScreenIndex <= 0
    ) {
      await returnToReviewFromSectionEdit(false);
      return;
    }

    // Check if there's a previous screen within the current step

    if (currentScreenIndex > 0) {
      // Go to previous screen within the same step
      const previousScreen = currentScreens[currentScreenIndex - 1];
      const draftData = await getDraft();
      const initialData = await buildInitialFormDataForScreen(
        previousScreen,
        draftData,
      );

      const updatedStep: ApplicationStep = {
        ...currentStepData,
        currentScreenIndex: currentScreenIndex - 1,
      };

      const stepInConfig = applicationConfig.steps.find(
        step => step.id === currentStepData.id,
      );
      if (stepInConfig) {
        stepInConfig.currentScreenIndex = Math.max(currentScreenIndex - 1, 0);
      }

      setCurrentStepData(updatedStep);
      setCurrentScreen(previousScreen);
      applyFormDataToScreen(previousScreen.id, initialData);
      setFormErrors({});

      const previousScreenProgress = ApplicationService.calculateStepProgress(
        previousScreen,
        initialData,
      );
      setCurrentProgress(previousScreenProgress);

      return;
    }

    // If no previous screen in step, try to navigate to previous step
    const sortedSteps = [...applicationConfig.steps].sort(
      (a, b) => a.stepNumber - b.stepNumber,
    );
    const currentStepIndex = sortedSteps.findIndex(
      step => step.id === currentStepData.id,
    );

    if (currentStepIndex > 0) {
      const previousStep = sortedSteps[currentStepIndex - 1];
      if (previousStep) {
        const targetScreenIndex =
          previousStep.currentScreenIndex ??
          Math.max(previousStep.screens.length - 1, 0);
        const targetScreen =
          previousStep.screens[targetScreenIndex] ||
          previousStep.screens[previousStep.screens.length - 1];

        if (targetScreen) {
          const draftData = await getDraft();
          const initialData = await buildInitialFormDataForScreen(
            targetScreen,
            draftData,
          );

          applicationConfig.currentStepId = previousStep.id;
          previousStep.currentScreenIndex = previousStep.screens.findIndex(
            s => s.id === targetScreen.id,
          );

          setCurrentStepData(previousStep);
          setCurrentScreen(targetScreen);
          applyFormDataToScreen(targetScreen.id, initialData);
          setFormErrors({});
          setTotalCompletedFields(0);

          const progress = ApplicationService.calculateStepProgress(
            targetScreen,
            initialData,
          );
          setCurrentProgress(progress);
          return;
        }
      }
    }

    // If no previous step or screen, check navigation stack
    // const state = navigation.getState();
    if (state) {
      const routes = state.routes;
      const currentIndex = state.index;

      // Check if previous screen in stack is a login screen
      if (currentIndex > 0) {
        const previousRoute = routes[currentIndex - 1];
        const loginScreenNames = ['VerificationScreen', 'OTPVerificationScreen', 'LoginDetails', 'LoginMainScreen'];

        if (loginScreenNames.includes(previousRoute.name)) {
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
    let nextData: Record<string, any> = {};
    setFormData(prevData => {
      // Get the field definition to understand its type
      const field = currentScreen?.fields?.find(f => f.id === fieldId);
      const updated = { ...prevData };

      // Handle file fields separately
      if (field && field.fieldType === 'file') {
        // For file fields: if value is null/undefined, delete the field
        // Otherwise, store the file object
        if (value === null || value === undefined) {
          delete updated[fieldId];
        } else {
          updated[fieldId] = value;
        }
        nextData = updated;
        return updated;
      }

      // For non-file fields: convert to string and handle empty values
      let fieldValue: string;
      if (value === null || value === undefined) {
        fieldValue = '';
      } else {
        fieldValue = String(value).trim();
      }

      // If field is cleared (empty string), delete it from formData for cleaner state
      // Progress calculation will treat missing fields as incomplete
      if (fieldValue === '') {
        delete updated[fieldId];
      } else {
        updated[fieldId] = fieldValue;
      }

      // Progress will be recalculated automatically in useEffect when formData changes
      nextData = updated;
      return updated;
    });

    if (currentScreen?.id) {
      const snapshot = { ...nextData };
      setScreenFormData(prev => ({
        ...prev,
        [currentScreen.id]: snapshot,
      }));
    }

    // Trigger saving/saved status
    triggerSaveStatus();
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

  // Helper function to trigger saving/saved status for any field change
  const triggerSaveStatus = async () => {
    try {
      setIsSaving(true);
      setIsSaved(false);

      // Simulate save operation
      await new Promise<void>(resolve => setTimeout(() => resolve(), 800));

      setIsSaving(false);
      setIsSaved(true);

      // Hide saved status after 2 seconds
      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    } catch (error) {
      setIsSaving(false);
      setIsSaved(false);
    }
  };

  const handleAutoSave = async (fieldId: string, value: any) => {
    if (!currentStepData || !currentScreen) return;

    try {
      setIsSaving(true);
      setIsSaved(false);

      // Update form data first
      let existingFormData = { ...formData };
      const nextData = { ...existingFormData, [fieldId]: value };
      setFormData(nextData);

      if (currentScreen?.id) {
        const snapshot = { ...nextData };
        setScreenFormData(prev => ({
          ...prev,
          [currentScreen.id]: snapshot,
        }));
      }

      // Save to backend
      await ApplicationService.saveScreenData(
        currentStepData.id,
        currentScreen.id,
        {
          [fieldId]: value,
        },
      );

      // Calculate progress based on current screen and updated form data
      const updatedFormData = { ...nextData };
      const progress = ApplicationService.calculateStepProgress(
        currentScreen,
        updatedFormData,
      );

      // Update step progress in backend
      await ApplicationService.updateStepFields(
        currentStepData.id,
        currentScreen.id,
        updatedFormData,
      );

      setCurrentProgress(progress);

      await new Promise<void>(resolve => setTimeout(() => resolve(), 800));
      setIsSaving(false);
      setIsSaved(true);

      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    } catch (error) {
      setIsSaving(false);
      setIsSaved(false);
    }
  };

  const returnToReviewFromSectionEdit = async (commitChanges: boolean) => {
    if (!applicationConfig) return;

    if (commitChanges) {
      try {
        await commitDraft();
        const list = await getTravelers();
        setTravelers(list);
      } catch (error) {
        handleShowToast('Unable to save changes. Please try again.', 'error');
      }
    }

    const reviewStep = applicationConfig.steps.find(s => s.id === 6);
    if (reviewStep) {
      const target = getApplicationReviewTarget(reviewStep);
      setCurrentStepData(reviewStep);
      reviewStep.currentScreenIndex = target.index;
      setCurrentScreen(target.screen);
      setCurrentProgress(100);
    }

    if (currentScreen?.id) {
      setScreenFormData(prev => {
        const next = { ...prev };
        delete next[currentScreen.id];
        return next;
      });
    }

    setFormData({});
    setFormErrors({});
    setSectionEditStepId(null);
    setSelectedTravelerPreview(null);
  };

  const handleEditSection = async (
    sectionName: 'insurance' | 'passport' | 'travel' | 'documents',
  ) => {
    if (!applicationConfig) return;

    const normalized = (value?: string) => (value || '').toLowerCase();
    const getTargetScreen = () => {
      const preferredIds: Record<typeof sectionName, string[]> = {
        passport: ['passport-upload', 'passport-review'],
        documents: ['documents-upload'],
        travel: ['travel-details-list', 'travel-details', 'travel-itinerary', 'travel'],
        insurance: ['insurance-selection', 'insurance'],
      };

      const preferred = preferredIds[sectionName];
      for (const step of applicationConfig.steps) {
        const screenIndex = step.screens.findIndex(screen =>
          preferred.includes(screen.id),
        );
        if (screenIndex >= 0) {
          return { step, screen: step.screens[screenIndex], screenIndex };
        }
      }

      for (const step of applicationConfig.steps) {
        const screenIndex = step.screens.findIndex(screen => {
          const id = normalized(screen.id);
          const title = normalized(screen.title);
          if (sectionName === 'passport') {
            return id.includes('passport') || title.includes('passport');
          }
          if (sectionName === 'documents') {
            return id.includes('document') || title.includes('document');
          }
          if (sectionName === 'travel') {
            return (
              id.includes('travel') ||
              title.includes('travel') ||
              title.includes('itinerary')
            );
          }
          return id.includes('insurance') || title.includes('insurance');
        });
        if (screenIndex >= 0) {
          return { step, screen: step.screens[screenIndex], screenIndex };
        }
      }

      return null;
    };

    const target = getTargetScreen();
    if (!target) {
      handleShowToast('Unable to open this section for editing.', 'error');
      return;
    }

    const travelerIndex = selectedTravelerPreview
      ? travelers.findIndex(t => t.id === selectedTravelerPreview.id)
      : -1;

    try {
      if (travelerIndex >= 0) {
        await startEditDraft(travelerIndex);
        const currentDraft = await getDraft();
        setDraft(currentDraft);
      } else {
        const currentDraft = await getDraft();
        if (!currentDraft) {
          const created = await startNewDraft();
          setDraft(created);
        } else {
          setDraft(currentDraft);
        }
      }
    } catch (error) {
      handleShowToast('Unable to start edit mode. Please try again.', 'error');
      return;
    }

    applicationConfig.currentStepId = target.step.id;
    target.step.currentScreenIndex = target.screenIndex;

    const tempDraftVal = await getDraft()

    const initialData = await buildInitialFormDataForScreen(
      target.screen,
      tempDraftVal,
    );

    setSectionEditStepId(target.step.id);
    setCurrentStepData(target.step);
    setCurrentScreen(target.screen);
    applyFormDataToScreen(target.screen.id, initialData);
    setFormErrors({});
    setTotalCompletedFields(0);

    const progress = ApplicationService.calculateStepProgress(
      target.screen,
      initialData,
    );

    setCurrentProgress(progress);
    setSelectedTravelerPreview(null);
  };

  const handleNextPress = async () => {
    if(currentScreen?.id === 'passport-upload') {
      const params = {
        application_id: 1234567890,
        fields_extracted: 'Camera/file upload',
        destination: applicationConfig?.countryName,
      };
      await trackEvent(EventConstants.VISA_PASSPORT_EXTRACTION_START, params);
      const extractedParams = {
        application_id: 1234567890,
        fields: 2,
        destination: applicationConfig?.countryName,
      };
      await trackEvent(EventConstants.VISA_PASSPORT_EXTRACTION_COMPLETE, extractedParams);
    }
    if (!applicationConfig || !currentStepData || !currentScreen) return;
    // ✅ If user just finished personal details and is adding/editing traveler
    if (currentScreen?.id === 'personal-details' && (flowMode === 'adding' || flowMode === 'editing')) {
      // ✅ Ensure name is set from passport.fullName if name was not explicitly set
      try {
        const d = await getDraft();
        if (d && !d.name && d.passport?.fullName) {
          await updateDraft({ name: d.passport.fullName });
        }
      } catch { }

      // ✅ Mark that we just completed adding/updating a traveler to prevent step-1 re-init
      try {
        await AsyncStorage.setItem('addingJustCommitted', 'true');
      } catch { }

      // ✅ Commit draft and refresh list
      await commitDraft();
      try {
        const list = await getTravelers();
        setTravelers(list);
      } catch { }

      setFlowMode('normal');

      // ✅ Go back to review screen
      const reviewStep = applicationConfig?.steps.find(s => s.id === 6);
      if (reviewStep) {
        const target = getApplicationReviewTarget(reviewStep);
        setCurrentStepData(reviewStep);
        reviewStep.currentScreenIndex = target.index;
        setCurrentScreen(target.screen); // application-review screen
        setCurrentProgress(100);
        // ✅ Clear form data/errors for a clean state
        if (currentScreen?.id) {
          setScreenFormData(prev => {
            const next = { ...prev };
            delete next[currentScreen.id];
            return next;
          });
        }
        setFormData({});
        setFormErrors({});
      }

      handleShowToast(
        flowMode === 'editing' ? t('traveler_updated_successfully') : t('traveler_added_successfully'),
        'success'
      );
      return; // ✅ Stop here so it doesn't continue to normal flow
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
        // to recalculate the header height
        setTimeout(() => {
          setHeaderHeight(null)
        }, 0)

        // ✅ Move to next screen within same step - progress will recalculate based on default values + draft
        const nextScreen = currentScreens[currentScreenIndex + 1];

        // Re-init form data first (with default values + draft data)
        const currentDraft = await getDraft();
        const initialData = await buildInitialFormDataForScreen(
          nextScreen,
          currentDraft,
        );

        const updatedStep: ApplicationStep = {
          ...currentStepData,
          currentScreenIndex: currentScreenIndex + 1,
        };

        const stepInConfig = applicationConfig.steps.find(
          step => step.id === currentStepData.id,
        );
        if (stepInConfig) {
          stepInConfig.currentScreenIndex = currentScreenIndex + 1;
        }

        // Set screen and formData
        setCurrentStepData(updatedStep);
        setCurrentScreen(nextScreen);
        applyFormDataToScreen(nextScreen.id, initialData);
        setFormErrors({});
        setTotalCompletedFields(0);

        // ✅ Calculate progress immediately based on initialized formData
        // This ensures progress is set correctly even before useEffect runs
        const nextScreenProgress = ApplicationService.calculateStepProgress(
          nextScreen,
          initialData,
        );
        setCurrentProgress(nextScreenProgress);

        return;
      }

      if (
        sectionEditStepId &&
        currentStepData.id === sectionEditStepId &&
        !hasNextScreen
      ) {
        await returnToReviewFromSectionEdit(true);
        return;
      }

      // ✅ Special case: Navigate to VerificationScreen when on step 1's passport-review screen (last screen in step 1)
      // ✅ BUT: Skip VerificationScreen if we're in editing mode (user already verified before)
      // ✅ AND: Skip VerificationScreen if user is already logged in
      if (currentStepData.stepNumber === 1 && currentScreen.id === 'passport-review' && !hasNextScreen && !isLogin && flowMode !== 'editing' && !sectionEditStepId) {
        // ✅ Check if user is already logged in
        try {
          const isLoggedIn = await getLoginStatus();
          if (isLoggedIn) {
            // ✅ User is logged in, continue to next step normally
            // Don't return here, let the code continue to handle next step navigation
          } else {
            // ✅ Save passport review data before navigating to verification
            // Ensure draft exists and save passport data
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

            // Save passport review data if it exists in formData
            const currentDraftData = await getDraft();
            if (currentDraftData) {
              const passportData: any = {};
              if (formData.fullName) passportData.fullName = formData.fullName;
              if (formData.nationality) passportData.nationality = formData.nationality;
              if (formData.passportNumber) passportData.passportNumber = formData.passportNumber;
              if (formData.passportExpiry) passportData.passportExpiry = formData.passportExpiry;
              if (formData.dateOfBirth) passportData.dateOfBirth = formData.dateOfBirth;

              if (Object.keys(passportData).length > 0) {
                await updateDraft({ passport: { ...currentDraftData.passport, ...passportData } });
              }
            }

            // ✅ Set flags to indicate we're going to login and which screen we're coming from
            try {
              await AsyncStorage.setItem('goingToLogin', 'true');
              await AsyncStorage.setItem('loginFromScreen', 'passport-review');
            } catch (error) {
              // Ignore errors
            }

            const params = {
              auth_method: 'email/phone',
              entry_method: 'visa_apply',
            };
            await trackEvent(EventConstants.VISA_AUTH_START, params);
            navigation.navigate('VerificationScreen', {
              mode: "login",
              inputType: 'email',
              fromApplicationScreen: true,
            });
            return;
          }
        } catch (error) {
          // If error checking login status, proceed with verification screen as fallback

          // ✅ Save passport review data before navigating to verification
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

          // Save passport review data if it exists in formData
          const currentDraftData = await getDraft();
          if (currentDraftData) {
            const passportData: any = {};
            if (formData.fullName) passportData.fullName = formData.fullName;
            if (formData.nationality) passportData.nationality = formData.nationality;
            if (formData.passportNumber) passportData.passportNumber = formData.passportNumber;
            if (formData.passportExpiry) passportData.passportExpiry = formData.passportExpiry;
            if (formData.dateOfBirth) passportData.dateOfBirth = formData.dateOfBirth;

            if (Object.keys(passportData).length > 0) {
              await updateDraft({ passport: { ...currentDraftData.passport, ...passportData } });
            }
          }

          // ✅ Set flags to indicate we're going to login and which screen we're coming from
          try {
            await AsyncStorage.setItem('goingToLogin', 'true');
            await AsyncStorage.setItem('loginFromScreen', 'passport-review');
          } catch (error) {
            // Ignore errors
          }

          console.log('Redirecting to VerificationScreen (fallback): unable to determine login status, from=passport-review');
          navigation.navigate('VerificationScreen', {
            mode: "login",
            inputType: 'email',
            fromApplicationScreen: true,
          });
          return;
        }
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

        // Add event for step completion when advancing to the next step via footer Next
        const params = {
          step_id: nextStep.id,
          application_id: applicationConfig?.applicationId,
          destination: applicationConfig?.countryName,
        };
        await trackEvent(EventConstants.VISA_APPLICATION_STEP_COMPLETED, params);

        setCurrentStepData(nextStep);
        const firstScreen = nextStep.screens[nextStep.currentScreenIndex || 0];
        setCurrentScreen(firstScreen);

        const initialData: Record<string, any> = {};

        // First, get default values from screen fields
        firstScreen.fields?.forEach(field => {
          if (field.defaultValue) initialData[field.id] = field.defaultValue;
        });

        // Then, merge with draft data if it exists (for edit mode)
        const currentDraft = await getDraft();
        if (currentDraft) {
          // For passport-review screen, check draft.passport
          if (firstScreen.id === 'passport-review' && currentDraft.passport) {
            const passport = currentDraft.passport;
            if (passport.fullName) initialData.fullName = passport.fullName;
            if (passport.nationality) initialData.nationality = passport.nationality;
            if (passport.passportNumber) initialData.passportNumber = passport.passportNumber;
            if (passport.passportExpiry) initialData.passportExpiry = passport.passportExpiry;
            if (passport.dateOfBirth) initialData.dateOfBirth = passport.dateOfBirth;
          }
          // For personal-details screen, check draft.personal
          else if (firstScreen.id === 'personal-details' && currentDraft.personal) {
            const personal = currentDraft.personal;
            if (personal.email) {
              initialData['email'] = personal.email;
            }
            if (personal.emiratesIdUri) {
              const uriValue = personal.emiratesIdUri;
              if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                initialData['id-photo'] = {
                  uri: uriValue,
                  name: 'id-photo',
                  type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                };
              } else if (typeof uriValue === 'object' && uriValue !== null) {
                initialData['id-photo'] = uriValue;
              }
            }
          }
          // For documents-upload screen, check draft.documents
          else if (firstScreen.id === 'documents-upload' && currentDraft.documents) {
            const documents = currentDraft.documents;

            const fieldIds = firstScreen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) || [];

            fieldIds.forEach(fieldId => {
              const docValue = (documents as any)[fieldId];

              if (docValue) {
                const value = docValue;
                if (typeof value === 'string' && value.trim() !== '') {
                  initialData[fieldId] = {
                    uri: value,
                    name: fieldId,
                    type: value.includes('.pdf') ? 'pdf' : 'image'
                  };
                } else if (typeof value === 'object' && value !== null) {
                  if (value.uri || (value.name && value.type)) {
                    initialData[fieldId] = value;
                  }
                }
              }
            });

            // Fallback to old format
            if (!initialData['passport-photo'] && documents.passportPhotoUri) {
              const uriValue = documents.passportPhotoUri;
              if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                initialData['passport-photo'] = {
                  uri: uriValue,
                  name: 'passport-photo',
                  type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                };
              } else if (typeof uriValue === 'object' && uriValue !== null) {
                initialData['passport-photo'] = uriValue;
              }
            }

            if (!initialData['bank-statement'] && documents.bankStatementUri) {
              const uriValue = documents.bankStatementUri;
              if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                initialData['bank-statement'] = {
                  uri: uriValue,
                  name: 'bank-statement',
                  type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                };
              } else if (typeof uriValue === 'object' && uriValue !== null) {
                initialData['bank-statement'] = uriValue;
              }
            }

          }
          // For passport-upload screen, check draft.passport for passport file
          else if (firstScreen.id === 'passport-upload' && currentDraft.passport) {
            const passport = currentDraft.passport;
            const passportFileFieldId = firstScreen.fields?.find(f => f.fieldType === 'file')?.id || 'passport-file';
            if (passport.passportFileUri) {
              initialData[passportFileFieldId] = {
                uri: passport.passportFileUri,
                name: (passport as any).passportFileName || 'passport',
                type: (passport as any).fileType || 'image'
              };
            }
          }
        }

        applyFormDataToScreen(firstScreen.id, initialData);
        setFormErrors({});
        setTotalCompletedFields(0);

        // Calculate progress immediately based on initialized formData
        const firstScreenProgress = ApplicationService.calculateStepProgress(
          firstScreen,
          initialData,
        );
        setCurrentProgress(firstScreenProgress);

          if (currentStepData.id === 1) {
            const step1 = applicationConfig.steps.find(s => s.id === 1);
            if (step1) {
              const reviewIndex = step1.screens.findIndex(
                s => s.id === 'passport-review',
              );
              step1.currentScreenIndex = reviewIndex >= 0 ? reviewIndex : 0;
            }
          }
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

        // Log final step completion when user finishes the last step via footer Next
        const params = {
          step_id: currentStepData.id,
          application_id: applicationConfig?.applicationId,
          destination: applicationConfig?.countryName,
        };
        await trackEvent(EventConstants.VISA_APPLICATION_STEP_COMPLETED, params);

        handleShowToast(t('application_completed'), 'success');
      }
    } catch (error) {
      handleShowToast(t('failed_to_proceed'), 'error');
    }
  };

  // const handleFileUploaded = async (file: any) => {

  //   if (currentStepData) {

  //     await handleAutoSave('passport-file', file);
  //     // ✅ Update progress to 100 after successful upload
  //     setCurrentProgress(100);
  //   }
  // };

  const handleFileUploaded = async ({ id, file }: any) => {

    // Update form data - progress will be recalculated automatically in useEffect
    let nextData: Record<string, any> = {};
    setFormData(prev => {
      const updated = { ...prev };

      // ✅ If file is null or undefined, delete the field from formData (for proper progress calculation)
      // Otherwise, store the file object
      if (file === null || file === undefined) {
        delete updated[id];
      } else {
        updated[id] = file; // ✅ store uploaded file as field value
      }

      nextData = updated;
      return updated;
    });

    if (currentScreen?.id) {
      const snapshot = { ...nextData };
      setScreenFormData(prev => ({
        ...prev,
        [currentScreen.id]: snapshot,
      }));
    }

    // ✅ Trigger saving/saved status for file uploads
    await triggerSaveStatus();

    // Progress will be recalculated automatically by useEffect when formData changes
    // Also trigger auto-save if file exists
    if (id && file) {
      await handleAutoSave(id, file);
    }
  };

  const handleProgressUpdate = async (completedFields: number) => {
    if (!currentStepData || !currentScreen) return;

    try {
      setIsSaving(true);
      setIsSaved(false);

      // Calculate progress based on current screen and form data
      const progressPercentage = await ApplicationService.updateStepFields(
        currentStepData.id,
        currentScreen.id,
        formData,
      );
      setCurrentProgress(progressPercentage);

      await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));
      setIsSaving(false);
      setIsSaved(true);

      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    } catch (error) {
      setIsSaving(false);
      setIsSaved(false);
    }
  };

  const handleTermsToggle = async () => {
    if (isTermsAccepted) {
      // setIsTermsAccepted(true);
      try {
        await AsyncStorage.setItem('termsAccepted', 'true');
        setIsTermsModalVisible(false);
      } catch (error) {
        console.error('Failed to save acceptance:', error);
      }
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
        title: t("adult_traveler"),
        count: adultCount,
        basePrice: adultBasePrice,
        amount: adultTravelerAmount
      });
    }

    // Child travelers (only show if more than 1 adult traveler exists)
    // ✅ As per requirement: "if there is only 1 adult traveler donot add child traveler"
    if (childCount > 0 && adultCount > 1) {
      breakup.push({
        title: t("child_traveler"),
        count: childCount,
        basePrice: childBasePrice,
        amount: childTravelerAmount
      });
    }

    // Government fees (scales with number of travelers)
    breakup.push({
      title: t("government_fees"),
      amount: governmentFees
    });

    // Service/platform fees (fixed)
    breakup.push({
      title: t("service_platform_fees"),
      amount: serviceFees
    });

    // Taxes (5% of subtotal)
    breakup.push({
      title: t("taxes_5_percent"),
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

  const handleEditTraveler = async (index: number, selectedTraveler?: Traveler) => {
    // try {
    //   await startEditDraft(index);
    //   const d = await getDraft();   // ✅ re-read draft from storage
    //   setDraft(d);

    //   setFlowMode('editing');

    //   const step1 = applicationConfig.steps.find(s => s.id === 1);
    //   console.log("step1.....", step1)
    //   const passportReview = step1.screens.find(s => s.id === 'passport-review') || step1.screens[0];
    //   console.log("passportReview.....", passportReview)
    try {
      if (!applicationConfig) return;

      // ✅ FIX #1 — Force step navigation BEFORE UI rendering
      applicationConfig.currentStepId = 1;

      const step1 = applicationConfig.steps.find(s => s.id === 1);
      if (!step1) return;

      clearCachedScreens([
        'passport-upload',
        'passport-review',
        'documents-upload',
        'personal-details',
      ]);

      step1.currentScreenIndex = 0;

      console.log("After FIX, step1 index => ", step1.currentScreenIndex);

      await startEditDraft(index);
      const d = await getDraft();
      setDraft(d);

      setFlowMode('editing');

      const firstScreen =
        step1.screens.find(s => s.id === 'passport-upload') ||
        step1.screens[0];

      console.log("edit traveler first screen:", firstScreen);

      setCurrentStepData(step1);
      setCurrentScreen(firstScreen);

      const initialData = await buildInitialFormDataForScreen(
        firstScreen,
        d,
      );

      applyFormDataToScreen(firstScreen?.id ?? null, initialData);

      if (firstScreen) {
        const initialProgress = ApplicationService.calculateStepProgress(
          firstScreen,
          initialData,
        );
        setCurrentProgress(initialProgress);
      } else {
        setCurrentProgress(0);
      }

    } catch (e) {
      handleShowToast(t('could_not_start_edit'), 'error');
    }
  };

  const handleViewTraveler = async (index: number, selectedTraveler?: Traveler) => {
    const traveler = selectedTraveler ?? travelers[index];
    if (!traveler) return;
    setSelectedTravelerPreview(traveler);
  }

  const handleDeleteTraveler = async (index: number, selectedTraveler?: Traveler) => {
    try {
      if (travelers.length === 1) {
        handleShowToast(t('delete_traveler_minimum_one'), 'error');
        return
      }
      const traveler = selectedTraveler ?? travelers[index];
      if (!traveler) return;
      setSelectedTravelerToDelete(traveler);
      setSelectedTravelerDeleteIndex(index);
    } catch (e) {
      console.log('[handleDeleteTraveler] Error deleting traveler:', e);
    }
  };

  const handleCloseDeleteTravelerModal = () => {
    setSelectedTravelerToDelete(null);
    setSelectedTravelerDeleteIndex(null);
  };

  const handleConfirmDeleteTraveler = async () => {
    try {
      if (selectedTravelerDeleteIndex === null) {
        handleCloseDeleteTravelerModal();
        return;
      }
      const list = await getTravelers();
      const next = list.filter((_, idx) => idx !== selectedTravelerDeleteIndex);
      await setTravelersStorage(next);
      setTravelers(next);
      if (selectedTravelerToDelete?.name) {
        handleShowToast(
          t('delete_traveler_removed_with_name', { name: selectedTravelerToDelete.name }),
          'success'
        );
      } else {
        handleShowToast(t('delete_traveler_removed_generic'), 'success');
      }
      handleCloseDeleteTravelerModal();
    } catch (e) {
      console.log('[handleConfirmDeleteTraveler] Error deleting traveler:', e);
      handleShowToast(t('delete_traveler_failed'), 'error');
    }
  };

  // Render screen content based on screen type
  const renderScreenContent = () => {
    if (!currentScreen) return null;

    if (currentScreen.id === 'insurance') {
      const selectedId =
        (formData?.insuranceOptionId as string | undefined) ?? null;
      return (
        <InsuranceStep
          travelerName={draft?.name || draft?.passport?.fullName}
          selectedId={selectedId}
          onSelect={async (id) => {
            applyFormDataToScreen(currentScreen.id, { insuranceOptionId: id });
            await triggerSaveStatus();
          }}
        />
      );
    }

    // ✅ Travel details (must be before switch(screenType))
    if (currentScreen.id === 'travel-details-list') {
      return (
        <TravelDetailsStep
          currentScreenId="travel-details-list"
          initialValues={(draft?.travelDetails ?? formData?.travelDetails ?? undefined) as any}
          onFieldUpdate={(id, value) => {
            let nextTravelDetails: any = null;
            setFormData(prev => {
              nextTravelDetails = {
                ...(prev.travelDetails ?? {}),
                [id]: value,
              };
              return {
                ...prev,
                travelDetails: nextTravelDetails,
                // mirror to top-level so ApplicationService can validate required fields
                [id]: value,
              };
            });

            if (currentScreen?.id) {
              setScreenFormData(prev => ({
                ...prev,
                [currentScreen.id]: {
                  ...(prev[currentScreen.id] ?? {}),
                  travelDetails: nextTravelDetails,
                  [id]: value,
                },
              }));
            }

            void (async () => {
              await triggerSaveStatus();
              let currentDraft = draft;
              if (!currentDraft) {
                currentDraft = await startNewDraft();
                setDraft(currentDraft);
              }
              await updateDraft({ travelDetails: nextTravelDetails } as any);
            })();
          }}
        />
      );
    }

    switch (currentScreen.screenType) {
      case 'upload':
        // For passport upload specifically
        if (currentScreen.id === 'passport-upload') {
          return (
            <AddPassportStep
              initialValues={draft}
              onFileUploaded={async (file) => {
                // ✅ Get the field ID from current screen (should be 'passport-file')
                const fieldId = currentScreen?.fields?.find(f => f.fieldType === 'file')?.id || 'passport-file';

                // ✅ Update formData immediately so progress calculation can react
                // If file is null, delete the field from formData (for proper progress calculation)
                handleFileUploaded({ id: fieldId, file });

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

                // ✅ Update draft: if file is null, remove it; otherwise save it
                if (file === null || file === undefined) {
                  // Remove passport file from draft
                  await updateDraft({ passport: { [fieldId]: null } });
                } else {
                  await updateDraft({ passport: { [fieldId]: file } }); // ✅ save file
                }
              }}
              onProgressUpdate={(completedFields) => {
                // Progress is now calculated from formData automatically
                // This callback is kept for backward compatibility but progress calculation
                // happens in the useEffect that watches formData changes
              }}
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

                const params = {
                  step_id: currentStepData?.id,
                  application_id: applicationConfig?.applicationId,
                  destination: applicationConfig?.countryName,
                };
                await trackEvent(EventConstants.VISA_DOCUMENT_UPLOAD, params);
                // Get the field ID from current screen
                const fieldId = id; // id should match the field id from screen config

                // Update formData immediately so progress calculation can react
                // Use functional update to ensure we have the latest formData state
                let nextDocumentsData: Record<string, any> = {};
                setFormData(prev => {
                  const updated = { ...prev };

                  // If file is null, delete the field from formData (for proper progress calculation)
                  // Otherwise, store the file object
                  if (file === null || file === undefined) {
                    delete updated[fieldId];
                  } else {
                    updated[fieldId] = file; // Store file object in formData
                  }

                  // Log all document fields to verify both files are present
                  const documentFieldIds = currentScreen?.fields
                    ?.filter(f => f.fieldType === 'file')
                    ?.map(f => f.id) || [];


                  nextDocumentsData = updated;
                  return updated;
                });

                if (currentScreen?.id) {
                  const snapshot = { ...nextDocumentsData };
                  setScreenFormData(prev => ({
                    ...prev,
                    [currentScreen.id]: snapshot,
                  }));
                }

                // ✅ Trigger saving/saved status
                await triggerSaveStatus();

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
                // ✅ Update draft with the new file (merging with existing documents)
                if (file !== null && file !== undefined) {
                  // Merge with existing documents in draft to preserve other files
                  const currentDocs = currentDraft?.documents || {};
                  await updateDraft({ documents: { ...currentDocs, [id]: file } });
                }
              }}
              onFieldChange={async (key, data) => {
                // ✅ If key is "documents", update formData to sync with draft state
                // This is mainly for draft synchronization - progress is handled by onFileUploaded
                if (key === 'documents' && typeof data === 'object') {
                  // ✅ Use functional update to merge with existing formData
                  // This ensures we don't lose files that were added via onFileUploaded
                  let nextDocumentsSyncData: Record<string, any> = {};
                  setFormData(prev => {
                    const updated = { ...prev };

                    // Identify which document fields exist in current screen
                    const documentFieldIds = currentScreen?.fields
                      ?.filter(f => f.fieldType === 'file')
                      ?.map(f => f.id) || [];

                    // ✅ Sync formData with the documents data, but preserve any files that exist in formData
                    // This handles the case where onFileUploaded already updated formData
                    Object.keys(data).forEach(docId => {
                      const value = data[docId];
                      // Only update if the value is valid (not null/undefined)
                      // This ensures we don't overwrite valid files with invalid data
                      if (value !== null && value !== undefined) {
                        updated[docId] = value;
                      }
                    });

                    nextDocumentsSyncData = updated;
                    return updated;
                  });

                  if (currentScreen?.id) {
                    const snapshot = { ...nextDocumentsSyncData };
                    setScreenFormData(prev => ({
                      ...prev,
                      [currentScreen.id]: snapshot,
                    }));
                  }

                  // ✅ Trigger saving/saved status
                  await triggerSaveStatus();
                }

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
              onProgressUpdate={(completedFields) => {
                // Progress is now calculated from formData automatically
                // This callback is kept for backward compatibility but progress calculation
                // happens in the useEffect that watches formData changes
              }}
              onShowToast={handleShowToast}
              onUploadComplete={() => handleNext()}
            />
          );
        }

        // ✅ Personal Details Step
        if (currentScreen.id === 'personal-details') {
          return (
            <AddPersonalDetailsStep
              fields={currentScreen.fields || []}
              description={currentScreen.description}
              screenIcon={currentScreen.icon}
              // onFieldUpdate={(id, value) => {
              //   const field = currentScreen.fields?.find(f => f.id === id);
              //   if (field) field.defaultValue = value; // update mock config
              // }}
              initialValues={draft}
              onFieldUpdate={async (id, value) => {
                // ✅ Update formData immediately so progress calculation can react
                let nextPersonalData: Record<string, any> = {};
                setFormData(prev => {
                  const updated = { ...prev };

                  // ✅ For file fields: if value is null, delete the field
                  // For text fields: if empty string, delete the field
                  if (value === null || value === undefined) {
                    delete updated[id];
                  } else if (typeof value === 'string' && value.trim() === '') {
                    delete updated[id];
                  } else if (typeof value === 'object' && value !== null) {
                    // File object - store as-is
                    updated[id] = value;
                  } else {
                    // Text value - store trimmed string
                    updated[id] = String(value).trim();
                  }

                  nextPersonalData = updated;
                  return updated;
                });

                if (currentScreen?.id) {
                  const snapshot = { ...nextPersonalData };
                  setScreenFormData(prev => ({
                    ...prev,
                    [currentScreen.id]: snapshot,
                  }));
                }

                // ✅ Trigger saving/saved status
                await triggerSaveStatus();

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
              onProgressUpdate={(completedFields) => {
                // Progress is now calculated from formData automatically
                // This callback is kept for backward compatibility but progress calculation
                // happens in the useEffect that watches formData changes
              }}
            />
          );
        }
        // For any other generic file upload
        return <Text>{t('generic_upload_screen')}</Text>;

      case 'review':

        if (currentScreen.id === "application-review") {
          return (
            <ApplicationReviewStep
              travelers={travelers}   // ✅ real storage data
              itinerary={currentScreen.itinerary ?? {}}
              whyChooseMusafir={currentScreen.whyChooseMusafir ?? []}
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
                if (!applicationConfig) return;
                await startNewDraft();
                setFlowMode('adding');
                clearCachedScreens([
                  'passport-upload',
                  'passport-review',
                  'documents-upload',
                  'personal-details',
                ]);
                const d = await getDraft();
                setDraft(d);
                const step1 = applicationConfig?.steps.find(s => s.id === 1);
                if (!step1) return;
                applicationConfig.currentStepId = 1;
                step1.currentScreenIndex = 0;
                setCurrentStepData(step1);
                const firstScreen = step1.screens[0];
                setCurrentScreen(firstScreen); // passport-upload
                const initialData = await buildInitialFormDataForScreen(
                  firstScreen,
                  d,
                );
                applyFormDataToScreen(firstScreen.id, initialData);
                setCurrentProgress(0);
              }}
              onEditTraveler={handleEditTraveler}
              onViewTraveler={handleViewTraveler}
              onDeleteTraveler={handleDeleteTraveler}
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

          // Note: formData should already be initialized with draft data in loadApplicationConfig
          // This mergedInitialValues is used for the ReviewPassportStep component props
          // Progress calculation will use formData which is updated separately


          return (
            <ReviewPassportStep
              initialValues={mergedInitialValues}
              onFieldChange={async (id, v) => {
                // ✅ Update formData immediately so progress calculation can react
                let existingFormData = { ...formData}

                const updated = { ...existingFormData };

                // ✅ Normalize value: convert to string and trim
                const fieldValue = v !== undefined && v !== null ? String(v).trim() : '';

                // ✅ If field is cleared (empty string), delete it from formData
                // Progress calculation will treat missing fields as incomplete
                if (fieldValue === '') {
                  delete updated[id];
                } else {
                  updated[id] = fieldValue;
                }

                setFormData(updated);

                if (currentScreen?.id) {
                  const snapshot = { ...updated };
                  setScreenFormData(prev => ({
                    ...prev,
                    [currentScreen.id]: snapshot,
                  }));
                }

                // ✅ Trigger saving/saved status for this field change
                await triggerSaveStatus();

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
                const updateData: any = { passport: { [id]: v || '' } }; // Ensure empty string is stored, not undefined
                if (id === 'fullName' && v) {
                  updateData.name = v; // ✅ Update name when fullName changes
                } else if (id === 'fullName' && !v) {
                  // If fullName is cleared, also clear the name field
                  updateData.name = '';
                }

                await updateDraft(updateData);
                // Progress will be recalculated automatically by useEffect when formData changes
                // Don't update initialValues/draft state immediately to prevent re-renders that reset formData
              }}
              onFileChange={async (id, file) => {
                // ✅ Update formData immediately so progress calculation can react
                let nextReviewFileData: Record<string, any> = {};
                setFormData(prev => {
                  const updated = {
                    ...prev,
                    [id]: file || null, // Update the field value in formData
                  };
                  nextReviewFileData = updated;
                  return updated;
                });

                if (currentScreen?.id) {
                  const snapshot = { ...nextReviewFileData };
                  setScreenFormData(prev => ({
                    ...prev,
                    [currentScreen.id]: snapshot,
                  }));
                }

                // ✅ Trigger saving/saved status
                await triggerSaveStatus();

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
                // ✅ Update formData immediately so progress calculation can react
                let nextReviewFieldData: Record<string, any> = {};
                setFormData(prev => {
                  const fieldValue = value !== undefined && value !== null ? String(value) : '';
                  const updated = {
                    ...prev,
                    [id]: fieldValue, // Update the field value in formData
                  };
                  nextReviewFieldData = updated;
                  return updated;
                });

                if (currentScreen?.id) {
                  const snapshot = { ...nextReviewFieldData };
                  setScreenFormData(prev => ({
                    ...prev,
                    [currentScreen.id]: snapshot,
                  }));
                }

                // ✅ Trigger saving/saved status
                await triggerSaveStatus();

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
              onProgressUpdate={(completedFields) => {
                // Progress is now calculated from formData automatically
                // This callback is kept for backward compatibility but progress calculation
                // happens in the useEffect that watches formData changes
              }}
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
                  source={Images.passportAutofillIcon}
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
            <Text style={styles.summaryTitle}>{t('review_your_application')}</Text>
            <Text style={styles.summaryText}>
              {t('review_details_before_submitting')}
            </Text>
          </View>
        );

      default:
        return <Text>{t('unknown_screen_type')}</Text>;
    }
  };

  const insets = useSafeAreaInsets();

  const [headerHeight, setHeaderHeight] = useState<number | null>(null);

  const animatedHeaderHeight =
    headerHeight !== null
      ? scrollY.interpolate({
          inputRange: [0, headerHeight],
          outputRange: [headerHeight, 0],
          extrapolate: 'clamp',
        })
      : null;


  if (isLoading || !applicationConfig || !currentStepData || !currentScreen) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('loading_application')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Check if next button should be enabled
  const isNextEnabled =
    currentProgress >= 100 ||
    ApplicationService.isScreenComplete(currentScreen, formData);

  const headerProgressFill = (() => {
    const total = applicationConfig.steps.length || 1;
    const stepFraction = 100 / total;
    const stepIndex = Math.max(0, (currentStepData.stepNumber ?? 1) - 1);
    const withinStep = Math.min(100, Math.max(0, currentProgress)) / 100;
    const value = stepIndex * stepFraction + withinStep * stepFraction;
    return Math.min(100, Math.max(0, value));
  })();

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <SafeAreaView edges={['top']} />

        {headerHeight === null ? (
          <View
            onLayout={(e) => {
              setHeaderHeight(e.nativeEvent.layout.height);
            }}
          >
            <ApplicationHeader
              countryName={applicationConfig.countryName}
              currentStep={currentStepData.stepNumber}
              totalSteps={applicationConfig.steps.length}
              stepTitle={currentScreen.title}
              progressPercentage={headerProgressFill}
              onBackPress={handleBackPress}
              stepType={currentStepData.stepType}
              isSaving={isSaving}
              isSaved={isSaved}
              showTravelerPill={
                currentScreen?.id === 'passport-review' ||
                currentScreen?.id === 'insurance' ||
                currentScreen?.id === 'travel-details-list'
              }
              travelerName={'Harsh Chaudhari'}
            />
          </View>
        ) : (
          <Animated.View
            style={[
              { height: animatedHeaderHeight, overflow: 'hidden' },
            ]}
          >
            <ApplicationHeader
              countryName={applicationConfig.countryName}
              currentStep={currentStepData.stepNumber}
              totalSteps={applicationConfig.steps.length}
              stepTitle={currentScreen.title}
              progressPercentage={headerProgressFill}
              onBackPress={handleBackPress}
              stepType={currentStepData.stepType}
              isSaving={isSaving}
              isSaved={isSaved}
              showTravelerPill={
                currentScreen?.id === 'passport-review' ||
                currentScreen?.id === 'insurance' ||
                currentScreen?.id === 'travel-details-list'
              }
              travelerName={'Harsh Chaudhari'}
            />
          </Animated.View>
        )}
      </View>

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, {
          paddingTop: (headerHeight ?? 0) + insets.top,
        }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        alwaysBounceVertical={false}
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
                <Text style={styles.nextButtonEditText}>{t("next")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.skipToPaymentButton}
                onPress={async () => {
                  // ✅ Skip to payment - go directly to ApplicationReviewStep
                  // Ensure name exists if only fullName was set
                  try {
                    const d = await getDraft();
                    if (d && !d.name && d.passport?.fullName) {
                      await updateDraft({ name: d.passport.fullName });
                    }
                  } catch { }
                  // Set one-shot guard to prevent step-1 re-init on return
                  try {
                    await AsyncStorage.setItem('addingJustCommitted', 'true');
                  } catch { }
                  await commitDraft();
                  try {
                    const list = await getTravelers();
                    setTravelers(list);
                  } catch { }
                  setFlowMode('normal');

                  const reviewStep = applicationConfig?.steps.find(s => s.id === 6);
                  if (reviewStep) {
                    const target = getApplicationReviewTarget(reviewStep);
                    setCurrentStepData(reviewStep);
                    reviewStep.currentScreenIndex = target.index;
                    setCurrentScreen(target.screen); // application-review screen
                    setCurrentProgress(100);
                    if (currentScreen?.id) {
                      setScreenFormData(prev => {
                        const next = { ...prev };
                        delete next[currentScreen.id];
                        return next;
                      });
                    }
                    setFormData({});
                    setFormErrors({});
                  }
                  handleShowToast(t('traveler_updated_successfully'), 'success');
                }}
              >
                <Text style={styles.skipToPaymentButtonText}>{t("skip_to_payment")}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ApplicationFooter
              onNextPress={handleNextPress}
              isNextEnabled={isNextEnabled}
              nextButtonText={t('next')}
              variant={currentScreen.id === 'insurance' ? 'insurance' : 'default'}
              showNextButton={currentScreen.title !== 'Review passport details' ? true : false}
              showNextButtonOnly={currentScreen.title === 'Add passport' ? true : false}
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
                  <Text style={styles.fareLabel}>{t("total_fare")}</Text>

                  <Text style={styles.fareValue}>
                    {dynamicPayment.currency}
                    {dynamicPayment.totalFare}
                  </Text>
                </View>

                <TouchableOpacity onPress={() => setIsFareModalVisible(true)}>
                  <Text style={styles.breakupLink}>{t('view_breakup')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.payButton}
                  onPress={async () => {
                    const paymentParams = {
                      destination_id: 'Germany',
                      sku_id: 'GERMANY_TOUR_30D_SGL_001',
                      amount: '1200',
                      currency: 'INR',
                      number_of_travelers: '2',
                      application_id: '1234567890',
                    };
                    // await trackScreen(
                    //   'visa_payment_attempt',
                    //   paymentParams
                    // );
                    await trackEvent(EventConstants.VISA_PAYMENT_ATTEMPT, paymentParams);
                    navigation.navigate('PaymentScreen', {
                      payment: dynamicPayment,
                      applicationId: applicationConfig?.applicationId,
                    });
                  }}
                >
                  <Text style={styles.payButtonText}>{t('proceed_to_payment')}</Text>
                </TouchableOpacity>
                <SafeAreaView edges={['bottom']} />
              </>
            );
          })()}
        </View>
      )}




      {/* Terms and Conditions Modal */}
      {/* {isAccepted && */}
      <Modal
        visible={isTermsModalVisible}
        transparent
        animationType="none"
        onRequestClose={() => { }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalCheckboxContainer} >
              <TouchableOpacity
                style={[
                  styles.modalCheckbox,
                  isTermsAccepted
                    ? styles.modalCheckboxChecked
                    : styles.modalCheckboxUnchecked,
                ]}
                onPress={() => {setIsTermsAccepted(prev => !prev)}}>
                {isTermsAccepted && (
                  <Image
                    source={Images.termsCheckboxIcon}
                    style={styles.modalCheckmark}
                  />
                )}
              </TouchableOpacity>
              <Text style={styles.modalTermsText}>
                {t("i_have_read_&_accept_the")}{' '}
                <Text
                  style={styles.modalLinkText}
                  onPress={() => {
                    // TODO: open Privacy Policy
                  }}
                >
                  {t("privacy_policy")}
                </Text>{' '}
                {t("&")}{' '}
                <Text
                  style={styles.modalLinkText}
                  onPress={() => {
                    // TODO: open Terms & Conditions
                  }}
                >
                  {t("terms_conditions")}
                </Text>
              </Text>
            </View>
            <TouchableOpacity
                style={[styles.primaryButton, !isTermsAccepted && { backgroundColor: AppColors.blue_012, borderBottomColor: AppColors.black_001 }]}
                onPress={handleTermsToggle}
                activeOpacity={0.8}
                disabled={!isTermsAccepted}>
                <Text style={styles.primaryButtonText}>
                  {t('i_accept')}
                </Text>
              </TouchableOpacity>
          </View>
        </View>
      </Modal>
{/* } */}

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
      <ApplicationDetailsReviewModal
        visible={!!selectedTravelerPreview}
        onClose={() => setSelectedTravelerPreview(null)}
        traveler={selectedTravelerPreview}
        itinerary={
          currentScreen?.id === 'application-review' ? currentScreen?.itinerary : undefined
        }
        insuranceType="Medical Insurance"
        onEditSection={handleEditSection}
      />
      <DeleteTravelerModal
        visible={!!selectedTravelerToDelete}
        travelerName={selectedTravelerToDelete?.name}
        onCancel={handleCloseDeleteTravelerModal}
        onConfirm={handleConfirmDeleteTraveler}
      />
    </View>
  );
};

export default ApplicationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: AppColors.black_031,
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
    paddingVertical:10
  },
  scrollContent: {
    flexGrow: 1,
  },
  footerContainer: {
    backgroundColor: AppColors.white,
    elevation: 8,
    shadowColor: AppColors.black,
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
    color: AppColors.white_004,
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
    color: AppColors.blue_003,
    marginBottom: ScaleFont(12),
    textAlign: 'center',
  },
  summaryText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.white_004,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: AppColors.black_050,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: AppColors.white,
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
    backgroundColor: AppColors.blue_015,
    borderColor: AppColors.blue_015,
  },
  modalCheckboxUnchecked: {
    backgroundColor: AppColors.white,
    borderColor: AppColors.white_008,
  },
  modalCheckmark: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  modalTermsText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    lineHeight: ScaleFont(20),
    flex: 1,
    marginTop: ScaleFont(2),
  },
  modalLinkText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_001,
    textDecorationLine: 'underline',
  },
  successBanner: {
    flexDirection: 'row',
    backgroundColor: AppColors.green_001,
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
    color: AppColors.green_002,
    marginBottom: ScaleFont(2),
  },
  successSubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.green_002,
  },
  reviewFooterContainer: {
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(20),
    borderTopWidth: 1,
    borderTopColor: AppColors.blue_002,
  },
  fareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    // marginBottom: ScaleFont(5),
  },
  fareLabel: {
    fontSize: ScaleFont(14),
    color: AppColors.white_004,
    fontFamily: Fonts.PoppinsRegular,
  },
  fareValue: {
    fontSize: ScaleFont(20),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  breakupLink: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_015,
    textAlign: "right",
    marginBottom: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },
  payButton: {
    backgroundColor: AppColors.blue_001,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_001,
    paddingVertical: ScaleFont(14),
    borderRadius: ScaleFont(10),
    alignItems: "center",
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_023,
    marginBottom: Platform.OS === 'android' ? ScaleFont(20) : 0,

  },
  payButtonText: {
    fontSize: ScaleFont(14),
    color: AppColors.white,
    fontFamily: Fonts.PoppinsMedium,
  },
  // Edit mode footer styles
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
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    marginRight: ScaleFont(6),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_012,
  },
  nextButtonEditText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  skipToPaymentButton: {
    flex: 1,
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.blue_001,
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_023,
    marginLeft: ScaleFont(6),
  },
  skipToPaymentButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.blue_001,
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    marginTop: ScaleFont(15),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  uploadIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
    marginRight: ScaleFont(8),
  },
  primaryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
});
