// Types for contract/openapi.yaml v0.2.0 (hand-written; the contract is the source of truth).
export type RegionId = 'mount-kalaga' | 'ambrosia' | 'port-gellhorn' | 'grassrivers' | 'vice-city' | 'leonida-keys';
export type PlaceType = 'shop' | 'safehouse' | 'landmark' | 'service';
export type Protagonist = 'jason' | 'lucia' | 'duo';
export interface Region { id: RegionId; name: string; kind: string; center: { x: number; y: number }; blurb: string; left?: number }
export interface Place { id: string; region: RegionId; name: string; type: PlaceType; x: number; y: number }
export interface Mission { id: string; chapter: number; order: number; title: string; who: Protagonist; region: RegionId; status: 'done' | 'current' | 'locked'; completedAt?: string; medal?: 'gold' | 'silver' | 'bronze'; minutes?: number }
export interface ProtagonistStats { distanceKm: number; wantedMaxStars: number; timesWanted: number; headshots: number; vehiclesStolen: number }
export interface Player {
  id: string; gamertag: string; platform: string; startedAt: string; playtimeHours: number; storyPercent: number; currentMissionId: string;
  money: { jason: number; lucia: number };
  stats: { jason: ProtagonistStats; lucia: ProtagonistStats; duo: { missionsTogether: number; photosTaken: number; goldMedals: number } };
  timeByRegion: { region: RegionId; hours: number }[];
  curiosities: string[];
}
export type NewsKind = 'launch' | 'patch' | 'guide' | 'known-issue' | 'event' | 'online';
export interface NewsItem { id: string; publishedAt: string; kind: NewsKind; title: string; summary: string }
export interface DemoMoment { id: 'launch' | 'today' | 'online'; at: string; label: string }
export interface Sponsor { id: string; name: string; line: string }
export interface Home {
  player: Player; currentMission: Mission; chapterTitle: string; featured: NewsItem;
  toFind: { region: RegionId; left: number }[]; sponsor: Sponsor; online: { announced: boolean; live: boolean; day: string };
}
export interface RegionDetail {
  region: Region; places: Place[];
  collectibles: { id: string; name: string; region: RegionId; total: number; found: number }[];
  missions: { done: number; total: number }; hours: number;
}
