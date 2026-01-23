import React, { useMemo, useRef, useState, useEffect } from 'react';
import { FlatList, StyleSheet, View, Image, Platform, I18nManager } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';

type Testimonial = { name: string; text: string; rating: number };

const TestimonialsCarousel: React.FC = () => {
  const { t } = useTranslation();
  const isRTL = I18nManager.isRTL;
  const data: Testimonial[] = useMemo(
    () => [
      {
        name: t('testimonial_1_name'),
        text: t('testimonial_1_text'),
        rating: 5,
      },
      {
        name: t('testimonial_2_name'),
        text: t('testimonial_2_text'),
        rating: 5,
      },
      {
        name: t('testimonial_3_name'),
        text: t('testimonial_3_text'),
        rating: 4,
      },
    ],
    [],
  );

  const listRef = useRef<FlatList<Testimonial>>(null);
  const [index, setIndex] = useState(0);
  console.log("####index",index)
  const currentIndexRef = useRef(0); // Track current index for auto-scroll
  const itemWidth = ScaleFont(280) + ScaleFont(12); // width + marginRight
  const scrollAnimRef = useRef<number | null>(null);
  const currentScrollOffsetRef = useRef(0); // Track current scroll position
  const isUserScrollingRef = useRef(false); // Track if user is manually scrolling
  const autoScrollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Function to slowly scroll to target index
  const scrollToIndexSlow = (targetIndex: number) => {
    // Don't auto-scroll if user is manually scrolling
    if (isUserScrollingRef.current) {
      return;
    }

    if (scrollAnimRef.current) {
      cancelAnimationFrame(scrollAnimRef.current);
    }

    const startIndex = currentIndexRef.current;
    const startTime = Date.now();
    const duration = 1000; // 1 second for smooth slow scroll
    const startOffset = startIndex * itemWidth;
    const targetOffset = targetIndex * itemWidth;

    const animate = () => {
      // Stop animation if user starts scrolling
      if (isUserScrollingRef.current) {
        scrollAnimRef.current = null;
        return;
      }

      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Use ease-out for natural feel
      const easeProgress = 1 - Math.pow(1 - progress, 2);
      const currentOffset =
        startOffset + (targetOffset - startOffset) * easeProgress;

      listRef.current?.scrollToOffset({
        offset: currentOffset,
        animated: false, // We handle animation manually
      });

      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(animate);
      } else {
        scrollAnimRef.current = null;
        setIndex(targetIndex);
        currentIndexRef.current = targetIndex;
      }
    };

    scrollAnimRef.current = requestAnimationFrame(animate);
  };


  // Function to start/reset auto-scroll interval
  const startAutoScrollInterval = React.useCallback(() => {
    // Clear any existing interval
    if (autoScrollIntervalRef.current) {
      clearInterval(autoScrollIntervalRef.current);
      autoScrollIntervalRef.current = null;
    }

    // Start new interval - uses currentIndexRef to always get latest value
    autoScrollIntervalRef.current = setInterval(() => {
      // Double check that user is not scrolling
      if (!isUserScrollingRef.current && listRef.current) {
        const currentIdx = currentIndexRef.current;
        const nextIndex = (currentIdx + 1) % data.length;
        scrollToIndexSlow(nextIndex);
      }
    }, 3000);
  }, [data.length]);

  // Update ref when index changes
  useEffect(() => {
    currentIndexRef.current = index;
  }, [index]);

  useEffect(() => {
    // Start auto-scroll interval when component mounts
    startAutoScrollInterval();

    return () => {
      if (autoScrollIntervalRef.current) {
        clearInterval(autoScrollIntervalRef.current);
      }
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, [data.length]);
  
  const getIndexFromOffset = (offsetX: number) => {
    const rawIndex = Math.round(offsetX / itemWidth);
  
    if (isRTL) {
      return Math.max(0, Math.min(data.length - 1, data.length - 1 - rawIndex));
    }
  
    return Math.max(0, Math.min(data.length - 1, rawIndex));
  };
  

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map(star => (
          <Image
            key={star}
            source={
              star <= rating
                ? require('../../assets/star_filled.png')
                : require('../../assets/star_filled.png') // ⚠️ Fix this: should be empty star!
            }
            style={styles.starImage}
            accessibilityLabel={star <= rating ? 'Filled star' : 'Empty star'}
          />
        ))}
      </View>
    );
  };

  const renderItem = ({ item }: { item: Testimonial }) => (
    <View style={styles.card}>
      <Text style={styles.text} numberOfLines={2}>
        {item.text}
      </Text>
      <View style={styles.nameRatingRow}>
        <Text style={styles.name}>{item.name}</Text>
        {renderStars(item.rating)}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('testimonials')}</Text>
      <FlatList
        ref={listRef}
        data={data}
        renderItem={renderItem}
        keyExtractor={(_, i) => i.toString()}
        horizontal
        contentContainerStyle={{
          flexDirection: isRTL ? 'row-reverse' : 'row',
        }}
        showsHorizontalScrollIndicator={false}
        pagingEnabled={false} // Disable paging to allow smooth partial scrolls
        scrollEnabled={true} // Enable manual scrolling
        onScroll={(event) => {
          const offsetX = event.nativeEvent.contentOffset.x;
          currentScrollOffsetRef.current = offsetX;
        }}
        scrollEventThrottle={16}
        onScrollBeginDrag={() => {
          // Mark that user is scrolling
          isUserScrollingRef.current = true;
          
          // Cancel any ongoing auto-scroll animation
          if (scrollAnimRef.current) {
            cancelAnimationFrame(scrollAnimRef.current);
            scrollAnimRef.current = null;
          }
          
          // Pause auto-scroll interval
          if (autoScrollIntervalRef.current) {
            clearInterval(autoScrollIntervalRef.current);
            autoScrollIntervalRef.current = null;
          }
        }}
        // onScrollEndDrag={(event) => {
        //   // Calculate index when drag ends
        //   const offsetX = event.nativeEvent.contentOffset.x;
        //   const calculatedIndex = Math.round(offsetX / itemWidth);
        //   const correctIndex = Math.max(0, Math.min(calculatedIndex, data.length - 1));
        //   currentIndexRef.current = correctIndex;
        //   setIndex(correctIndex);
          
        //   // Set a timeout to restart auto-scroll if momentum doesn't trigger
        //   // This handles cases where onMomentumScrollEnd might not be called
        //   setTimeout(() => {
        //     if (isUserScrollingRef.current) {
        //       // If still marked as scrolling, it means momentum didn't end
        //       // So we manually end it and restart auto-scroll
        //       isUserScrollingRef.current = false;
        //       if (!autoScrollIntervalRef.current) {
        //         startAutoScrollInterval();
        //       }
        //     }
        //   }, 300);
        // }}
        onScrollEndDrag={(event) => {
          const offsetX = event.nativeEvent.contentOffset.x;
          const correctIndex = getIndexFromOffset(offsetX);
        
          currentIndexRef.current = correctIndex;
          setIndex(correctIndex);
        
          setTimeout(() => {
            if (isUserScrollingRef.current) {
              isUserScrollingRef.current = false;
              startAutoScrollInterval();
            }
          }, 300);
        }}
        
        // onMomentumScrollEnd={(event) => {
        //   // User scrolling has completely ended
        //   isUserScrollingRef.current = false;
          
        //   // Calculate which card is currently visible based on final scroll position
        //   const offsetX = event.nativeEvent.contentOffset.x;
        //   const calculatedIndex = Math.round(offsetX / itemWidth);
        //   const correctIndex = Math.max(0, Math.min(calculatedIndex, data.length - 1));
          
        //   // Update both state and ref to match current visible card
        //   setIndex(correctIndex);
        //   currentIndexRef.current = correctIndex;
          
        //   // Restart auto-scroll interval from the new position
        //   if (autoScrollIntervalRef.current) {
        //     clearInterval(autoScrollIntervalRef.current);
        //     autoScrollIntervalRef.current = null;
        //   }
        //   startAutoScrollInterval();
        // }}
        onMomentumScrollEnd={(event) => {
          isUserScrollingRef.current = false;
        
          const offsetX = event.nativeEvent.contentOffset.x;
          const correctIndex = getIndexFromOffset(offsetX);
        
          setIndex(correctIndex);
          currentIndexRef.current = correctIndex;
        
          startAutoScrollInterval();
        }}
        
        getItemLayout={(_, index) => ({
          length: itemWidth,
          offset: itemWidth * index,
          index,
        })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: '#003669',
    marginBottom: ScaleFont(8),
  },
  card: {
    width: ScaleFont(280),
    marginRight: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderStyle: 'dashed',
    borderWidth: ScaleFont(1),
    borderColor: '#E4E4E4',
    padding: ScaleFont(12),
  },
  text: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#003669',
  },
  nameRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: ScaleFont(8),
  },
  name: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#003669',
  },
  starsContainer: {
    flexDirection: 'row',
    gap: ScaleFont(2),
  },
  starImage: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    resizeMode: 'contain',
  },
});

export default TestimonialsCarousel;
