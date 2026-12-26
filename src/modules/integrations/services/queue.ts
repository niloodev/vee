import type { ServiceId } from "@/core/models/integrations";

const running = new Map<ServiceId, Promise<unknown>>();

/** One thing at a time for each service. Do not call it from inside another one of the same service: it would wait for itself. */
export const alone = <T>(
  service: ServiceId,
  work: () => Promise<T>,
): Promise<T> => {
  const result = (running.get(service) ?? Promise.resolve()).then(work);
  running.set(
    service,
    result.catch(() => {}),
  );
  return result;
};
