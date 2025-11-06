// src/utils/travelers.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

// --------- Types ---------
export type PassportData = {
    fullName?: string;
    nationality?: string;
    passportNumber?: string;
    passportExpiry?: string;
    dateOfBirth?: string;
    passportFileUri?: string;
};

export type DocumentData = {
    passportPhotoUri?: string | null;
    bankStatementUri?: string | null;
};

export type PersonalDetails = {
    email?: string;
    emiratesIdUri?: string | null;
};

export type Traveler = {
    id: string;
    name: string;
    passport?: PassportData;
    documents?: DocumentData;
    personal?: PersonalDetails;
};

// ✅ Draft now supports edit vs add
export type DraftMode = 'add' | 'edit';

type Draft = {
    id: string;
    mode: DraftMode | 'normal'; // ✅ Allow 'normal' mode for first-time flow
    editIndex?: number | null;
    name?: string;
    passport?: PassportData;
    documents?: DocumentData;
    personal?: PersonalDetails;
};

// --------- Storage Keys ---------
const KEY_TRAVELERS = 'app.travelers';
const KEY_DRAFT = 'app.travelerDraft';

// --------- Helpers ----------
const readJSON = async <T>(key: string, fallback: T): Promise<T> => {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    try { return JSON.parse(raw) as T; } catch { return fallback; }
};

const writeJSON = async (key: string, value: any) =>
    AsyncStorage.setItem(key, JSON.stringify(value));

// --------- Travelers API ----------
export const getTravelers = async (): Promise<Traveler[]> =>
    readJSON<Traveler[]>(KEY_TRAVELERS, []);

export const setTravelers = async (list: Traveler[]) =>
    writeJSON(KEY_TRAVELERS, list);

// Seed initial travelers from mock
export const seedFromMockIfEmpty = async (mockTravelers: { name: string }[]) => {
    const existing = await getTravelers();
    if (existing.length > 0) return;
    if (!mockTravelers?.length) return;

    const seeded: Traveler[] = mockTravelers.map((t, idx) => {
        // ✅ Pre-fill Harsh Chaudhari with mock passport data
        const isHarshChaudhari = t.name === 'Harsh Chaudhari';
        return {
            id: `mock-${idx + 1}`,
            name: t.name,
            passport: isHarshChaudhari ? {
                fullName: 'Harsh Chaudhari',
                nationality: 'Emirati',
                passportNumber: 'M7654321',
                passportExpiry: '09 Sep 2026',
                dateOfBirth: '09 Sep 1996',
            } : {},
            documents: {},
            personal: {},
        };
    });

    await setTravelers(seeded);
};

// --------- Draft Lifecycle ----------

export const getDraft = async (): Promise<Draft | null> =>
    readJSON<Draft | null>(KEY_DRAFT, null);

// ✅ Start new traveler creation
export const startNewDraft = async (presetName?: string) => {
    const draft: Draft = {
        id: `draft-${Date.now()}`,
        mode: 'add',
        editIndex: null,
        name: presetName,
        passport: {},
        documents: {},
        personal: {},
    };
    await writeJSON(KEY_DRAFT, draft);
    return draft;
};

// ✅ Start editing an existing traveler
export const startEditDraft = async (index: number) => {
    const list = await getTravelers();
    const base = list[index];
    if (!base) throw new Error(`Traveler index ${index} not found`);

    const draft: Draft = {
        id: base.id, // preserve existing traveler id
        mode: 'edit',
        editIndex: index,
        name: base.name,
        passport: { ...base.passport },
        documents: { ...base.documents },
        personal: { ...base.personal },
    };

    await writeJSON(KEY_DRAFT, draft);
    return draft;
};

// ✅ Update draft during form editing
export const updateDraft = async (patch: Partial<Draft>) => {
    const cur = (await getDraft()) ?? (await startNewDraft());
    const next: Draft = {
        ...cur,
        ...patch,
        passport: { ...(cur.passport ?? {}), ...(patch.passport ?? {}) },
        documents: { ...(cur.documents ?? {}), ...(patch.documents ?? {}) },
        personal: { ...(cur.personal ?? {}), ...(patch.personal ?? {}) },
    };
    await writeJSON(KEY_DRAFT, next);
    return next;
};

export const clearDraft = async () => AsyncStorage.removeItem(KEY_DRAFT);

// ✅ Finalize draft into storage list
export const commitDraft = async () => {
    const draft = await getDraft();
    if (!draft) return null;

    const list = await getTravelers();

    const traveler: Traveler = {
        id: draft.id,                                // keep same id for edit
        name: draft.name || draft.passport?.fullName || 'Traveler',
        passport: draft.passport,
        documents: draft.documents,
        personal: draft.personal,
    };

    if (draft.mode === 'edit' && draft.editIndex != null) {
        // ✅ Replace existing traveler
        list[draft.editIndex] = traveler;
        await setTravelers([...list]);
    } else {
        // ✅ Add new traveler
        await setTravelers([...list, traveler]);
    }

    await clearDraft();
    return traveler;
};
