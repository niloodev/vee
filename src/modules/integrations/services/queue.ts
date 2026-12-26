import type { ServiceId } from "@/core/models/integrations";

const createQueue = () => {
  const running = new Map<ServiceId, Promise<unknown>>();
  return <T>(service: ServiceId, work: () => Promise<T>): Promise<T> => {
    const result = (running.get(service) ?? Promise.resolve()).then(work);
    running.set(
      service,
      result.catch(() => {}),
    );
    return result;
  };
};

/** One long work at a time for each service. Do not call it from inside another one of the same service: it would wait for itself. */
export const alone = createQueue();

/** One change of the connection at a time, so none is written over a stale copy. */
export const savingOne = createQueue();
