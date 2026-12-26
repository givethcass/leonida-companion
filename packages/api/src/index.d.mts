export interface ApiRequest { method?: string; path: string; query?: Record<string, string | undefined> }
export interface ApiResponse { status: number; body: unknown }
export interface NewPlayer { gamertag?: string; platform?: string; edition?: 'standard' | 'ultimate'; /** Story missions already done (0-90). */ done?: number }
export function createApi(opts?: number | { seed?: number; profile?: NewPlayer }): { handle(req: ApiRequest): ApiResponse; data: any };
