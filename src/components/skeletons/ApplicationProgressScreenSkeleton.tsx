import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors } from '../../common/Colors';

const ApplicationProgressScreenSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_006, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />

      {/* Header */}
      <View style={styles.header}>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.backIcon} />
        </SkeletonPlaceholder>

        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.headerTitle} />
        </SkeletonPlaceholder>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.scrollContent}>
        {/* Alert Banner */}
        <SkeletonPlaceholder
          borderRadius={14}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.alertBanner} />
        </SkeletonPlaceholder>

        {/* Hero Card */}
        <SkeletonPlaceholder
          borderRadius={20}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.heroCard}>
            <View style={styles.heroIcon} />
            <View style={styles.heroTitle} />
            <View style={styles.heroSubtitle} />
          </View>
        </SkeletonPlaceholder>

        {/* Overview Card */}
        <View style={styles.shadowCard}>
          <LinearGradient
            colors={[AppColors.blue_006, AppColors.white]}
            style={styles.headerGradient}
          >
            <View style={styles.cardHeader}>
              <View style={styles.flagTitleRow}>
                <View style={styles.flagImage} />
                <View style={styles.destinationText} />
              </View>
            </View>
          </LinearGradient>
          <View style={styles.cardBody}>
            <SkeletonPlaceholder
              borderRadius={8}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.visaInfoRow}>
                <View style={styles.visaInfoText1} />
                <View style={styles.visaInfoText2} />
              </View>
              <View style={styles.validityPill} />
              <View style={styles.cardDivider} />

              {/* Timeline */}
              <View style={styles.timelineContainer}>
                {[1, 2, 3, 4, 5].map((item, index) => (
                  <View key={item} style={styles.timelineRow}>
                    <View style={styles.timelineIndicatorWrapper}>
                      <View style={styles.timelineIndicator} />
                      {index < 4 && <View style={styles.timelineConnector} />}
                    </View>
                    <View style={styles.timelineContent}>
                      <View style={styles.timelineTitle} />
                      <View style={styles.timelineDate} />
                    </View>
                  </View>
                ))}
              </View>
            </SkeletonPlaceholder>
          </View>
        </View>

        {/* Documents Card */}
        <View style={styles.card}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardTitle} />
              <View style={styles.statusPill} />
            </View>
            <View style={styles.infoGrid}>
              {[1, 2, 3].map(item => (
                <View key={item} style={styles.documentRow}>
                  <View style={styles.documentThumb} />
                  <View style={styles.documentInfo}>
                    <View style={styles.documentName} />
                    <View style={styles.documentDetail} />
                  </View>
                </View>
              ))}
            </View>
          </SkeletonPlaceholder>
        </View>

        {/* Applicant Info Card */}
        <View style={styles.card}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardTitle} />
              <View style={styles.arrowIcon} />
            </View>
            <View style={styles.infoGrid}>
              {[1, 2, 3, 4].map(item => (
                <View key={item} style={styles.infoRow}>
                  <View style={styles.infoLabel} />
                  <View style={styles.infoValue} />
                </View>
              ))}
            </View>
          </SkeletonPlaceholder>
        </View>

        {/* Payment Summary Card */}
        <View style={styles.card}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.cardTitle} />
            <View style={styles.infoGrid}>
              {[1, 2, 3, 4].map(item => (
                <View key={item} style={styles.paymentRow}>
                  <View style={styles.paymentLabel} />
                  <View style={styles.paymentValue} />
                </View>
              ))}
            </View>
          </SkeletonPlaceholder>
        </View>

        {/* Help Card */}
        <View style={styles.card}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.cardTitle} />
            <View style={styles.helpList}>
              {[1, 2, 3].map(item => (
                <View key={item} style={styles.helpCard}>
                  <View style={styles.helpIconWrapper} />
                  <View style={styles.helpTextContainer}>
                    <View style={styles.helpTitle} />
                    <View style={styles.helpSubtitle} />
                  </View>
                </View>
              ))}
            </View>
          </SkeletonPlaceholder>
        </View>

        {/* Footer Links */}
        <View style={styles.footerLinksRow}>
          {[1, 2, 3].map(item => (
            <SkeletonPlaceholder
              key={item}
              borderRadius={4}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.footerLink} />
            </SkeletonPlaceholder>
          ))}
        </View>
      </View>

      {/* Sticky Button */}
      <View style={styles.stickyButtonContainer}>
        <SkeletonPlaceholder
          borderRadius={10}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.stickyButton} />
        </SkeletonPlaceholder>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingTop: Platform.OS === 'ios' ? ScaleFont(25) : ScaleFont(35),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  backIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(4),
  },
  headerTitle: {
    flex: 1,
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    marginLeft: ScaleFont(20),
  },
  headerSpacer: {
    width: ScaleFont(24),
  },
  scrollContent: {
    paddingHorizontal: ScaleFont(28),
    paddingBottom: ScaleFont(20),
  },
  alertBanner: {
    width: '100%',
    height: ScaleFont(60),
    borderRadius: ScaleFont(14),
    marginBottom: ScaleFont(12),
  },
  heroCard: {
    marginBottom: ScaleFont(16),
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(24),
    alignItems: 'center',
    height: ScaleFont(150),
  },
  heroIcon: {
    width: ScaleFont(48),
    height: ScaleFont(48),
    borderRadius: ScaleFont(24),
    marginBottom: ScaleFont(12),
  },
  heroTitle: {
    width: ScaleFont(200),
    height: ScaleFont(18),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(6),
  },
  heroSubtitle: {
    width: ScaleFont(250),
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  shadowCard: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    marginBottom: ScaleFont(18),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
  },
  headerGradient: {
    borderTopLeftRadius: ScaleFont(20),
    borderTopRightRadius: ScaleFont(20),
  },
  cardHeader: {
    paddingHorizontal: ScaleFont(18),
    paddingTop: ScaleFont(18),
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  flagImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(16),
  },
  destinationText: {
    flex: 1,
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
  },
  cardBody: {
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(18),
    paddingTop: ScaleFont(5),
  },
  visaInfoRow: {
    gap: ScaleFont(4),
    marginBottom: ScaleFont(10),
  },
  visaInfoText1: {
    width: '80%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  visaInfoText2: {
    width: '60%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  validityPill: {
    width: ScaleFont(100),
    height: ScaleFont(24),
    borderRadius: ScaleFont(100),
    marginTop: ScaleFont(10),
  },
  cardDivider: {
    marginVertical: ScaleFont(18),
    height: 1,
  },
  timelineContainer: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: ScaleFont(12),
    marginBottom: ScaleFont(5),
  },
  timelineIndicatorWrapper: {
    alignItems: 'center',
  },
  timelineIndicator: {
    width: ScaleFont(35),
    height: ScaleFont(35),
    borderRadius: ScaleFont(18),
  },
  timelineConnector: {
    width: ScaleFont(3),
    height: ScaleFont(20),
    marginTop: ScaleFont(5),
    marginBottom: ScaleFont(5),
  },
  timelineContent: {
    flex: 1,
    gap: ScaleFont(4),
  },
  timelineTitle: {
    width: '60%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  timelineDate: {
    width: '40%',
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
  },
  card: {
    paddingHorizontal: ScaleFont(18),
    paddingVertical: ScaleFont(15),
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    marginBottom: ScaleFont(18),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(15),
  },
  cardTitle: {
    width: ScaleFont(150),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
  },
  statusPill: {
    width: ScaleFont(80),
    height: ScaleFont(24),
    borderRadius: ScaleFont(20),
  },
  arrowIcon: {
    width: ScaleFont(25),
    height: ScaleFont(25),
    borderRadius: ScaleFont(4),
  },
  infoGrid: {
    paddingTop: ScaleFont(15),
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: ScaleFont(15),
  },
  documentThumb: {
    width: ScaleFont(44),
    height: ScaleFont(44),
    borderRadius: ScaleFont(6),
    marginRight: ScaleFont(12),
  },
  documentInfo: {
    flex: 1,
    gap: ScaleFont(4),
  },
  documentName: {
    width: '70%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  documentDetail: {
    width: '50%',
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
  },
  infoRow: {
    marginBottom: ScaleFont(5),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    width: ScaleFont(100),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  infoValue: {
    width: ScaleFont(120),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  paymentRow: {
    marginBottom: ScaleFont(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentLabel: {
    width: ScaleFont(100),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  paymentValue: {
    width: ScaleFont(100),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  helpList: {
    gap: ScaleFont(12),
    marginTop: ScaleFont(15),
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    borderRadius: ScaleFont(10),
    padding: ScaleFont(14),
  },
  helpIconWrapper: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(6),
  },
  helpTextContainer: {
    flex: 1,
    gap: ScaleFont(4),
  },
  helpTitle: {
    width: '60%',
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  helpSubtitle: {
    width: '80%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  footerLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(12),
    marginBottom: ScaleFont(20),
  },
  footerLink: {
    width: ScaleFont(120),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  stickyButtonContainer: {
    backgroundColor: AppColors.white,
    borderTopWidth: ScaleFont(1),
    borderTopColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(28),
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(25),
  },
  stickyButton: {
    width: '100%',
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
  },
});

export default ApplicationProgressScreenSkeleton;

