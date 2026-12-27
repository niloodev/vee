import type { ServiceId } from "@/core/models/integrations";

/** Where the focus goes when what was opened from the card closes. */
export const serviceCardId = (service: ServiceId) => `service-${service}`;
