import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

const SecurityNote: React.FC = () => {
  const { t } = useTranslation();
  const [containerWidth, setContainerWidth] = useState(0);
  const [lineWidths, setLineWidths] = useState<{ [key: number]: number }>({});
  
  // Get full text from translation
  const fullText = t('documents_protected_encryption');
  
  // Function to break text into lines based on container width
  const breakTextIntoLines = (text: string, maxWidth: number): string[] => {
    if (maxWidth === 0) return [text];
    
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    
    // Approximate character width (fontSize * 0.6 is a rough estimate for average character width)
    const charWidth = ScaleFont(13) * 0.6;
    const availableWidth = maxWidth - (ScaleFont(15) * 2 + ScaleFont(10) * 2); // Account for quote images and margins
    
    words.forEach((word, index) => {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = testLine.length * charWidth;
      
      if (testWidth <= availableWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          lines.push(currentLine);
        }
        currentLine = word;
      }
      
      // Push last word
      if (index === words.length - 1) {
        lines.push(currentLine);
      }
    });
    
    return lines.length > 0 ? lines : [text];
  };
  
  // Break text into lines dynamically
  const textLines = useMemo(() => {
    return breakTextIntoLines(fullText, containerWidth);
  }, [fullText, containerWidth]);
  
  const GradientText = ({ text, lineIndex, onLayout, width }: { text: string; lineIndex: number; onLayout: (width: number) => void; width: number }) => (
    <View style={styles.gradientTextWrapper}>
      {/* Hidden text to measure width */}
      <Text
        style={styles.hiddenText}
        onLayout={(e) => {
          try {
            if (e && e.nativeEvent && e.nativeEvent.layout && typeof e.nativeEvent.layout.width === 'number') {
              onLayout(e.nativeEvent.layout.width);
            }
          } catch (error) {
            // Silently handle layout errors
            console.warn('GradientText layout measurement error:', error);
          }
        }}
      >
        {text}
      </Text>
      
      {width > 0 && (
        <MaskedView
          style={[styles.maskedView, { width }]}
          maskElement={
            <Text style={styles.gradientText}>
              {text}
            </Text>
          }
        >
          <LinearGradient
            colors={[AppColors.cyan_002, AppColors.blue_038, AppColors.purple_004, AppColors.purple_005]}
            locations={[0, 0.2837, 0.6442, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.03 }}
            style={[styles.gradient, { width }]}
          />
        </MaskedView>
      )}
    </View>
  );
  
  return (
    <View style={styles.securitySection}>
      <Image
        source={Images.securityIcon}
        style={styles.securityIcon}
        resizeMode="contain"
      />
      
      <View 
        style={styles.textContainer}
        onLayout={(e) => {
          try {
            if (e && e.nativeEvent && e.nativeEvent.layout && typeof e.nativeEvent.layout.width === 'number') {
              const width = e.nativeEvent.layout.width;
              if (width > 0) {
                setContainerWidth(width);
              }
            }
          } catch (error) {
            // Silently handle layout errors
            console.warn('Container layout measurement error:', error);
          }
        }}
      >
        {textLines.map((line, index) => {
          if (!line) return null;
          
          const isFirstLine = index === 0;
          const lineWidth = lineWidths[index] || 0;
          
          return (
            <View key={index} style={styles.gradientTextWrapper}>
              {/* Hidden text to measure width */}
              <Text
                style={styles.hiddenText}
                onLayout={(e) => {
                  try {
                    if (e && e.nativeEvent && e.nativeEvent.layout && typeof e.nativeEvent.layout.width === 'number') {
                      const width = e.nativeEvent.layout.width;
                      if (width > 0) {
                        setLineWidths(prev => ({ ...prev, [index]: width }));
                      }
                    }
                  } catch (error) {
                    // Silently handle layout errors
                    console.warn('Layout measurement error:', error);
                  }
                }}
              >
                {line}
              </Text>
              
              {lineWidth > 0 && (
                <View style={isFirstLine ? styles.line1Container : styles.lineContainer}>
                  {isFirstLine && (
                    <Image
                      source={Images.quoteIcon}
                      style={styles.quoteImage}
                      resizeMode="contain"
                    />
                  )}
                  
                  <MaskedView
                    style={[styles.maskedView, { width: lineWidth }]}
                    maskElement={
                      <Text style={styles.gradientText}>
                        {line}
                      </Text>
                    }
                  >
                    <LinearGradient
                      colors={[AppColors.cyan_002, AppColors.blue_038, AppColors.purple_004, AppColors.purple_005]}
                      locations={[0, 0.2837, 0.6442, 1]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0.03 }}
                      style={[styles.gradient, { width: lineWidth }]}
                    />
                  </MaskedView>
                  
                  {isFirstLine && (
                    <Image
                      source={Images.quoteRightIcon}
                      style={styles.quoteImage}
                      resizeMode="contain"
                    />
                  )}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default SecurityNote;

const styles = StyleSheet.create({
  securitySection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    // marginVertical: ScaleFont(10),
  },
  securityIcon: {
    width: ScaleFont(46),
    height: ScaleFont(46),
    marginBottom: ScaleFont(10),
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  gradientTextWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    // marginVertical: ScaleFont(50),
    position: 'relative',
  },
  line1Container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteImage: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    // marginHorizontal: ScaleFont(5),
    marginBottom: ScaleFont(10),
  },
  hiddenText: {
    position: 'absolute',
    opacity: 0,
    fontSize: ScaleFont(14),
    fontWeight: '500',
    fontFamily: Fonts.PoppinsMediumItalic,
    fontStyle: 'italic',
  },
  maskedView: {
    height: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    height: ScaleFont(20),
  },
  gradientText: {
    fontSize: ScaleFont(13),
    fontFamily: Fonts.PoppinsMediumItalic,
    fontStyle: 'italic',
    textAlign: 'center',
    backgroundColor: 'transparent',
  },
});
