// import { useMemo } from "react";

// /**
//  * Custom hook to filter destination data.
//  * Works with both local JSON and API data as long as the structure matches.
//  *
//  * @param allDestinations - Complete list of destinations (from JSON or API)
//  * @param filterType - The type of filter (e.g., "visa" or "date")
//  * @param filterValue - The selected filter value (e.g., "evisa", "arrival")
//  * @returns Filtered list of destinations
//  */
// export const useFilteredDestinations = (
//     allDestinations: any[],
//     filterType: string,
//     filterValue: string
// ) => {
//     return useMemo(() => {
//         // Safety check
//         if (!allDestinations || allDestinations.length === 0) {
//             return [];
//         }

//         // For visa mode filtering
//         if (filterType === "visa") {
//             return allDestinations.filter(
//                 (item) =>
//                     item.visaType &&
//                     item.visaType.toLowerCase() === filterValue.toLowerCase()
//             );
//         }

//         // Placeholder for TravelDateScreen (future use)
//         if (filterType === "date") {
//             switch (filterValue) {
//                 case "rightaway":
//                     return allDestinations.slice(0, 3);
//                 case "nextfewdays":
//                     return allDestinations.slice(0, 5);
//                 case "withinmonth":
//                     return allDestinations.slice(0, 8);
//                 case "beyondmonth":
//                     return allDestinations.slice(0, 10);
//                 default:
//                     return allDestinations;
//             }
//         }


//         // Default: return all data
//         return allDestinations;
//     }, [allDestinations, filterType, filterValue]);
// };


import { useMemo } from "react";

export const useFilteredDestinations = (
  allDestinations: any[],
  filterType: string,
  filterValue: string
) => {
  return useMemo(() => {
    if (!allDestinations || allDestinations.length === 0) return [];

    let filtered = [];

    if (filterType === "visa") {
      filtered = allDestinations.filter(
        (item) =>
          item.visaType &&
          item.visaType.toLowerCase() === filterValue.toLowerCase()
      );
    } else if (filterType === "date") {
      switch (filterValue) {
        case "instantwith2week":
          filtered = allDestinations.slice(0, 3);
          break;
        case "nextfewdays":
          filtered = allDestinations.slice(0, 5);
          break;
        case "withinmonth":
          filtered = allDestinations.slice(0, 8);
          break;
        case "beyondmonth":
          filtered = allDestinations.slice(0, 10);
          break;
        default:
          filtered = allDestinations;
      }
    } else {
      filtered = allDestinations;
    }

    // 🧠 Find the earliest time (e.g. "In 1 day")
    const times = filtered
      .map((item) => parseInt(item.time.replace(/\D/g, "")))
      .filter((n) => !isNaN(n));

    const minDays = Math.min(...times);

    // 🟢 Add flag for earliest destinations
    const withEarliestFlag = filtered.map((item) => {
      const days = parseInt(item.time.replace(/\D/g, ""));
      return { ...item, isEarliest: days === minDays };
    });

    // 🔽 Sort: earliest destinations first
    const sorted = withEarliestFlag.sort((a, b) => {
      if (a.isEarliest && !b.isEarliest) return -1;
      if (!a.isEarliest && b.isEarliest) return 1;
      return 0;
    });

    return sorted;
  }, [allDestinations, filterType, filterValue]);
};

