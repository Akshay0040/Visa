import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

type PendingNavigation = { name: string; params?: any };

let pendingNavigation: PendingNavigation | null = null;

export function navigate(name: string, params?: any) {
  if (navigationRef.isReady()) {
    (navigationRef as any).navigate(name, params);
  } else {
    pendingNavigation = { name, params };
  }
}

/**
 * Call this from NavigationContainer's onReady so that any navigation
 * requested before the navigator was ready (e.g. from quit-state notification) runs.
 */
export function flushPendingNavigation() {
  if (pendingNavigation && navigationRef.isReady()) {
    const { name, params } = pendingNavigation;
    pendingNavigation = null;
    (navigationRef as any).navigate(name, params);
  }
}
