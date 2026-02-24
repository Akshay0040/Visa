import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";
// import SkeletonPlaceholder from "react-native-skeleton-placeholder";
// import { ScaleFont } from "../../common/ScaleFonts";
// import SkeletonPlaceholder from "react-native-skeleton-placeholder";
// import { ScaleFont } from "../../common/ScaleFonts";

const TABLE_ROWS = 6;
const TABLE_COLUMNS = 3;

const CompareVisaSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.black_048}
                speed={1200}
            >
                {/* Header */}
                <SkeletonPlaceholder.Item
                    flexDirection="row"
                    alignItems="center"
                    justifyContent="space-between"
                    paddingHorizontal={16}
                    paddingVertical={12}
                    marginTop={ScaleFont(30)}
                >
                    <SkeletonPlaceholder.Item
                        width={ScaleFont(20)}
                        height={ScaleFont(20)}
                        borderRadius={ScaleFont(4)}
                    />
                    <SkeletonPlaceholder.Item
                        width={ScaleFont(180)}
                        height={ScaleFont(18)}
                        borderRadius={ScaleFont(6)}
                    />
                    <SkeletonPlaceholder.Item
                        width={ScaleFont(70)}
                        height={ScaleFont(25)}
                        borderRadius={ScaleFont(8)}
                    />
                </SkeletonPlaceholder.Item>

                {/* Filters */}
                <SkeletonPlaceholder.Item paddingHorizontal={16} paddingTop={16}>
                    <SkeletonPlaceholder.Item flexDirection="row" justifyContent="space-between">
                        {[1, 2].map((item) => (
                            <SkeletonPlaceholder.Item
                                key={`filter-${item}`}
                                width="48%"
                                height={ScaleFont(50)}
                                borderRadius={ScaleFont(10)}
                            />
                        ))}
                    </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>

                {/* Table View Skeleton */}
                <SkeletonPlaceholder.Item
                    flexDirection="row"
                    marginHorizontal={16}
                    marginTop={20}
                >
                    {/* Fixed Column */}
                    <SkeletonPlaceholder.Item width={120}>
                        {Array.from({ length: TABLE_ROWS }).map((_, idx) => (
                            <SkeletonPlaceholder.Item
                                key={`fixed-${idx}`}
                                height={ScaleFont(80)}
                                borderRadius={ScaleFont(6)}
                                marginBottom={12}
                            />
                        ))}
                    </SkeletonPlaceholder.Item>

                    {/* Scrollable Content */}
                    <SkeletonPlaceholder.Item flex={1} marginLeft={12}>
                        <SkeletonPlaceholder.Item flexDirection="row">
                            {Array.from({ length: TABLE_COLUMNS }).map((_, columnIdx) => (
                                <SkeletonPlaceholder.Item
                                    key={`column-${columnIdx}`}
                                    flex={1}
                                    marginLeft={columnIdx === 0 ? 0 : 12}
                                >
                                    {Array.from({ length: TABLE_ROWS }).map((__, rowIdx) => (
                                        <SkeletonPlaceholder.Item
                                            key={`cell-${columnIdx}-${rowIdx}`}
                                            height={ScaleFont(80)}
                                            borderRadius={ScaleFont(10)}
                                            marginBottom={12}
                                        />
                                    ))}
                                </SkeletonPlaceholder.Item>
                            ))}
                        </SkeletonPlaceholder.Item>
                    </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.white,
        paddingBottom: ScaleFont(20),
    },
});

export default CompareVisaSkeleton;

