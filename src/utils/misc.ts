import { viewDocument } from "@react-native-documents/viewer";

type OpenDocPropsType = {
    filePath: string;
    mimeType: string;
    title: string;
}

export const openDocumentInExternalApp = (openDocProps: OpenDocPropsType) => {
    return viewDocument({
        uri: openDocProps.filePath,
        grantPermissions: 'read',
        mimeType: openDocProps.mimeType,
        headerTitle: openDocProps.title,
        androidApplicationId: 'com.musafir_visa',
        presentationStyle: 'pageSheet'
    });
}