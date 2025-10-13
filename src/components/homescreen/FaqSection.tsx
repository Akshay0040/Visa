import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { List, Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { FaqItem } from '../../services/visaInfoService';
import MaterialIcons from '@react-native-vector-icons/material-icons';

type Props = { items: FaqItem[] };

const FaqSection: React.FC<Props> = ({ items }) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>FAQs</Text>
      <List.Section style={{ marginLeft: 0, marginRight: 0 }}>
        {items.map((item, idx) => (
          <View key={idx}>
            <List.Accordion
              title={item.question}
              titleStyle={styles.question}
              titleNumberOfLines={0} // Allow unlimited lines
              expanded={expandedId === idx}
              onPress={() => setExpandedId(expandedId === idx ? null : idx)}
              style={{
                backgroundColor: '#fff',
                paddingLeft: 0,
                paddingRight: 0,
              }}
              contentStyle={{ paddingLeft: 0 }}
              left={() => null}
              right={props => (
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: ScaleFont(4),
                    transform: [{ translateY: ScaleFont(-2) }], // 🔥 Slight upward shift
                  }}
                >
                  <MaterialIcons
                    name={
                      expandedId === idx
                        ? 'keyboard-arrow-up'
                        : 'keyboard-arrow-down'
                    }
                    size={22}
                    color="#003669"
                  />
                </View>
              )}
            >
              <List.Item
                title={item.answer}
                titleNumberOfLines={0} // Allow unlimited lines for answer too
                titleStyle={[styles.answer, { marginLeft: 0, paddingLeft: 0 }]}
                style={{ paddingLeft: 0, paddingRight: 0, marginLeft: 0 }}
                contentStyle={{ paddingLeft: 0, marginLeft: 0 }}
                left={() => null}
              />
            </List.Accordion>

            {/* Border after answer */}
            <View style={styles.bottomBorder} />
          </View>
        ))}
      </List.Section>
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
  listSection: {
    marginLeft: 0,
    marginRight: 0,
  },
  accordion: {
    borderBottomWidth: ScaleFont(1),
    borderBottomColor: '#F2F2F2',
    backgroundColor: '#fff',
    paddingLeft: 0,
    paddingRight: 0,
  },
  accordionContent: {
    paddingLeft: 0,
  },
  listItem: {
    paddingLeft: 0,
    paddingRight: 0,
  },
  listItemContent: {
    paddingLeft: 0,
  },
  bottomBorder: {
    height: ScaleFont(1),
    backgroundColor: '#F2F2F2',
    marginHorizontal: 0,
  },
  question: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#003669',
    marginLeft: 0,
    flexShrink: 1, // Allow text to shrink and wrap
  },
  answer: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#003669',
    marginLeft: 0,
    paddingLeft: 0,
    flexShrink: 1, // Allow text to shrink and wrap
  },
});

export default FaqSection;
