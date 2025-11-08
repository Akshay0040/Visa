import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import DocumentScanner from 'react-native-document-scanner-plugin';
// Try to import TextRecognition, but handle if it's not linked
let TextRecognition: any = null;
try {
  const TextRecognitionModule = require('@react-native-ml-kit/text-recognition');
  TextRecognition = TextRecognitionModule.default || TextRecognitionModule;
} catch (error) {
  console.warn(
    'TextRecognition library not available at import time - will check at runtime',
  );
  TextRecognition = null;
}
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { useTranslation } from 'react-i18next';

interface AddPassportStepProps {
  initialValues?: any;
  onFileUploaded: (file: any) => void;
  onProgressUpdate: (completedFields: number) => void;
  onFieldChange?: (fieldId: string, value: any) => void;
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface UploadedFile {
  type: 'image' | 'pdf';
  name: string;
  uri: string;
  size?: number;
}

const AddPassportStep: React.FC<AddPassportStepProps> = ({
  initialValues,
  onFileUploaded,
  onProgressUpdate,
  onFieldChange,
  onShowToast,
}) => {
  const { t } = useTranslation();
  const [isFileUploaded, setIsFileUploaded] = useState(
    initialValues?.passport?.passportFileUri ? true : false
  );
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(() => {

    if (initialValues?.passport?.passportFileUri) {
      return {
        uri: initialValues.passport.passportFileUri,
        name: initialValues.passport.passportFileName || "passport",
        type: initialValues.passport.fileType || "image",
      };
    }
    return null;
  });

  // ✅ Sync when editing (load previously saved passport file)
  React.useEffect(() => {
    if (initialValues?.passport?.passportFileUri) {
      setUploadedFile({
        uri: initialValues.passport.passportFileUri,
        name: initialValues.passport.passportFileName || "passport",
        type: initialValues.passport.fileType || "image",
      });
      setIsFileUploaded(true);
      onProgressUpdate(1);
    }
  }, [initialValues]);
  const [isVerifying, setIsVerifying] = useState(false);

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );

        if (hasPermission) {
          return true;
        }

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to camera to scan passport',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const result = await request(PERMISSIONS.IOS.CAMERA);
        return result === RESULTS.GRANTED;
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  };

  // Verify if the scanned document is a passport
  // Returns: true if passport, false if not passport, null if OCR unavailable
  const verifyPassport = async (imageUri: string): Promise<boolean | null> => {
    try {
      console.log('Verifying passport from URI:', imageUri);

      // Try to use TextRecognition if available, or try to require it dynamically
      let recognitionModule = TextRecognition;
      if (!recognitionModule) {
        try {
          const TextRecognitionModule = require('@react-native-ml-kit/text-recognition');
          recognitionModule =
            TextRecognitionModule.default || TextRecognitionModule;
        } catch (requireError) {
          console.warn(
            'TextRecognition library not available - OCR verification disabled',
          );
          console.warn(
            'To enable OCR verification, please rebuild the app after linking the package',
          );
          // Return null to indicate manual confirmation needed
          return null;
        }
      }

      // Perform OCR on the image
      const result = await recognitionModule.recognize(imageUri);
      const ocrText = result.text || '';
      console.log('OCR Result:', ocrText);
      console.log('OCR Text Length:', ocrText.length);

      // Normalize text: remove extra spaces, normalize special characters
      const normalizedText = ocrText
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/[^\w\s<>-]/g, ' ') // Replace special chars except <, >, - with space
        .trim();

      // Check if OCR returned any meaningful text
      // Require at least 20 characters to ensure we have enough content to verify
      if (!normalizedText || normalizedText.length < 20) {
        console.log(
          'Insufficient text extracted from image - cannot verify passport',
        );
        console.log('Extracted text length:', normalizedText.length);
        return false;
      }

      // Keep original text for MRZ detection (MRZ is typically uppercase)
      const originalText = ocrText;
      // Convert to lowercase for keyword matching
      const extractedText = normalizedText.toLowerCase();

      console.log(
        'Normalized text (first 200 chars):',
        extractedText.substring(0, 200),
      );

      // Primary passport keywords (strong indicators) - exact and partial matches
      const primaryKeywords = [
        'passport',
        'passeport',
        'pasaporte',
        'reisepass',
        'passaporto',
        'paszport', // Polish
        'جواز', // Arabic for passport
        'паспорт', // Russian
        'pasaport', // Turkish
      ];

      // Secondary passport keywords (document fields) - passport-specific only
      // Removed generic terms that could appear in QR codes or other documents
      const secondaryKeywords = [
        // Document type indicators (passport-specific)
        'type/tipo',
        'document type',
        'doc type',
        // Name fields (passport-specific format)
        'surname',
        'family name',
        'given names',
        // Personal info (passport-specific)
        'nationality',
        'country code',
        'date of birth',
        'dob',
        'place of birth',
        'pob',
        // Issue/Expiry (passport-specific)
        'date of issue',
        'issue date',
        'date of expiry',
        'expiry date',
        'expiration date',
        // Document numbers (passport-specific)
        'passport no',
        'passport number',
        'passport #',
        'passport no.',
        // Authority (passport-specific)
        'issuing authority',
        // Personal number (passport-specific)
        'personal no',
        'personal number',
      ];

      // Enhanced MRZ patterns - passport-specific only
      // QR codes won't have these specific patterns
      const mrzPatterns = [
        /p\s*<[a-z]{3}/i, // P< followed by country code (3 letters) - most specific
        /p<[a-z]{2,3}[a-z0-9<]{20,}/i, // P< followed by country code + MRZ data
      ];

      // Additional MRZ validation - check for passport MRZ characteristics
      // MRZ lines are typically 44 characters, have specific format
      const hasLongMRZLine = /[a-z0-9]{40,}/i.test(originalText); // Long alphanumeric line
      const hasMultipleLessThan = /<{2,}/.test(originalText); // Multiple < characters

      // Check for MRZ patterns - require strong evidence
      let hasMRZ = false;
      for (const pattern of mrzPatterns) {
        if (pattern.test(originalText) || pattern.test(extractedText)) {
          hasMRZ = true;
          console.log('Found MRZ pattern:', pattern.toString());
          break;
        }
      }

      // Also check if we have both long MRZ line and multiple < characters (strong MRZ indicator)
      // This combination is very specific to passport MRZ
      if (hasLongMRZLine && hasMultipleLessThan) {
        hasMRZ = true;
        console.log('Found MRZ characteristics: long line + multiple <');
      }

      // Count primary keywords with word boundary matching (more precise)
      let primaryMatches = 0;
      const foundPrimaryKeywords: string[] = [];
      for (const keyword of primaryKeywords) {
        const keywordLower = keyword.toLowerCase();
        // Use word boundary regex to ensure we match the whole word, not part of another word
        // This prevents false matches like "passport" in "passportable" or other words
        const wordBoundaryRegex = new RegExp(
          `\\b${keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
          'i',
        );
        if (wordBoundaryRegex.test(extractedText)) {
          primaryMatches++;
          foundPrimaryKeywords.push(keyword);
          console.log('Found primary keyword:', keyword);
        }
      }

      // Count secondary keywords with flexible matching (OCR-friendly)
      let secondaryMatches = 0;
      const foundSecondaryKeywords: string[] = [];
      for (const keyword of secondaryKeywords) {
        const keywordLower = keyword.toLowerCase();
        // For single words, use word boundary to avoid false matches
        // For multi-word phrases, be flexible - OCR might have spacing issues
        if (keywordLower.includes(' ') || keywordLower.includes('/')) {
          // Multi-word phrase - check for phrase match (allowing OCR variations)
          // Remove spaces and check if all words appear in sequence
          const words = keywordLower.split(/[\s\/]+/).filter(w => w.length > 0);
          if (words.length > 1) {
            // Check if all words appear in order (flexible spacing for OCR)
            let allWordsFound = true;
            let lastIndex = -1;
            for (const word of words) {
              const index = extractedText.indexOf(word, lastIndex + 1);
              if (index === -1) {
                allWordsFound = false;
                break;
              }
              lastIndex = index;
            }
            if (allWordsFound) {
              secondaryMatches++;
              foundSecondaryKeywords.push(keyword);
              console.log('Found secondary keyword:', keyword);
            }
          } else {
            // Single word in phrase format - use simple includes
            if (extractedText.includes(keywordLower)) {
              secondaryMatches++;
              foundSecondaryKeywords.push(keyword);
              console.log('Found secondary keyword:', keyword);
            }
          }
        } else {
          // Single word - use word boundary for precision
          const wordBoundaryRegex = new RegExp(
            `\\b${keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
            'i',
          );
          if (wordBoundaryRegex.test(extractedText)) {
            secondaryMatches++;
            foundSecondaryKeywords.push(keyword);
            console.log('Found secondary keyword:', keyword);
          }
        }
      }

      const totalKeywordMatches = primaryMatches + secondaryMatches;

      // Check if the word "passport" appears anywhere in the text (case-insensitive)
      // This helps catch variations or OCR errors
      const hasPassportWord =
        /passport|passeport|pasaporte|reisepass|passaporto|paszport|pasaport/i.test(
          extractedText,
        );

      // Detect programming code - reject if code patterns are found
      const codeKeywords = [
        'function',
        'const',
        'var',
        'let',
        'class',
        'import',
        'export',
        'return',
        'if',
        'else',
        'for',
        'while',
        'switch',
        'case',
        'break',
        'continue',
        'async',
        'await',
        'promise',
        'then',
        'catch',
        'finally',
        'interface',
        'type',
        'enum',
        'extends',
        'implements',
        'abstract',
        'public',
        'private',
        'protected',
        'static',
        'void',
        'null',
        'undefined',
        'true',
        'false',
        'boolean',
        'string',
        'number',
        'array',
        'object',
        'console',
        'log',
        'error',
        'warn',
        'debug',
        'react',
        'component',
        'props',
        'state',
        'usestate',
        'useeffect',
        'javascript',
        'typescript',
        'python',
        'java',
        'cpp',
        'csharp',
        'html',
        'css',
        'jsx',
        'tsx',
        'json',
        'xml',
      ];

      const codePatterns = [
        /function\s+\w+\s*\(/, // function declarations
        /const\s+\w+\s*=/, // const declarations
        /=>/, // arrow functions
        /[{}]{2,}/, // Multiple braces
        /\/\/.*/, // Comments
        /\/\*.*\*\//, // Block comments
        /\.js|\.ts|\.jsx|\.tsx|\.py|\.java|\.cpp|\.cs/, // File extensions
        /import\s+.*from/, // Import statements
        /export\s+(default\s+)?(function|class|const)/, // Export statements
        /class\s+\w+/, // Class declarations
        /console\.(log|error|warn)/, // Console statements
        /=>\s*{/, // Arrow function with body
        /;\s*$/, // Semicolons at end of lines
      ];

      let codeMatches = 0;
      const foundCodeKeywords: string[] = [];
      for (const keyword of codeKeywords) {
        const keywordRegex = new RegExp(`\\b${keyword}\\b`, 'i');
        if (keywordRegex.test(extractedText)) {
          codeMatches++;
          foundCodeKeywords.push(keyword);
        }
      }

      let hasCodePattern = false;
      for (const pattern of codePatterns) {
        if (pattern.test(originalText) || pattern.test(extractedText)) {
          hasCodePattern = true;
          break;
        }
      }

      // Detect code documents - if we have code patterns (very specific to code), reject immediately
      // Code patterns like =>, import/export, function declarations are definitive
      const hasDefinitiveCodePatterns =
        hasCodePattern &&
        (/=>/.test(originalText) || // Arrow functions
          /import\s+.*from/i.test(originalText) || // Import statements
          /export\s+/i.test(originalText) || // Export statements
          /function\s+\w+\s*\(/i.test(originalText) || // Function declarations
          /class\s+\w+/i.test(originalText)); // Class declarations

      // If we have 3+ code keywords OR definitive code patterns, reject as code
      const isCodeDocument = codeMatches >= 3 || hasDefinitiveCodePatterns;

      console.log('=== PASSPORT VERIFICATION RESULTS ===');
      console.log('Code keyword matches:', codeMatches);
      console.log('Found code keywords:', foundCodeKeywords);
      console.log('Has code pattern:', hasCodePattern);
      console.log('Has definitive code patterns:', hasDefinitiveCodePatterns);
      console.log('Is code document (will reject):', isCodeDocument);
      console.log('Primary keyword matches:', primaryMatches);
      console.log('Secondary keyword matches:', secondaryMatches);
      console.log('Total keyword matches:', totalKeywordMatches);
      console.log('Found primary keywords:', foundPrimaryKeywords);
      console.log('Found secondary keywords:', foundSecondaryKeywords);
      console.log('Has MRZ:', hasMRZ);
      console.log('Has passport word:', hasPassportWord);
      console.log('Total text length:', extractedText.length);
      console.log('Text sample:', extractedText.substring(0, 100));

      // REJECT CODE DOCUMENTS FIRST - if code is detected, immediately reject
      if (isCodeDocument) {
        console.warn('Document appears to be programming code - REJECTED');
        console.warn(
          'Code indicators found:',
          codeMatches,
          'keywords, patterns:',
          hasCodePattern,
        );
        return false;
      }

      // VERY STRICT verification logic - ONLY accepts clear passport documents:
      // Option 1: MRZ pattern found (strongest indicator - almost always a passport)
      // Option 2: Primary keyword (passport word) + at least 3 secondary keywords (passport fields)
      // Option 3: At least 5 secondary keywords (multiple passport-specific fields together)
      // Option 4: At least 2 secondary keywords + MRZ (passport fields + MRZ)

      // IMPORTANT: Just having text is NOT enough - must have strong passport-specific evidence
      // Removed all lenient options that could accept generic documents with just text
      const isPassport =
        hasMRZ ||
        (primaryMatches >= 1 && secondaryMatches >= 3) ||
        secondaryMatches >= 5 ||
        (secondaryMatches >= 2 && hasMRZ);

      // Additional validation: Even if we have some matches, ensure we're not just matching generic text
      // If we have primary keyword but insufficient secondary keywords, reject
      if (primaryMatches >= 1 && secondaryMatches < 3 && !hasMRZ) {
        console.warn(
          '=== REJECTED: Has passport word but insufficient passport fields ===',
        );
        console.warn('Required: Passport word + 3+ passport fields, or MRZ');
        console.warn(
          'Found: Passport word +',
          secondaryMatches,
          'passport fields',
        );
        return false;
      }

      console.log('=== VERIFICATION RESULT:', isPassport, '===');

      if (!isPassport) {
        console.warn(
          '=== REJECTED: Document does not meet passport verification criteria ===',
        );
        console.warn('Required evidence:');
        console.warn('  - MRZ pattern, OR');
        console.warn('  - Passport word + 3+ passport fields, OR');
        console.warn('  - 5+ passport fields');
        console.warn('Found:');
        console.warn('  - MRZ:', hasMRZ);
        console.warn('  - Passport word:', primaryMatches >= 1);
        console.warn('  - Passport fields:', secondaryMatches);
        console.warn('To help debug, please check the OCR text above');
      } else {
        console.log('=== ACCEPTED: Document verified as passport ===');
      }

      return isPassport;
    } catch (error: any) {
      console.error('Error verifying passport:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));

      // Check if the error is about the package not being linked
      const errorMessage = error?.message || '';
      const isLinkingError =
        errorMessage.includes("doesn't seem to be linked") ||
        errorMessage.includes('not linked') ||
        (errorMessage.includes('package') && errorMessage.includes('linked'));

      if (isLinkingError) {
        console.warn(
          'OCR library not properly linked - manual confirmation required',
        );
        console.warn(
          'To fix: Rebuild the app after ensuring the package is properly linked',
        );
        // Return null to indicate manual confirmation is needed
        return null;
      }

      // If OCR fails completely, we cannot verify it's a passport
      console.warn('OCR verification failed - cannot verify passport');
      return false;
    }
  };

  const handleUploadFromDevice = async () => {
    try {
      console.log('Starting file upload process...');

      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
        allowMultiSelection: false,
      });

      console.log('Document picker result:', result);

      if (result && result.length > 0) {
        const file = result[0];
        console.log('Selected file:', file);

        // Verify it's a passport - only images can be verified via OCR
        // PDFs are allowed but user should ensure it's a passport
        if (file.type?.includes('image')) {
          setIsVerifying(true);
          const verificationResult = await verifyPassport(file.uri);
          setIsVerifying(false);

          // If verification returns null, OCR library isn't linked - show manual confirmation
          if (verificationResult === null) {
            Alert.alert(
              'Manual Confirmation Required',
              'OCR verification is not available. Please confirm that the uploaded image is a valid passport document.\n\nNote: To enable automatic verification, rebuild the app after linking the OCR library.',
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                },
                {
                  text: 'Confirm - It is a Passport',
                  onPress: () => {
                    const uploadedFile: UploadedFile = {
                      type: 'image',
                      name: file.name || 'passport',
                      uri: file.uri,
                      size: file.size || undefined,
                    };

                    setIsFileUploaded(true);
                    setUploadedFile(uploadedFile);
                    onFileUploaded(uploadedFile);
                    // ✅ Tell parent that passport-file is completed
                    onFieldChange?.('passport', {
                      passportFileUri: uploadedFile.uri,
                      passportFileName: uploadedFile.name,
                      fileType: uploadedFile.type
                    });
                    onProgressUpdate(1);
                    onShowToast?.('Passport uploaded successfully', 'success');
                  },
                },
              ],
            );
            return;
          }

          if (!verificationResult) {
            Alert.alert(
              'Invalid Document',
              'The uploaded image does not appear to be a passport. Please upload a valid passport document.\n\nMake sure:\n• The passport is clearly visible\n• All text is readable\n• The document is not blurry or damaged\n• The passport photo page is fully visible\n\nCheck the console logs for detailed verification information.',
              [{ text: 'OK' }],
            );
            return;
          }
        } else if (file.type?.includes('pdf')) {
          // For PDFs, verify it's a passport document
          // Check file name for passport keywords
          const fileName = (file.name || '').toLowerCase();
          const passportKeywords = ['passport', 'visa', 'travel', 'document'];
          const hasPassportKeyword = passportKeywords.some(keyword =>
            fileName.includes(keyword),
          );

          // If file name doesn't suggest passport, show stricter warning
          if (!hasPassportKeyword) {
            Alert.alert(
              'Invalid Document',
              'The uploaded PDF does not appear to be a passport document. Only valid passport documents can be uploaded.\n\nPlease ensure:\n• The PDF contains a passport document\n• The passport photo/info page is clearly visible\n• All passport details are readable\n\nIf this is indeed a passport document, please rename the file to include "passport" in the filename.',
              [{ text: 'OK' }],
            );
            return;
          }

          // For PDFs with passport keywords, show confirmation
          Alert.alert(
            'PDF Document Confirmation',
            'Please confirm that the uploaded PDF contains a valid passport document. Only passport documents are accepted.\n\nMake sure:\n• The PDF contains the passport photo/info page\n• All passport details are clearly visible\n• The document is not expired or damaged',
            [
              {
                text: 'Cancel',
                style: 'cancel',
              },
              {
                text: 'Confirm - It is a Passport',
                onPress: () => {
                  const uploadedFile: UploadedFile = {
                    type: 'pdf',
                    name: file.name || 'passport',
                    uri: file.uri,
                    size: file.size || undefined,
                  };

                  setIsFileUploaded(true);
                  setUploadedFile(uploadedFile);
                  onFileUploaded(uploadedFile);
                  onFieldChange?.('passport-file', uploadedFile);
                  onProgressUpdate(1);
                  onShowToast?.('Passport uploaded successfully', 'success');
                },
              },
            ],
          );
          return;
        }

        // Only reach here if image verification passed
        const uploadedFile: UploadedFile = {
          type: file.type?.includes('pdf') ? 'pdf' : 'image',
          name: file.name || 'passport',
          uri: file.uri,
          size: file.size || undefined,
        };

        setIsFileUploaded(true);
        setUploadedFile(uploadedFile);
        onFileUploaded(uploadedFile);
        // ✅ Tell parent that passport-file is completed

        onFieldChange?.('passport', {
          passportFileUri: uploadedFile.uri,
          passportFileName: uploadedFile.name,
          fileType: uploadedFile.type
        });
        onProgressUpdate(1);
        onShowToast?.('Passport uploaded successfully', 'success');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      setIsVerifying(false);

      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        (error as any).code === 'DOCUMENT_PICKER_CANCELED'
      ) {
        console.log('User cancelled document picker');
        return;
      }

      if (error && typeof error === 'object' && 'message' in error) {
        const errorMessage = (error as any).message;
        if (errorMessage && errorMessage.includes('permission')) {
          Alert.alert(
            'Permission Required',
            'Please grant storage permission in your device settings to select files.',
          );
          return;
        }
      }

      Alert.alert('Error', `Failed to select file: ${error}`);
    }
  };

  const handleScanWithCamera = async () => {
    try {
      console.log('Starting passport scanner...');

      const hasPermission = await requestCameraPermission();
      console.log('Camera permission granted:', hasPermission);

      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to scan passport. Please grant camera permission in your device settings.',
        );
        return;
      }

      // Launch document scanner
      const { scannedImages } = await DocumentScanner.scanDocument({
        maxNumDocuments: 1,
        croppedImageQuality: 100,
      });

      console.log('Scanned images:', scannedImages);

      if (scannedImages && scannedImages.length > 0) {
        const scannedUri = scannedImages[0];

        // Verify the scanned document is a passport
        setIsVerifying(true);
        const verificationResult = await verifyPassport(scannedUri);
        setIsVerifying(false);

        // If verification returns null, OCR library isn't linked - show manual confirmation
        if (verificationResult === null) {
          Alert.alert(
            'Manual Confirmation Required',
            'OCR verification is not available. Please confirm that the scanned document is a valid passport.\n\nNote: To enable automatic verification, rebuild the app after linking the OCR library.',
            [
              {
                text: 'Cancel',
                style: 'cancel',
              },
              {
                text: 'Try Again',
                onPress: () => handleScanWithCamera(),
              },
              {
                text: 'Confirm - It is a Passport',
                onPress: () => {
                  const uploadedFile: UploadedFile = {
                    type: 'image',
                    name: 'passport_scan.jpg',
                    uri: scannedUri,
                  };

                  setIsFileUploaded(true);
                  setUploadedFile(uploadedFile);
                  onFileUploaded(uploadedFile);
                  onFieldChange?.('passport-file', uploadedFile);
                  onProgressUpdate(1);
                  onShowToast?.('Passport scanned successfully', 'success');
                },
              },
            ],
          );
          return;
        }

        if (!verificationResult) {
          Alert.alert(
            'Invalid Document',
            'The scanned document does not appear to be a passport. Only passport documents can be uploaded.\n\nPlease ensure:\n• You are scanning the passport photo/info page\n• The passport is clearly visible and flat\n• All text and details are readable\n• The document is well-lit without glare\n• The entire passport page is in frame\n\nCheck the console logs for detailed verification information.',
            [
              {
                text: 'Try Again',
                onPress: () => handleScanWithCamera(),
              },
              {
                text: 'Cancel',
                style: 'cancel',
              },
            ],
          );
          return;
        }

        const uploadedFile: UploadedFile = {
          type: 'image',
          name: 'passport_scan.jpg',
          uri: scannedUri,
        };

        setIsFileUploaded(true);
        setUploadedFile(uploadedFile);
        onFileUploaded(uploadedFile);
        onFieldChange?.('passport-file', uploadedFile);
        onProgressUpdate(1);
        onShowToast?.('Passport scanned successfully', 'success');
      } else {
        onShowToast?.('No document detected. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error scanning document:', error);
      setIsVerifying(false);

      // User cancelled the scanner
      if (error && typeof error === 'object' && 'message' in error) {
        const errorMessage = (error as any).message;
        if (errorMessage && errorMessage.toLowerCase().includes('cancel')) {
          console.log('User cancelled scanner');
          return;
        }
      }

      Alert.alert(
        'Error',
        'Failed to scan passport. Please try again or upload from device.',
      );
    }
  };

  const handleRemoveFile = () => {
    Alert.alert(
      'Remove Passport',
      'Are you sure you want to remove the uploaded passport?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setIsFileUploaded(false);
            setUploadedFile(null);
            
            // ✅ Call onFileUploaded with null to update formData in parent (for progress calculation)
            onFileUploaded(null);
            
            // ✅ Also update draft
            onFieldChange?.('passport', {
              passportFileUri: null,
              passportFileName: null,
              fileType: null,
            });
            
            // Progress will be calculated from formData automatically
            onProgressUpdate(0);
            onShowToast?.('Passport removed', 'info');
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.uploadContainer}>
        {/* Passport Icon */}
        <View style={styles.iconContainer}>
          <Image
            source={require('../../../assets/passport.png')}
            style={styles.passportImg}
          />
        </View>

        {/* Title */}
        {!isFileUploaded ? (
          <Text style={styles.title}>{t('add_passport_title')}</Text>
        ) : (
          <Text style={styles.sucessTitle}>
            {t('add_passport_success_title')}
          </Text>
        )}

        {/* Helper Text */}
        <Text style={styles.helperText}>{t('add_passport_helper_text')}</Text>
        {!isFileUploaded && (
          <Text style={styles.instructionText}>
            {t('add_passport_instruction_text')}
          </Text>
        )}

        {/* Verifying Loader */}
        {isVerifying && (
          <View style={styles.verifyingContainer}>
            <ActivityIndicator size="large" color="#0080FF" />
            <Text style={styles.verifyingText}>
              {t('add_passport_verifying_text')}
            </Text>
          </View>
        )}

        {isFileUploaded && !isVerifying && (
          <>
            {/* File Preview */}
            <View style={styles.filePreviewContainer}>
              {uploadedFile?.type === 'image' ? (
                <Image
                  source={{ uri: uploadedFile.uri }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.pdfPreview}>
                  <Text style={styles.pdfIcon}>📄</Text>
                  <Text style={styles.pdfFileName}>{uploadedFile?.name}</Text>
                </View>
              )}
            </View>

            {/* Remove Link */}
            <TouchableOpacity
              onPress={handleRemoveFile}
              style={styles.removeButton}
            >
              <Text style={styles.removeText}>{t('add_passport_remove')}</Text>
            </TouchableOpacity>
          </>
        )}

        {!isFileUploaded && !isVerifying && (
          <>
            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleUploadFromDevice}
                activeOpacity={0.8}>
                <View>
                  <Image
                    source={require('../../../assets/upload_passport.png')}
                    style={styles.uploadIcon}
                  />
                </View>
                <Text style={styles.primaryButtonText}>
                  {t('add_passport_upload_from_device')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleScanWithCamera}
                activeOpacity={0.8}>
                <View>
                  <Image
                    source={require('../../../assets/camera.png')}
                    style={styles.cameraIcon}
                  />
                </View>
                <Text style={styles.secondaryButtonText}>
                  {t('add_passport_scan_with_camera')}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Supported File Types */}
        <Text style={styles.fileTypesText}>
          {t('add_passport_supported_files')}
        </Text>
      </View>
    </View>
  );
};

export default AddPassportStep;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: ScaleFont(30),
  },
  uploadContainer: {
    paddingVertical: ScaleFont(60),
    paddingHorizontal: ScaleFont(50),
    borderWidth: ScaleFont(1),
    borderColor: '#BDBFC1',
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  iconContainer: {
    marginBottom: ScaleFont(10),
  },
  passportImg: {
    width: ScaleFont(60),
    height: ScaleFont(80),
    resizeMode: 'contain',
  },
  title: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  sucessTitle: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#07A654',
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  helperText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(20),
  },
  instructionText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    textAlign: 'center',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(20),
  },
  verifyingContainer: {
    alignItems: 'center',
    marginVertical: ScaleFont(20),
  },
  verifyingText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
    marginTop: ScaleFont(10),
  },
  buttonContainer: {
    width: '100%',
    marginBottom: ScaleFont(16),
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0080FF',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    marginBottom: ScaleFont(12),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    borderWidth: ScaleFont(1),
    borderColor: '#BDBFC1',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
  },
  uploadIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
    marginRight: ScaleFont(8),
  },
  cameraIcon: {
    width: ScaleFont(25),
    height: ScaleFont(20),
    resizeMode: 'cover',
    marginRight: ScaleFont(8),
  },
  primaryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  fileTypesText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#BDBFC1',
    textAlign: 'center',
  },
  filePreviewContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: ScaleFont(16),
  },
  imagePreview: {
    width: ScaleFont(200),
    height: ScaleFont(120),
    borderRadius: ScaleFont(8),
    backgroundColor: '#F5F5F5',
  },
  pdfPreview: {
    width: ScaleFont(200),
    height: ScaleFont(120),
    backgroundColor: '#F5F5F5',
    borderRadius: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: ScaleFont(1),
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  pdfIcon: {
    fontSize: ScaleFont(32),
    marginBottom: ScaleFont(8),
  },
  pdfFileName: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#374151',
    textAlign: 'center',
  },
  removeButton: {
    marginBottom: ScaleFont(16),
  },
  removeText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#EF4444',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});