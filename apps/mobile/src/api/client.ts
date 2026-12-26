// Screens only talk to `api`. The simulated backend runs inside the app (packages/api), answering the
// contract synchronously from the seed, so the static web demo needs no server.
import { createApi } from '@leonida/api';
import { BLANK, currentProfile, FRESH, onProfileData, type Profile } from '@/lib/profile';

// The installable build answers for the player set up on this phone (empty until they do); the demos for Neon_Gator.
const build = (p: Profile | null) => (FRESH ? createApi({ profile: p ?? BLANK }) : createApi());
let backend = build(currentProfile());
onProfileData((p) => { backend = build(p); });
type Query = Record<string, string | undefined>;

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const api = {
  get<T>(path: string, query: Query = {}): T {
    const res = backend.handle({ path, query });
    if (res.status !== 200) throw new ApiError(res.status, (res.body as { message?: string })?.message ?? 'Error');
    return res.body as T;
  },
  /** Like get, but returns null on 404 so a screen can show "not found". */
  find<T>(path: string, query: Query = {}): T | null {
    const res = backend.handle({ path, query });
    return res.status === 200 ? (res.body as T) : null;
  },
};
