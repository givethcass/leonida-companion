// The website talks to the same simulated backend as the mobile app (packages/api), in the browser.
import { createApi } from '@leonida/api';

export type * from '@types-api';

const backend = createApi();
type Query = Record<string, string | undefined>;

export const api = {
  get<T>(path: string, query: Query = {}): T {
    const res = backend.handle({ path, query });
    if (res.status !== 200) throw new Error((res.body as { message?: string })?.message ?? `Error ${res.status}`);
    return res.body as T;
  },
  /** Like get, but null on 404 so a page can say "not found". */
  find<T>(path: string, query: Query = {}): T | null {
    const res = backend.handle({ path, query });
    return res.status === 200 ? (res.body as T) : null;
  },
};
