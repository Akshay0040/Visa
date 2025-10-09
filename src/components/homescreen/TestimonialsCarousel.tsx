import React, { useMemo, useRef, useState, useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';

type Testimonial = { name: string; text: string; rating: number };

const TestimonialsCarousel: React.FC = () => {
  const data: Testimonial[] = useMemo(
    () => [
      {
        name: 'Abin Mathew',
        text: 'Musafir is the best visa app I have be ever used. Really user friendly and clean UI',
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

  useEffect(() => {
    const id = setInterval(() => {
      const next = (index + 1) % data.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setIndex(next);
    }, 3000);
    return () => clearInterval(id);
  }, [index, data.length]);

  const renderItem = ({ item }: { item: Testimonial }) => (
    <View style={styles.card}>
      <Text style={styles.text} numberOfLines={2}>
        {item.text}
      </Text>
      <View style={styles.nameRatingRow}>
        <Text style={styles.name}>{item.name}</Text>
        <Text
          accessibilityLabel={`${item.rating} star rating`}
          style={styles.stars}
        >
          {'★★★★★'.slice(0, item.rating)}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Testimonials</Text>
      <FlatList
        ref={listRef}
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, i) => `${item.name}-${i}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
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
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  text: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#003669',
  },
  nameRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  name: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#003669',
    marginTop: ScaleFont(8),
  },
  stars: { marginTop: ScaleFont(6), color: '#FFC107', fontSize: ScaleFont(14) },
});

export default TestimonialsCarousel;
