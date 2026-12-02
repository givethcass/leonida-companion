// Mapa: the island on the left, a panel on the right. With no region chosen the panel lists the six regions
// and what is left in each; choosing one (on the map or in the list) zooms in and shows its progress,
// collectibles and places.
import { useState } from 'react';
import { api, type Place, type PlaceType, type Region, type RegionDetail, type RegionId } from '../lib/api';
import { useApp } from '../lib/app';
import { ART, PLACE_COLOR, PLACE_LABEL, REGION_COLOR } from '../lib/content';
import { Icon, Pill, Progress } from '../ui/bits';
import { LeonidaMap } from '../ui/LeonidaMap';

const ALL: PlaceType[] = ['shop', 'safehouse', 'landmark', 'service'];

export function Mapa({ region }: { region?: string }) {
  const { go, t } = useApp();
  const regions = api.get<Region[]>('/map/regions');
  const places = api.get<Place[]>('/map/places');
  const [layers, setLayers] = useState<PlaceType[]>(ALL);
  const focus = regions.some((r) => r.id === region) ? (region as RegionId) : undefined;
  const toggle = (l: PlaceType) => setLayers((s) => (s.includes(l) ? s.filter((x) => x !== l) : [...s, l]));

  return (
    <div className="max-w-[1440px] mx-auto px-10 pt-8 grid grid-cols-[1fr_440px] gap-8">
      <div className="sticky top-[92px] h-[calc(100vh-116px)] min-h-[640px]">
        <LeonidaMap regions={regions} places={places} layers={layers} focus={focus} onRegion={(id) => go(id ? `mapa/${id}` : 'mapa')} />
        <div className="absolute top-5 left-5 flex gap-2" role="group" aria-label={t('Capas')}>
          {ALL.map((l) => {
            const on = layers.includes(l);
            return (
              <button key={l} onClick={() => toggle(l)} aria-pressed={on}
                className={`h-9 pl-2.5 pr-3.5 rounded-full inline-flex items-center gap-2 text-sm font-bold backdrop-blur-md border transition-colors ${on ? 'bg-[#1a1220]/70 border-white/25 text-white' : 'bg-[#1a1220]/35 border-white/10 text-subtle'}`}>
                <span className="size-3 rounded-full border-2 border-[#1a1220]" style={{ background: on ? PLACE_COLOR[l] : 'transparent', boxShadow: `0 0 0 1.5px ${PLACE_COLOR[l]}` }} />{t(PLACE_LABEL[l])}
              </button>
            );
          })}
        </div>
        {focus && (
          <button onClick={() => go('mapa')} className="absolute top-5 right-5 h-9 px-4 rounded-full inline-flex items-center gap-2 text-sm font-bold bg-[#1a1220]/70 backdrop-blur-md border border-white/25 hover:bg-[#1a1220]/90">
            <Icon name="back" className="size-4" />{t('Toda Leonida')}
          </button>
        )}
      </div>
      <aside className="pb-8">{focus ? <RegionPanel id={focus} key={focus} /> : <Overview regions={regions} />}</aside>
    </div>
  );
}

function Overview({ regions }: { regions: Region[] }) {
  const { t } = useApp();
  const left = regions.reduce((s, r) => s + (r.left ?? 0), 0);
  return (
    <div className="animate-rise">
      <div className="eyebrow text-amber">{t('{a} regiones', { a: regions.length })} · {t('Faltan {a}', { a: left })}</div>
      <h1 className="display text-[72px] mt-3 sunset-text">Leonida</h1>
      <p className="text-muted mt-3">{t('Elige una región en el mapa o en la lista para ver qué te falta ahí.')}</p>
      <div className="mt-7 space-y-3">
        {regions.map((r) => (
          <a key={r.id} href={`#/mapa/${r.id}`} className="lift group flex items-center gap-4 p-3 pr-5 card hover:bg-white/8">
            <div className="size-[72px] shrink-0 rounded-2xl overflow-hidden"><img src={ART[r.id]} alt="" className="size-full object-cover" /></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: REGION_COLOR[r.id] }} /><span className="font-extrabold text-lg">{r.name}</span></div>
              <div className="text-subtle text-sm mt-0.5">{t(r.kind)} · {t('Condado de {a}', { a: r.county })}</div>
            </div>
            <div className="text-right">
              <div className="display text-[26px] tabular" style={{ color: REGION_COLOR[r.id] }}>{r.left}</div>
              <div className="text-[11px] eyebrow text-subtle">{t('Faltan')}</div>
            </div>
          </a>
        ))}
      </div>
      <p className="text-subtle text-sm mt-6 leading-relaxed">{t('Leonida tiene cinco condados: Mariana, Vice-Dale, Kelly, Leonard y Lummox. El mapa es la Florida real rehecha como isla, con el acomodo del juego: el Panhandle envuelve el noroeste como costa de Port Gellhorn, el lago queda al noreste, Vice City al este y los Cayos terminan en una isla al suroeste. Las ubicaciones son aproximadas.')}</p>
    </div>
  );
}

function RegionPanel({ id }: { id: RegionId }) {
  const { t } = useApp();
  const d = api.get<RegionDetail>(`/map/regions/${id}`);
  const tint = REGION_COLOR[id];
  const types = ALL.filter((k) => d.places.some((p) => p.type === k));
  return (
    <div className="animate-rise">
      <div className="relative h-56 rounded-[26px] overflow-hidden border border-white/10">
        <img src={ART[id]} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1220] to-transparent" />
        <div className="absolute left-6 bottom-5">
          <Pill tone="glass">{t(d.region.kind)}</Pill>
          <h1 className="display text-[50px] mt-2">{d.region.name}</h1>
        </div>
      </div>
      <div className="text-subtle font-bold mt-5">{t('Condado de {a}', { a: d.region.county })}</div>
      <p className="text-muted text-[17px] leading-relaxed mt-2">{t(d.region.blurb)}</p>

      <div className="grid grid-cols-2 gap-3 mt-6">
        <div className="card p-4"><div className="display text-[32px] tabular" style={{ color: tint }}>{d.missions.done}/{d.missions.total}</div><div className="eyebrow text-[11px] text-subtle mt-1">{t('Misiones')}</div></div>
        <div className="card p-4"><div className="display text-[32px] tabular" style={{ color: tint }}>{t('{a} h', { a: d.hours })}</div><div className="eyebrow text-[11px] text-subtle mt-1">{t('Tiempo de juego')}</div></div>
      </div>

      <h2 className="font-extrabold text-xl mt-8">{t('Coleccionables')}</h2>
      <div className="mt-3 space-y-3">
        {d.collectibles.filter((c) => c.total > 0).map((c) => (
          <div key={c.id}>
            <div className="flex justify-between text-sm font-bold"><span>{t(c.name)}</span><span className="tabular text-subtle">{c.found}/{c.total}</span></div>
            <Progress value={c.found / c.total} tint={c.found === c.total ? '#5FD3A0' : undefined} className="mt-1.5" />
          </div>
        ))}
      </div>
      <p className="text-subtle text-xs mt-3">{t('Los totales son los del juego; el reparto por región es una estimación de la app.')}</p>

      {d.places.length > 0 && (
        <>
          <h2 className="font-extrabold text-xl mt-8">{t('Lugares en {a}', { a: d.region.name })}</h2>
          <div className="mt-3 space-y-4">
            {types.map((k) => (
              <div key={k}>
                <div className="eyebrow text-[11px] text-subtle mb-2">{t(PLACE_LABEL[k])}</div>
                <div className="flex flex-wrap gap-2">
                  {d.places.filter((p) => p.type === k).map((p) => (
                    <span key={p.id} className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-white/6 border border-white/10 text-sm font-semibold">
                      <span className="size-2.5 rounded-full" style={{ background: PLACE_COLOR[k] }} />{t(p.name)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
