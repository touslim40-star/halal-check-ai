/** Keep supplementary product lookup from delaying the main analysis indefinitely. */
export const SOURCE_TIMEOUT_MS = 3500;

export async function fetchSourceJson(url: string, headers: Record<string, string>, fetcher: typeof fetch = fetch) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new DOMException("Source lookup timed out", "AbortError"));
    }, SOURCE_TIMEOUT_MS);
  });
  try {
    return await Promise.race([
      (async () => {
        const response = await fetcher(url, { headers, signal: controller.signal });
        if (!response.ok) throw new Error(`http_${response.status}`);
        return await response.json();
      })(),
      deadline,
    ]);
  } finally {
    clearTimeout(timer!);
  }
}
