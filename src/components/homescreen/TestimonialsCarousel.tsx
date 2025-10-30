// import React, { useMemo, useRef, useState, useEffect } from 'react';
// import { FlatList, StyleSheet, View, Image } from 'react-native';
// import { Text } from 'react-native-paper';
// import { Fonts } from '../../common/Fonts';
// import { ScaleFont } from '../../common/ScaleFonts';
// import { useTranslation } from "react-i18next";

// type Testimonial = { name: string; text: string; rating: number };

// const TestimonialsCarousel: React.FC = () => {
//   const { t } = useTranslation();
//   const data: Testimonial[] = useMemo(
//     () => [
//       {
//         name: 'Abin Mathew',
//         text: 'Musafir is the best visa app I have be ever used. Really user friendly and clean UI',
//         rating: 5,
//       },
//       {
//         name: 'Aisha Khan',
//         text: 'Quick processing and great support.',
//         rating: 5,
//       },
//       { name: 'Liam Chen', text: 'Seamless from start to finish.', rating: 4 },
//     ],
//     [],
//   );

//   const listRef = useRef<FlatList<Testimonial>>(null);
//   const [index, setIndex] = useState(0);

//   useEffect(() => {
//     const id = setInterval(() => {
//       setIndex(prevIndex => {
//         const nextIndex = (prevIndex + 1) % data.length;
//         listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
//         return nextIndex;
//       });
//     }, 5000);
//     return () => clearInterval(id);
//   }, [data.length]);

//   const renderStars = (rating: number) => {
//     return (
//       <View style={styles.starsContainer}>
//         {[1, 2, 3, 4, 5].map((star) => (
//           <Image
//             key={star}
//             source={
//               star <= rating
//                 ? require('../../assets/star_filled.png') // Your filled star image
//                 : require('../../assets/star_filled.png')  // Your empty star image
//             }
//             style={styles.starImage}
//             accessibilityLabel={star <= rating ? 'Filled star' : 'Empty star'}
//           />
//         ))}
//       </View>
//     );
//   };

//   const renderItem = ({ item }: { item: Testimonial }) => (
//     <View style={styles.card}>
//       <Text style={styles.text} numberOfLines={2}>
//         {item.text}
//       </Text>
//       <View style={styles.nameRatingRow}>
//         <Text style={styles.name}>{item.name}</Text>
//         {renderStars(item.rating)}
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       <Text style={styles.heading}>{t("testimonials")}</Text>
      
//       <FlatList
//         ref={listRef}
//         data={data}
//         renderItem={renderItem}
//         keyExtractor={(item, i) => `${item.name}-${i}`}
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         pagingEnabled
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     paddingHorizontal: ScaleFont(28),
//     paddingVertical: ScaleFont(10),
//     marginVertical: ScaleFont(10),
//   },
//   heading: {
//     fontFamily: Fonts.PoppinsSemiBold,
//     fontSize: ScaleFont(16),
//     color: '#003669',
//     marginBottom: ScaleFont(8),
//   },
//   card: {
//     width: ScaleFont(280),
//     marginRight: ScaleFont(12),
//     borderRadius: ScaleFont(10),
//     borderStyle: 'dashed',
//     borderWidth: ScaleFont(1),
//     borderColor: '#E4E4E4',
//     padding: ScaleFont(12),
//     flexDirection: 'column',
//     justifyContent: 'space-between',
//   },
//   text: {
//     fontFamily: Fonts.PoppinsMedium,
//     fontSize: ScaleFont(12),
//     color: '#003669',
//   },
//   nameRatingRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   name: {
//     fontFamily: Fonts.PoppinsRegular,
//     fontSize: ScaleFont(12),
//     color: '#003669',
//     marginTop: ScaleFont(8),
//   },
//   starsContainer: {
//     flexDirection: 'row',
//     marginTop: ScaleFont(6),
//     gap: ScaleFont(2), // Small gap between stars
//   },
//   starImage: {
//     width: ScaleFont(14),
//     height: ScaleFont(14),
//     resizeMode: 'contain',
//   },
// });

// export default TestimonialsCarousel;


import React, { useMemo, useRef, useState, useEffect } from 'react';
import { FlatList, StyleSheet, View, Image, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from "react-i18next";

type Testimonial = { name: string; text: string; rating: number };

const TestimonialsCarousel: React.FC = () => {
  const { t } = useTranslation();
  const data: Testimonial[] = useMemo(
    () => [
      {
        name: 'Abin Mathew',
        text: 'Musafir is the best visa app I have ever used. Really user friendly and clean UI',
        rating: 5,
      },
      {
        name: 'Aisha Khan',
        text: 'Quick processing and great support.',
        rating: 5,
      },
      { name: 'Liam Chen', text: 'Seamless from start to finish.', rating: 4 },
    ],
    [],
  );

  const listRef = useRef<FlatList<Testimonial>>(null);
  const [index, setIndex] = useState(0);
  const itemWidth = ScaleFont(280) + ScaleFont(12); // width + marginRight
  const scrollAnimRef = useRef<number | null>(null);

  // Function to slowly scroll to target index
  const scrollToIndexSlow = (targetIndex: number) => {
    if (scrollAnimRef.current) {
      cancelAnimationFrame(scrollAnimRef.current);
    }

    const startIndex = index;
    const startTime = Date.now();
    const duration = 1000; // 1 second for smooth slow scroll
    const startOffset = startIndex * itemWidth;
    const targetOffset = targetIndex * itemWidth;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Use ease-out for natural feel
      const easeProgress = 1 - Math.pow(1 - progress, 2);
      const currentOffset = startOffset + (targetOffset - startOffset) * easeProgress;

      listRef.current?.scrollToOffset({
        offset: currentOffset,
        animated: false, // We handle animation manually
      });

      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(animate);
      } else {
        scrollAnimRef.current = null;
        setIndex(targetIndex);
      }
    };

    scrollAnimRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const id = setInterval(() => {
      const nextIndex = (index + 1) % data.length;
      scrollToIndexSlow(nextIndex);
    }, 3000); // Scroll every 5 seconds

    return () => {
      clearInterval(id);
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, [index, data.length]);

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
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
      <Text style={styles.heading}>{t("testimonials")}</Text>
      <FlatList
        ref={listRef}
        data={data}
        renderItem={renderItem}
        keyExtractor={(_, i) => i.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled={false} // Disable paging to allow smooth partial scrolls
        scrollEnabled={false} // Optional: disable user scroll if auto-only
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