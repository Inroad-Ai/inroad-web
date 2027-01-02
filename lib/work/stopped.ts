const stopped = new Set<string>();

/** Stops a run and remembers that the person did it here, so its end is not announced to them
 * as news. Remembered first, because the page may see it end before the reply comes. */
export async function stoppingRun<T>(runId: string, stop: () => Promise<T>): Promise<T> {
  stopped.add(runId);
  try {
    return await stop();
  } catch (error) {
    stopped.delete(runId);
    throw error;
  }
}

export const stoppedHere = (runId: string): boolean => stopped.has(runId);
