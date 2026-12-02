export interface ApiRequest { method?: string; path: string; query?: Record<string, string | undefined> }
export interface ApiResponse { status: number; body: unknown }
export function createApi(seed?: number): { handle(req: ApiRequest): ApiResponse; data: any };
