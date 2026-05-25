/**
 * Client for JETT.VISA.Assistant.Api — the shared phase-1 visa discovery
 * assistant. Stateless on the server: the client supplies the sanitized
 * discovery context (traveller + visible destinations) it already holds from
 * the /v1/homepage aggregate, so the assistant never calls B2C or sees client
 * secrets / raw PII.
 *
 * Endpoint: POST /v1/assistant/discovery
 */
import axios from 'axios';
import { ASSISTANT_BASE_URL, ASSISTANT_DEFAULT_LOCALE } from './assistantConfig';
import {
  selectAllDestinations,
  selectProcessingChips,
  selectVisaModeChips,
} from '../hooks/useHomepage';
import type { HomepageAggregateResponse } from './b2cTypes';

// --- wire shapes — must match JETT.VISA.Assistant.Api Models/AssistantDtos.cs ---

export type AssistantChatMessage = { role: 'user' | 'assistant'; content: string };

export type AssistantDestination = {
  Code?: string;
  Name?: string;
  VisaType?: string;
  VisaModeCodes?: string[];
  ProcessingLabel?: string;
  PriceLabel?: string;
  Href?: string;
};

export type AssistantVisaMode = { Code?: string; Name?: string; Count?: number };
export type AssistantProcessingTime = { Id?: string; Label?: string; Count?: number };

export type DiscoveryAssistantContext = {
  Locale?: string;
  NationalityCode?: string;
  NationalityLabel?: string;
  ResidencyCode?: string;
  ResidencyName?: string;
  SelectedContinent?: string;
  SelectedVisaMode?: string;
  SelectedProcessing?: string;
  SearchTerm?: string;
  DestinationCount?: number;
  VisibleDestinations?: AssistantDestination[];
  VisaModes?: AssistantVisaMode[];
  ProcessingTimes?: AssistantProcessingTime[];
};

export type DiscoveryAssistantCard = {
  Title: string;
  Description: string;
  Meta?: string;
  Href?: string;
};

export type DiscoveryAssistantReply = {
  Answer: string;
  FollowUps: string[];
  Cards: DiscoveryAssistantCard[];
  Provider: string;
  Model?: string;
  SourceTier: string;
  Refused?: boolean;
};

type AssistantRequestEnvelope = {
  Context: { TrackingId: string; TransactionId: string };
  Request: {
    Message: string;
    Context: DiscoveryAssistantContext;
    History: AssistantChatMessage[];
  };
};

type AssistantResponseEnvelope = {
  Context: { StatusCode?: number; Message?: string };
  Response: DiscoveryAssistantReply;
};

const requireConfig = () => {
  if (!ASSISTANT_BASE_URL) {
    throw new Error(
      'Assistant API is not configured. Set ASSISTANT_BASE_URL (assistant.baseUrl in app.json).',
    );
  }
};

const endpointUrl = (endpoint: string) => {
  requireConfig();
  return `${ASSISTANT_BASE_URL}${endpoint.replace(/^\/+/, '')}`;
};

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Map the shared /v1/homepage aggregate + traveller context into the sanitized
 * discovery context the assistant expects. `homepage` may be null (chat opened
 * before discovery loaded) — the selectors degrade to empty lists and the
 * assistant still answers from the traveller context alone.
 */
export const buildDiscoveryContext = ({
  homepage,
  nationalityCode,
  nationalityLabel,
  residencyCode,
  residencyName,
  language = ASSISTANT_DEFAULT_LOCALE,
}: {
  homepage: HomepageAggregateResponse | null;
  nationalityCode?: string;
  nationalityLabel?: string;
  residencyCode?: string;
  residencyName?: string;
  language?: string;
}): DiscoveryAssistantContext => {
  const destinations = selectAllDestinations(homepage);
  const visaModes = selectVisaModeChips(homepage);
  const processing = selectProcessingChips(homepage);

  return {
    Locale: language || ASSISTANT_DEFAULT_LOCALE,
    NationalityCode: nationalityCode || undefined,
    NationalityLabel: nationalityLabel || undefined,
    ResidencyCode: residencyCode || undefined,
    ResidencyName: residencyName || undefined,
    DestinationCount: destinations.length,
    // The server caps this at 18; trim here too to keep the request small.
    VisibleDestinations: destinations.slice(0, 18).map(d => ({
      Code: d.IsoCode2 || undefined,
      Name: d.Name || undefined,
      VisaType: d.VisaType || d.VisaMode || undefined,
      VisaModeCodes: d.VisaMode ? [d.VisaMode] : undefined,
      ProcessingLabel: d.GetVisaDays
        ? `${d.GetVisaDays} ${d.Unit || 'days'}`
        : d.Time === undefined
          ? undefined
          : String(d.Time),
      PriceLabel:
        typeof d.StartingPrice === 'number' && d.StartingPrice > 0
          ? d.CurrencyCode?.trim().toUpperCase() === 'INR'
            ? `From ₹${d.StartingPrice}`
            : `From ${d.CurrencyCode || ''} ${d.StartingPrice}`.trim()
          : undefined,
      // Mobile navigates by route params, not URLs — no href to send.
    })),
    VisaModes: visaModes.map(m => ({
      Code: m.Code || undefined,
      Name: m.Name || undefined,
      Count: m.Count,
    })),
    ProcessingTimes: processing.map(p => ({
      Id: p.Id,
      Label: p.Label,
      Count: p.Count,
    })),
  };
};

/**
 * POST /v1/assistant/discovery. Errors bubble to the caller so the chat UI can
 * fall back to a soft "couldn't reach the assistant" message.
 */
export const getDiscoveryAnswer = async (
  message: string,
  context: DiscoveryAssistantContext,
  history: AssistantChatMessage[] = [],
): Promise<DiscoveryAssistantReply> => {
  const envelope: AssistantRequestEnvelope = {
    Context: { TrackingId: newId(), TransactionId: newId() },
    Request: {
      Message: message,
      Context: context,
      // Server trims history; keep the last few turns only.
      History: history.slice(-8),
    },
  };

  const response = await axios.post<AssistantResponseEnvelope>(
    endpointUrl('/v1/assistant/discovery'),
    envelope,
    { headers: { 'Content-Type': 'application/json' }, timeout: 15000 },
  );

  return response.data.Response;
};
