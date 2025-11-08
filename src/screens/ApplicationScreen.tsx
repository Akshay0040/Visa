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
  const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);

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
              
              // ✅ Map draft fields to screen field IDs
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
              
              // ✅ Also check for any other fields that might be stored with screen field IDs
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
              console.log('📋 Loading documents-upload screen (initial load)');
              console.log('📋 Current draft:', JSON.stringify(currentDraft, null, 2));
              console.log('📋 Draft.documents:', currentDraft?.documents);
              
              if (currentDraft?.documents) {
                const documents = currentDraft.documents;
                
                // ✅ FIRST: Check if documents are stored with screen field IDs directly (new format)
                const fieldIds = screen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) || [];
                console.log('📋 Screen file field IDs:', fieldIds);
                console.log('📋 All document keys in draft:', Object.keys(documents));
                
                fieldIds.forEach(fieldId => {
                  const docValue = (documents as any)[fieldId];
                  console.log(`📋 Checking field "${fieldId}":`, docValue);
                  
                  if (docValue) {
                    const value = docValue;
                    console.log(`📋 Found document with field ID "${fieldId}":`, JSON.stringify(value, null, 2));
                    
                    if (typeof value === 'string' && value.trim() !== '') {
                      initialData[fieldId] = {
                        uri: value,
                        name: fieldId,
                        type: value.includes('.pdf') ? 'pdf' : 'image'
                      };
                      console.log(`✅ Converted string URI to file object for "${fieldId}"`);
                    } else if (typeof value === 'object' && value !== null) {
                      if (value.uri || (value.name && value.type)) {
                        initialData[fieldId] = value;
                        console.log(`✅ Using file object as-is for "${fieldId}"`);
                      } else {
                        console.log(`⚠️ File object for "${fieldId}" missing uri/name/type, skipping`);
                      }
                    }
                  } else {
                    console.log(`❌ No document found for field "${fieldId}"`);
                  }
                });
                
                // ✅ SECOND: Fallback to old format (URI properties)
                if (!initialData['passport-photo'] && documents.passportPhotoUri) {
                  const uriValue = documents.passportPhotoUri;
                  console.log('📋 Found passportPhotoUri (old format):', uriValue);
                  if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                    initialData['passport-photo'] = {
                      uri: uriValue,
                      name: 'passport-photo',
                      type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                    };
                    console.log('✅ Converted passportPhotoUri to file object');
                  } else if (typeof uriValue === 'object' && uriValue !== null) {
                    initialData['passport-photo'] = uriValue;
                    console.log('✅ Using passportPhotoUri object as-is');
                  }
                }
                
                if (!initialData['bank-statement'] && documents.bankStatementUri) {
                  const uriValue = documents.bankStatementUri;
                  console.log('📋 Found bankStatementUri (old format):', uriValue);
                  if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                    initialData['bank-statement'] = {
                      uri: uriValue,
                      name: 'bank-statement',
                      type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                    };
                    console.log('✅ Converted bankStatementUri to file object');
                  } else if (typeof uriValue === 'object' && uriValue !== null) {
                    initialData['bank-statement'] = uriValue;
                    console.log('✅ Using bankStatementUri object as-is');
                  }
                }
                
                // ✅ THIRD: Check ALL keys in documents object
                Object.keys(documents).forEach(key => {
                  if (initialData[key] || key === 'passportPhotoUri' || key === 'bankStatementUri') return;
                  
                  const value = (documents as any)[key];
                  if (value !== undefined && value !== null && fieldIds.includes(key)) {
                    console.log(`📋 Found unexpected document key "${key}":`, value);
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
                
                console.log('📋 Final initialized formData for documents-upload (initial load):', JSON.stringify(initialData, null, 2));
              } else {
                console.log('⚠️ No documents found in draft (initial load)');
              }
            }
            // For passport-upload screen, check draft.passport for passport file
            else if (screen.id === 'passport-upload' && currentDraft.passport) {
              // Check for passport file in draft
              const passport = currentDraft.passport;
              if (passport.passportFileUri) {
                initialData['passport-file'] = {
                  uri: passport.passportFileUri,
                  name: (passport as any).passportFileName || 'passport',
                  type: (passport as any).fileType || 'image'
                };
              }
            }
          }
          
          console.log('📋 Initial screen load - formData initialization:', initialData);
          console.log('📋 Screen fields:', screen?.fields?.map(f => ({ id: f.id, defaultValue: f.defaultValue, required: f.required })));
          console.log('📋 Draft data used:', currentDraft);
          
          setFormData(initialData);
          
          // Calculate initial progress based on required fields
          if (screen) {
            const initialProgress = ApplicationService.calculateStepProgress(
              screen,
              initialData,
            );
            console.log('📊 Initial progress calculated:', initialProgress + '%');
            setCurrentProgress(initialProgress);
          } else {
            setCurrentProgress(0);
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

  // ✅ Show terms modal only on step 1, first screen (passport-upload)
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
  }, [currentStepData, currentScreen, isTermsAccepted]);


  // Calculate progress based on required fields only whenever form data or screen changes
  useEffect(() => {
    if (currentScreen) {
      console.log('🔄 Recalculating progress for screen:', currentScreen.id);
      console.log('📋 FormData:', JSON.stringify(formData, null, 2));
      
      // Log required fields and their values
      const requiredFields = currentScreen.fields?.filter(f => f.required) || [];
      console.log('📋 Required fields:', requiredFields.map(f => ({ 
        id: f.id, 
        type: f.fieldType, 
        required: f.required,
        hasValue: formData[f.id] !== undefined && formData[f.id] !== null,
        value: formData[f.id] ? (typeof formData[f.id] === 'object' ? 'object' : formData[f.id]) : 'none'
      })));
      
      const progress = ApplicationService.calculateStepProgress(
        currentScreen,
        formData,
      );
      
      console.log('📊 Calculated progress:', progress + '%');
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
    console.log('Back pressed'); // Handle navigation back
    
    if (!applicationConfig || !currentStepData || !currentScreen) {
      // Fallback: navigate to Dashboard
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('DashBoard');
      }
      return;
    }

    // ✅ Check if there's a previous screen within the current step
    const currentScreens = currentStepData.screens || [];
    const currentScreenIndex = currentScreens.findIndex(
      s => s.id === currentScreen.id,
    );
    
    if (currentScreenIndex > 0) {
      // ✅ Go to previous screen within the same step
      const previousScreen = currentScreens[currentScreenIndex - 1];
      console.log('➡️ Going back to previous screen:', previousScreen.id);
      
      // Initialize form data for previous screen (with default values + draft data)
      const initialData: Record<string, any> = {};
      
      // First, get default values from screen fields
      previousScreen.fields?.forEach(field => {
        if (field.defaultValue) {
          initialData[field.id] = field.defaultValue;
        }
      });
      
      // Then, merge with draft data if it exists
      const currentDraft = await getDraft();
      if (currentDraft) {
        // For passport-review screen, check draft.passport
        if (previousScreen.id === 'passport-review' && currentDraft.passport) {
          const passport = currentDraft.passport;
          if (passport.fullName) initialData.fullName = passport.fullName;
          if (passport.nationality) initialData.nationality = passport.nationality;
          if (passport.passportNumber) initialData.passportNumber = passport.passportNumber;
          if (passport.passportExpiry) initialData.passportExpiry = passport.passportExpiry;
          if (passport.dateOfBirth) initialData.dateOfBirth = passport.dateOfBirth;
        }
        // For passport-upload screen, check draft.passport for passport file
        else if (previousScreen.id === 'passport-upload' && currentDraft.passport) {
          const passport = currentDraft.passport;
          if (passport.passportFileUri) {
            initialData['passport-file'] = {
              uri: passport.passportFileUri,
              name: (passport as any).passportFileName || 'passport',
              type: (passport as any).fileType || 'image'
            };
          }
        }
        // For personal-details screen, check draft.personal
        else if (previousScreen.id === 'personal-details' && currentDraft.personal) {
          const personal = currentDraft.personal;
          
          // ✅ Map draft fields to screen field IDs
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
          
          // ✅ Also check for any other fields that might be stored with screen field IDs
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
        else if (previousScreen.id === 'documents-upload' && currentDraft.documents) {
          const documents = currentDraft.documents;
          
          console.log('📋 Loading documents-upload screen (back navigation) - draft.documents:', documents);
          
          // ✅ FIRST: Check if documents are stored with screen field IDs directly (new format)
          const fieldIds = previousScreen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) || [];
          console.log('📋 Screen file field IDs:', fieldIds);
          
          fieldIds.forEach(fieldId => {
            const docValue = (documents as any)[fieldId];
            if (docValue) {
              const value = docValue;
              console.log(`📋 Found document with field ID "${fieldId}":`, value);
              
              if (typeof value === 'string' && value.trim() !== '') {
                // String URI - convert to file object
                initialData[fieldId] = {
                  uri: value,
                  name: fieldId,
                  type: value.includes('.pdf') ? 'pdf' : 'image'
                };
              } else if (typeof value === 'object' && value !== null) {
                // Already a file object - store as-is
                initialData[fieldId] = value;
              }
            }
          });
          
          // ✅ SECOND: Fallback to old format (URI properties) for backward compatibility
          // Screen field 'passport-photo' → draft.documents.passportPhotoUri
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
          
          // Screen field 'bank-statement' → draft.documents.bankStatementUri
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
          
          console.log('📋 Initialized formData for documents-upload (back navigation):', initialData);
        }
      }
      
      // Update current screen and formData
      setCurrentScreen(previousScreen);
      setFormData(initialData);
      setFormErrors({});
      
      // ✅ Calculate progress immediately based on initialized formData
      const previousScreenProgress = ApplicationService.calculateStepProgress(
        previousScreen,
        initialData,
      );
      console.log('📊 Previous screen - progress calculated:', previousScreenProgress + '%');
      setCurrentProgress(previousScreenProgress);
      
      // ✅ Progress will also be recalculated automatically by useEffect when formData/currentScreen changes
      return;
    }
    
    // ✅ If no previous screen in step, check navigation stack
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
      // ✅ Get the field definition to understand its type
      const field = currentScreen?.fields?.find(f => f.id === fieldId);
      const updated = { ...prevData };
      
      // ✅ Handle file fields separately
      if (field && field.fieldType === 'file') {
        // For file fields: if value is null/undefined, delete the field
        // Otherwise, store the file object
        if (value === null || value === undefined) {
          delete updated[fieldId];
          console.log('🔄 handleFieldChange (file removed):', fieldId, 'Deleted from formData');
        } else {
          updated[fieldId] = value;
          console.log('🔄 handleFieldChange (file added):', fieldId, 'Updated in formData');
        }
        return updated;
      }
      
      // ✅ For non-file fields: convert to string and handle empty values
      let fieldValue: string;
      if (value === null || value === undefined) {
        fieldValue = '';
      } else {
        fieldValue = String(value).trim();
      }
      
      // ✅ If field is cleared (empty string), delete it from formData for cleaner state
      // Progress calculation will treat missing fields as incomplete
      if (fieldValue === '') {
        delete updated[fieldId];
        console.log('🔄 handleFieldChange (field cleared):', fieldId, 'Deleted from formData');
      } else {
        updated[fieldId] = fieldValue;
        console.log('🔄 handleFieldChange (field updated):', fieldId, '=', fieldValue);
      }
      
      // Progress will be recalculated automatically in useEffect when formData changes
      return updated;
    });
    
    // ✅ Trigger saving/saved status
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

  // ✅ Helper function to trigger saving/saved status for any field change
  const triggerSaveStatus = async () => {
    try {
      setIsSaving(true);
      setIsSaved(false);

      // Simulate save operation
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setIsSaving(false);
      setIsSaved(true);

      // Hide saved status after 2 seconds
      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    } catch (error) {
      console.error('Error in save status:', error);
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
      setFormData(prevData => ({ ...prevData, [fieldId]: value }));

      // Save to backend
      await ApplicationService.saveScreenData(
        currentStepData.id,
        currentScreen.id,
        {
          [fieldId]: value,
        },
      );

      // Calculate progress based on current screen and updated form data
      const updatedFormData = { ...formData, [fieldId]: value };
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
    // ✅ BUT: Skip VerificationScreen if we're in editing mode (user already verified before)
    if (currentStepData.stepNumber === 1 && currentScreen.id === 'passport-review' && !isLogin && flowMode !== 'editing') {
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
    
    // ✅ If in editing mode and on passport-review screen, skip VerificationScreen and go to next step
    if (currentStepData.stepNumber === 1 && currentScreen.id === 'passport-review' && flowMode === 'editing') {
      console.log('➡️ Editing mode: Skipping VerificationScreen, moving to next step');
      
      // Continue to normal flow (next step or next screen within step)
      // Don't navigate to VerificationScreen since user already verified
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
        // ✅ Move to next screen within same step - progress will recalculate based on default values + draft
        const nextScreen = currentScreens[currentScreenIndex + 1];
        console.log('➡️ Moving to next screen:', nextScreen.title);

        // Re-init form data first (with default values + draft data)
        const initialData: Record<string, any> = {};
        
        // First, get default values from screen fields
        nextScreen.fields?.forEach(field => {
          if (field.defaultValue) {
            initialData[field.id] = field.defaultValue;
          }
        });
        
        // Then, merge with draft data if it exists
        const currentDraft = await getDraft();
        if (currentDraft) {
          // For passport-review screen, check draft.passport
          if (nextScreen.id === 'passport-review' && currentDraft.passport) {
            const passport = currentDraft.passport;
            if (passport.fullName) initialData.fullName = passport.fullName;
            if (passport.nationality) initialData.nationality = passport.nationality;
            if (passport.passportNumber) initialData.passportNumber = passport.passportNumber;
            if (passport.passportExpiry) initialData.passportExpiry = passport.passportExpiry;
            if (passport.dateOfBirth) initialData.dateOfBirth = passport.dateOfBirth;
          }
          // For personal-details screen, check draft.personal
          else if (nextScreen.id === 'personal-details' && currentDraft.personal) {
            const personal = currentDraft.personal;
            
            // ✅ Map draft fields to screen field IDs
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
            
            // ✅ Also check for any other fields that might be stored with screen field IDs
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
          else if (nextScreen.id === 'documents-upload') {
            console.log('📋 Loading documents-upload screen');
            console.log('📋 Current draft:', JSON.stringify(currentDraft, null, 2));
            console.log('📋 Draft.documents:', currentDraft?.documents);
            
            if (currentDraft?.documents) {
              const documents = currentDraft.documents;
              
              // ✅ FIRST: Check if documents are stored with screen field IDs directly (new format)
              // This is the format used by AddDocumentsStep when saving
              const fieldIds = nextScreen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) || [];
              console.log('📋 Screen file field IDs:', fieldIds);
              console.log('📋 All document keys in draft:', Object.keys(documents));
              
              fieldIds.forEach(fieldId => {
                const docValue = (documents as any)[fieldId];
                console.log(`📋 Checking field "${fieldId}":`, docValue);
                
                if (docValue) {
                  const value = docValue;
                  console.log(`📋 Found document with field ID "${fieldId}":`, JSON.stringify(value, null, 2));
                  
                  if (typeof value === 'string' && value.trim() !== '') {
                    // String URI - convert to file object
                    initialData[fieldId] = {
                      uri: value,
                      name: fieldId,
                      type: value.includes('.pdf') ? 'pdf' : 'image'
                    };
                    console.log(`✅ Converted string URI to file object for "${fieldId}"`);
                  } else if (typeof value === 'object' && value !== null) {
                    // Already a file object - store as-is, but ensure it has required properties
                    if (value.uri || (value.name && value.type)) {
                      initialData[fieldId] = value;
                      console.log(`✅ Using file object as-is for "${fieldId}"`);
                    } else {
                      console.log(`⚠️ File object for "${fieldId}" missing uri/name/type, skipping`);
                    }
                  }
                } else {
                  console.log(`❌ No document found for field "${fieldId}"`);
                }
              });
              
              // ✅ SECOND: Fallback to old format (URI properties) for backward compatibility
              // Screen field 'passport-photo' → draft.documents.passportPhotoUri
              if (!initialData['passport-photo'] && documents.passportPhotoUri) {
                const uriValue = documents.passportPhotoUri;
                console.log('📋 Found passportPhotoUri (old format):', uriValue);
                if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                  initialData['passport-photo'] = {
                    uri: uriValue,
                    name: 'passport-photo',
                    type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                  };
                  console.log('✅ Converted passportPhotoUri to file object');
                } else if (typeof uriValue === 'object' && uriValue !== null) {
                  initialData['passport-photo'] = uriValue;
                  console.log('✅ Using passportPhotoUri object as-is');
                }
              }
              
              // Screen field 'bank-statement' → draft.documents.bankStatementUri
              if (!initialData['bank-statement'] && documents.bankStatementUri) {
                const uriValue = documents.bankStatementUri;
                console.log('📋 Found bankStatementUri (old format):', uriValue);
                if (typeof uriValue === 'string' && uriValue.trim() !== '') {
                  initialData['bank-statement'] = {
                    uri: uriValue,
                    name: 'bank-statement',
                    type: uriValue.includes('.pdf') ? 'pdf' : 'image'
                  };
                  console.log('✅ Converted bankStatementUri to file object');
                } else if (typeof uriValue === 'object' && uriValue !== null) {
                  initialData['bank-statement'] = uriValue;
                  console.log('✅ Using bankStatementUri object as-is');
                }
              }
              
              // ✅ THIRD: Also check ALL keys in documents object (in case they're stored with unexpected keys)
              Object.keys(documents).forEach(key => {
                // Skip if we've already handled this field
                if (initialData[key]) {
                  console.log(`⏭️ Skipping "${key}" - already in initialData`);
                  return;
                }
                
                // Skip old format keys
                if (key === 'passportPhotoUri' || key === 'bankStatementUri') {
                  console.log(`⏭️ Skipping "${key}" - old format key`);
                  return;
                }
                
                const value = (documents as any)[key];
                if (value !== undefined && value !== null) {
                  console.log(`📋 Found unexpected document key "${key}":`, value);
                  // If it matches a field ID, use it
                  if (fieldIds.includes(key)) {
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
                }
              });
              
              console.log('📋 Final initialized formData for documents-upload:', JSON.stringify(initialData, null, 2));
            } else {
              console.log('⚠️ No documents found in draft');
            }
          }
          // For passport-upload screen, check draft.passport for passport file
          else if (nextScreen.id === 'passport-upload' && currentDraft.passport) {
            // Check for passport file in draft
            const passport = currentDraft.passport;
            // ✅ Check for passport-file field ID or passportFileUri
            const passportFileFieldId = nextScreen.fields?.find(f => f.fieldType === 'file')?.id || 'passport-file';
            if (passport.passportFileUri) {
              initialData[passportFileFieldId] = {
                uri: passport.passportFileUri,
                name: (passport as any).passportFileName || 'passport',
                type: (passport as any).fileType || 'image'
              };
            }
          }
        }
        
        console.log('➡️ Moving to next screen:', nextScreen.id);
        console.log('📋 Initializing formData with:', JSON.stringify(initialData, null, 2));
        console.log('📋 Fields with defaults:', nextScreen.fields?.filter(f => f.defaultValue).map(f => ({ id: f.id, defaultValue: f.defaultValue })));
        console.log('📋 Draft data merged:', currentDraft);
        
        // ✅ For documents-upload screen, log required fields
        if (nextScreen.id === 'documents-upload') {
          const requiredFields = nextScreen.fields?.filter(f => f.required) || [];
          console.log('📋 Required fields for documents-upload:', requiredFields.map(f => ({ id: f.id, type: f.fieldType })));
          console.log('📋 FormData keys:', Object.keys(initialData));
          requiredFields.forEach(field => {
            console.log(`📋 Field "${field.id}":`, initialData[field.id] ? 'PRESENT' : 'MISSING', initialData[field.id]);
          });
        }
        
        // Set screen and formData
        setCurrentScreen(nextScreen);
        setFormData(initialData);
        setFormErrors({});
        setTotalCompletedFields(0);
        
        // ✅ Calculate progress immediately based on initialized formData
        // This ensures progress is set correctly even before useEffect runs
        const nextScreenProgress = ApplicationService.calculateStepProgress(
          nextScreen,
          initialData,
        );
        console.log('📊 Next screen - progress calculated:', nextScreenProgress + '%');
        console.log('📊 FormData used for calculation:', JSON.stringify(initialData, null, 2));
        setCurrentProgress(nextScreenProgress);
        
        // ✅ Progress will also be recalculated automatically by useEffect when formData/currentScreen changes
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
            console.log('📋 Loading documents-upload screen (new step navigation)');
            console.log('📋 Draft.documents:', documents);
            
            const fieldIds = firstScreen.fields?.filter(f => f.fieldType === 'file').map(f => f.id) || [];
            console.log('📋 Screen file field IDs:', fieldIds);
            console.log('📋 All document keys in draft:', Object.keys(documents));
            
            fieldIds.forEach(fieldId => {
              const docValue = (documents as any)[fieldId];
              console.log(`📋 Checking field "${fieldId}":`, docValue);
              
              if (docValue) {
                const value = docValue;
                if (typeof value === 'string' && value.trim() !== '') {
                  initialData[fieldId] = {
                    uri: value,
                    name: fieldId,
                    type: value.includes('.pdf') ? 'pdf' : 'image'
                  };
                  console.log(`✅ Converted string URI to file object for "${fieldId}"`);
                } else if (typeof value === 'object' && value !== null) {
                  if (value.uri || (value.name && value.type)) {
                    initialData[fieldId] = value;
                    console.log(`✅ Using file object as-is for "${fieldId}"`);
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
            
            console.log('📋 Final initialized formData for documents-upload (new step):', JSON.stringify(initialData, null, 2));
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
        
        console.log('➡️ Moving to new step:', nextStep.title, 'Screen:', firstScreen.id);
        console.log('📋 Initializing formData:', JSON.stringify(initialData, null, 2));
        
        setFormData(initialData);
        setFormErrors({});
        setTotalCompletedFields(0);
        
        // ✅ Calculate progress immediately based on initialized formData
        const firstScreenProgress = ApplicationService.calculateStepProgress(
          firstScreen,
          initialData,
        );
        console.log('📊 New step - progress calculated:', firstScreenProgress + '%');
        setCurrentProgress(firstScreenProgress);

        handleShowToast('Step completed successfully!', 'success');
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
    console.log('📎 Saving file to formData:', id, file);

    // Update form data - progress will be recalculated automatically in useEffect
    setFormData(prev => {
      const updated = { ...prev };
      
      // ✅ If file is null or undefined, delete the field from formData (for proper progress calculation)
      // Otherwise, store the file object
      if (file === null || file === undefined) {
        delete updated[id];
        console.log('📎 Passport file removed:', id, 'Deleted from formData');
      } else {
        updated[id] = file; // ✅ store uploaded file as field value
        console.log('📎 Passport file uploaded:', id, 'Updated formData');
      }
      
      console.log('📎 Updated formData:', updated);
      return updated;
    });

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
      
      // ✅ Initialize formData with draft data for the passport-review screen
      const initialData: Record<string, any> = {};
      
      // First, get default values from screen fields
      if (passportReview?.fields) {
        passportReview.fields.forEach(field => {
          if (field.defaultValue) {
            initialData[field.id] = field.defaultValue;
          }
        });
      }
      
      // Then, merge with draft data if it exists
      if (d && passportReview) {
        if (passportReview.id === 'passport-review' && d.passport) {
          const passport = d.passport;
          if (passport.fullName) initialData.fullName = passport.fullName;
          if (passport.nationality) initialData.nationality = passport.nationality;
          if (passport.passportNumber) initialData.passportNumber = passport.passportNumber;
          if (passport.passportExpiry) initialData.passportExpiry = passport.passportExpiry;
          if (passport.dateOfBirth) initialData.dateOfBirth = passport.dateOfBirth;
        }
      }
      
      console.log('📋 Edit mode - formData initialization:', initialData);
      setFormData(initialData);
      
      // ✅ Calculate progress based on initialized formData
      if (passportReview) {
        const initialProgress = ApplicationService.calculateStepProgress(
          passportReview,
          initialData,
        );
        console.log('📊 Edit mode - initial progress calculated:', initialProgress + '%');
        setCurrentProgress(initialProgress);
      } else {
        setCurrentProgress(0);
      }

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
                // ✅ Get the field ID from current screen
                const fieldId = id; // id should match the field id from screen config
                
                // ✅ Update formData immediately so progress calculation can react
                // Use functional update to ensure we have the latest formData state
                setFormData(prev => {
                  const updated = { ...prev };
                  
                  // If file is null, delete the field from formData (for proper progress calculation)
                  // Otherwise, store the file object
                  if (file === null || file === undefined) {
                    delete updated[fieldId];
                    console.log('📎 Documents file removed:', fieldId, 'Deleted from formData');
                  } else {
                    updated[fieldId] = file; // Store file object in formData
                    console.log('📎 Documents file uploaded:', fieldId, 'Updated formData');
                  }
                  
                  // Log all document fields to verify both files are present
                  const documentFieldIds = currentScreen?.fields
                    ?.filter(f => f.fieldType === 'file')
                    ?.map(f => f.id) || [];
                  console.log('📎 All document fields after update:', documentFieldIds.map(fid => ({
                    id: fid,
                    exists: fid in updated,
                    hasFile: updated[fid] ? 'yes' : 'no'
                  })));
                  
                  console.log('📎 Updated formData:', updated);
                  return updated;
                });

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
                        console.log('📎 Document field synced from draft:', docId);
                      }
                    });
                    
                    // Log all document fields to verify synchronization
                    console.log('📎 Documents synced from draft, formData:', documentFieldIds.map(id => ({
                      id,
                      exists: id in updated,
                      hasFile: updated[id] ? 'yes' : 'no'
                    })));
                    
                    return updated;
                  });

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
                // ✅ Update formData immediately so progress calculation can react
                setFormData(prev => {
                  const updated = { ...prev };
                  
                  // ✅ For file fields: if value is null, delete the field
                  // For text fields: if empty string, delete the field
                  if (value === null || value === undefined) {
                    delete updated[id];
                    console.log('🔄 Field removed (PersonalDetails):', id, 'Deleted from formData');
                  } else if (typeof value === 'string' && value.trim() === '') {
                    delete updated[id];
                    console.log('🔄 Field cleared (PersonalDetails):', id, 'Deleted from formData');
                  } else if (typeof value === 'object' && value !== null) {
                    // File object - store as-is
                    updated[id] = value;
                    console.log('🔄 File uploaded (PersonalDetails):', id, 'Updated in formData');
                  } else {
                    // Text value - store trimmed string
                    updated[id] = String(value).trim();
                    console.log('🔄 Field updated (PersonalDetails):', id, '=', String(value).trim());
                  }
                  
                  return updated;
                });
                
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

          // Note: formData should already be initialized with draft data in loadApplicationConfig
          // This mergedInitialValues is used for the ReviewPassportStep component props
          // Progress calculation will use formData which is updated separately


          return (
            <ReviewPassportStep
              initialValues={mergedInitialValues}
              onFieldChange={async (id, v) => {
                // ✅ Update formData immediately so progress calculation can react
                setFormData(prev => {
                  const updated = { ...prev };
                  
                  // ✅ Normalize value: convert to string and trim
                  const fieldValue = v !== undefined && v !== null ? String(v).trim() : '';
                  
                  // ✅ If field is cleared (empty string), delete it from formData
                  // Progress calculation will treat missing fields as incomplete
                  if (fieldValue === '') {
                    delete updated[id];
                    console.log('🔄 Field cleared (ReviewPassport):', id, 'Deleted from formData');
                  } else {
                    updated[id] = fieldValue;
                    console.log('🔄 Field updated (ReviewPassport):', id, '=', fieldValue);
                  }
                  
                  console.log('📋 Updated formData:', JSON.stringify(updated, null, 2));
                  return updated;
                });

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
                setFormData(prev => {
                  const updated = {
                    ...prev,
                    [id]: file || null, // Update the field value in formData
                  };
                  return updated;
                });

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
                setFormData(prev => {
                  const fieldValue = value !== undefined && value !== null ? String(value) : '';
                  const updated = {
                    ...prev,
                    [id]: fieldValue, // Update the field value in formData
                  };
                  console.log('🔄 Field updated (onFieldUpdate):', id, '=', value, '→', fieldValue, 'Complete?', fieldValue.trim() !== '');
                  return updated;
                });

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
          totalSteps={applicationConfig.steps.length}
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
