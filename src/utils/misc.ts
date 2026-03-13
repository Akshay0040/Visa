import { viewDocument } from "@react-native-documents/viewer";

type OpenDocPropsType = {
    filePath: string;
    mimeType: string;
    title: string;
}

const isValidDocumentUrl = (value: string): boolean => {
    if (!value || typeof value !== 'string') return false;
    const trimmed = value.trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    const allowedSchemes = ['https:', 'http:', 'file:', 'content:'];
    const hasAllowedScheme = allowedSchemes.some((s) => lower.startsWith(s));
    if (!hasAllowedScheme) return false;
    if (trimmed.includes('://') && !lower.startsWith('file:') && !lower.startsWith('content:')) {
        try {
            new URL(trimmed);
            return true;
        } catch {
            return false;
        }
    }
    return true;
};

export const openDocumentInExternalApp = (openDocProps: OpenDocPropsType) => {
    if (!isValidDocumentUrl(openDocProps.filePath)) {
        console.log('[openDocumentInExternalApp] Invalid or disallowed URL, skipping open.');
        return;
    }
    return viewDocument({
        uri: openDocProps.filePath,
        grantPermissions: 'read',
        mimeType: openDocProps.mimeType,
        headerTitle: openDocProps.title,
        androidApplicationId: 'com.musafir_visa',
        presentationStyle: 'pageSheet'
    });
}