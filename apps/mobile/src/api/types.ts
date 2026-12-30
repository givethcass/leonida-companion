// Types for contract/openapi.yaml v0.9.0 (hand-written; the contract is the source of truth).
export type RegionId = 'mount-kalaga' | 'ambrosia' | 'port-gellhorn' | 'grassrivers' | 'vice-city' | 'leonida-keys';
export type PlaceType = 'shop' | 'safehouse' | 'landmark' | 'service';
export type Protagonist = 'jason' | 'lucia' | 'duo';
export interface Region { id: RegionId; name: string; county: string; kind: string; center: { x: number; y: number }; blurb: string; left?: number }
export interface Place { id: string; region: RegionId; name: string; type: PlaceType; x: number; y: number }
export interface Source { name: string; url: string }
export interface Chapter { n: number; title: string; region: RegionId; focus: Protagonist; summary: string; trophy: string; missions: number; unlocks: string[]; before: string[]; sources: Source[] }
export interface Mission { id: string; chapter: number; order: number; title: string; who: Protagonist; region: RegionId; status: 'done' | 'current' | 'locked'; heist?: boolean; completedAt?: string; minutes?: number;
  giver?: string; start?: string; about: string; tip?: string; reward?: string; missable?: string; choice?: string; noReturn?: string; note?: string }
export interface Character { id: string; name: string; role: string; blurb: string; protagonist: boolean }
export interface SideLine { id: string; contact: string; about: string; sf: boolean; missions?: number; done?: number; from?: number; only?: Protagonist; trophy?: string; status: 'done' | 'active' | 'locked' }
export interface CollectibleProgress { id: string; name: string; total: number; found: number; estimated: boolean; perRegion: { region: RegionId; total: number; found: number }[] }
export type CompletionGroup = 'story' | 'collectibles' | 'exploration' | 'activities' | 'crime';
export interface CompletionItem { id: string; group: CompletionGroup; name: string; total?: number; required: number; done: number; unit?: 'money' | 'percent'; note?: string }
export interface Completion { percent: number; unlocked: boolean; items: CompletionItem[] }
export type TrophyTier = 'platinum' | 'gold' | 'silver' | 'bronze';
export type TrophyGroup = 'story' | 'side' | 'collectibles' | 'crime' | 'activities' | 'other';
export interface Trophy { id: string; name: string; tier: TrophyTier; group: TrophyGroup; desc: string; spoiler?: boolean; earnedAt?: string }
export interface Vehicle { id: string; make?: string; model: string; class: string; edition: 'standard' | 'ultimate' }
export interface GarageEntry { vehicleId: string; owner: Protagonist; color: string; mods: string[]; storedAt: string; acquiredAt: string; favorite: boolean }
export interface Property { id: string; name: string; kind: 'home' | 'safehouse' | 'garage'; region: RegionId; owned: boolean }
export type CriminalProfile = 'professional' | 'hardened' | 'violent' | 'psycho' | 'irredeemable';
export interface ProtagonistStats {
  health: number; stamina: number; focus: number; profile: CriminalProfile;
  distanceKm: number; wantedMaxStars: number; timesWanted: number; headshots: number; vehiclesStolen: number;
}
export interface Player {
  id: string; gamertag: string; platform: string; edition: 'standard' | 'ultimate'; startedAt: string; playtimeHours: number;
  storyPercent: number; completionPercent: number; currentMissionId: string;
  money: { jason: number; lucia: number }; familySavings: number; trophies: { earned: number; total: number };
  stats: { jason: ProtagonistStats; lucia: ProtagonistStats; duo: { missionsTogether: number; photosTaken: number } };
  timeByRegion: { region: RegionId; hours: number }[];
  curiosities: string[];
}
export type NewsKind = 'launch' | 'patch' | 'guide' | 'known-issue' | 'event' | 'online';
export interface NewsItem { id: string; publishedAt: string; kind: NewsKind; title: string; summary: string; body: string[] }
export interface DemoMoment { id: 'launch' | 'today' | 'online'; at: string; label: string }
export interface Sponsor { id: string; name: string; line: string }
export type PhotoArt = 'photo-storm' | 'photo-neon' | 'photo-ferris' | 'photo-keys' | 'photo-lighthouse' | 'photo-gator' | 'photo-airboat' | 'photo-kalaga'
  | 'photo-gellhorn' | 'photo-ambrosia' | 'vice-city' | 'leonida-keys' | 'grassrivers' | 'mount-kalaga' | 'ambrosia' | 'port-gellhorn';
/** A map point (its id works with /map/poi and the map's links). */
export interface PhotoPlace { id: string; name: string }
export interface Photo {
  id: string; author: string; region: RegionId; art: PhotoArt; place: PhotoPlace; caption: string; likes: number; comments: number; takenAt: string;
  mode: { time: string; weather: string; filter: string; lens: string }; replies: { author: string; text: string }[]; followed: boolean;
}
export interface MyPhoto { id: string; art: PhotoArt; region: RegionId; place: PhotoPlace; caption: string; time: string }
export interface Challenge { id: string; title: string; goal: number; unit: string; done: number; players: number; endsAt: string; community?: { goal: number; done: number } }
export interface Creator { id: string; name: string; focus: string; followers: number; featured: string; scene: RegionId }
export type RivalStat = 'story' | 'trophies' | 'completion' | 'playtime' | 'flamingos' | 'wainK' | 'stunts' | 'races';
export interface Community {
  photos: Photo[]; featured: string; contest: { theme: string; brief: string; entries: number; endsAt: string; top: string[] }; mine: MyPhoto[];
  challenges: Challenge[]; creators: Creator[];
  rival: { gamertag: string; platform: string; rows: { id: RivalStat; unit: 'percent' | 'count' | 'hours'; me: number; them: number }[] };
}
export interface Home {
  player: Player; currentMission: Mission; chapterTitle: string; featured: NewsItem;
  toFind: { region: RegionId; left: number }[]; sponsor: Sponsor; online: { announced: boolean; live: boolean; day: string };
}
export interface RegionDetail {
  region: Region; places: Place[];
  collectibles: { id: string; name: string; region: RegionId; total: number; found: number }[];
  missions: { done: number; total: number }; hours: number;
}

export interface PoiCategory { id: string; name: string; one: string; icon: string; total: number; found: number; spoilers?: number; /** What this kind of place is (the app's own text). */ desc: string }
export interface PoiGroup { id: string; name: string; color: string; categories: PoiCategory[] }
export interface Poi {
  id: string; cat: string; region: RegionId; x: number; y: number; n: number; area: string; found: boolean;
  name?: string; status?: 'done' | 'current' | 'locked'; chapter?: number; mission?: string; spoiler?: boolean;
  /** The game's own place and name, from gta6map.io; the id is then its id there. */
  exact?: boolean;
}
export interface MapArea { name: string; region: RegionId; x: number; y: number }
/** Where exact points come from: credit and a link to each place's page (link + id). */
export interface MapSource { name: string; url: string; link: string; linkEs: string }

/** The route to 100% (contract 0.9.0): a suggested order; positions are the game's, the order and times the app's. */
export type SweepKind = 'collect' | 'stunts' | 'activities' | 'crime' | 'discover';
export interface RouteStep {
  id: string; type: 'story' | 'side' | 'sweep' | 'before' | 'launder' | 'final';
  chapter?: number; missions?: string[]; lines?: string[];
  kind?: SweepKind; region?: RegionId; area?: string; part?: number; parts?: number; stops?: string[]; minutes?: number;
}
export interface RouteStage { n: number; title: string; sub: string; regions: RegionId[]; steps: RouteStep[]; minutes: number }
export interface Route { stages: RouteStage[]; reqOf: Record<string, string>; kinds: Record<SweepKind, string> }
