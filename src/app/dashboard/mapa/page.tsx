import { createClient } from '@/lib/supabase/server';

type ZoneRow = {
  id: string;
  label: string;
  polygon: Array<{ x: number; y: number }>;
  color: string;
  frontId: string | null;
  frontName: string | null;
};

type MapRow = {
  id: string;
  name: string;
  imageUrl: string;
  width: number | null;
  height: number | null;
  zones: ZoneRow[];
};

export default async function MapaPage() {
  const supabase = await createClient();

  const { data: mapsData, error } = await supabase
    .from('mine_maps')
    .select('*, map_zones(*, fronts(name))')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  if (error) console.error('[Mapa] Supabase error:', error.message);

  const map: MapRow | null = mapsData
    ? {
        id: String(mapsData.id),
        name: String(mapsData.name),
        imageUrl: String(mapsData.image_url),
        width: mapsData.image_width ?? null,
        height: mapsData.image_height ?? null,
        zones: ((mapsData.map_zones ?? []) as Record<string, unknown>[]).map((z) => ({
          id: String(z.id),
          label: String(z.label ?? ''),
          polygon: Array.isArray(z.polygon) ? (z.polygon as Array<{ x: number; y: number }>) : [],
          color: String(z.color ?? '#64748b'),
          frontId: z.front_id ? String(z.front_id) : null,
          frontName: (z.fronts as { name?: string } | null)?.name ?? null,
        })),
      }
    : null;

  // Frentes for sidebar
  const { data: frontsData } = await supabase
    .from('fronts')
    .select('id, name, is_active')
    .eq('is_active', true)
    .order('name');

  const fronts = (frontsData ?? []).map(f => ({
    id: String(f.id),
    name: String(f.name),
  }));

  if (!map) {
    return (
      <div className="animate-fadein">
        <div className="page-header">
          <div>
            <h1 className="page-title">Mapa de Zonas</h1>
            <p className="page-subtitle">Vista geoespacial de frentes y zonas de operación</p>
          </div>
          <div className="page-actions">
            <a href="/dashboard/admin/mapa-editor" className="btn btn-primary btn-sm">
              + Configurar Mapa
            </a>
          </div>
        </div>

        <div className="empty-state-premium" style={{ minHeight: 400 }}>
          <div className="esp-icon-wrapper">
            <span className="esp-icon">🗺️</span>
            <div className="esp-ring"></div>
          </div>
          <h3 className="esp-title">Sin mapa configurado</h3>
          <p className="esp-desc">
            Aún no se ha subido la imagen base del mapa de la mina.
            Ve a <strong>Administración → Editor de Mapa</strong> para cargar la imagen y dibujar las zonas de operación.
          </p>
          <a href="/dashboard/admin/mapa-editor" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
            🖊️ Ir al Editor de Mapa
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mapa de Zonas</h1>
          <p className="page-subtitle">{map.name} — Vista de operación en tiempo real</p>
        </div>
        <div className="page-actions">
          <a href="/dashboard/admin/mapa-editor" className="btn btn-secondary btn-sm">
            🖊️ Editar Mapa
          </a>
        </div>
      </div>

      <div className="grid-map">
        {/* Map container */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="mine-map-container">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={map.imageUrl}
              alt={`Mapa ${map.name}`}
              className="mine-map-image"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
            <svg
              className="mine-map-svg-overlay"
              viewBox={`0 0 ${map.width ?? 1000} ${map.height ?? 600}`}
              preserveAspectRatio="none"
            >
              {map.zones.map((zone) => {
                if (zone.polygon.length < 3) return null;
                const points = zone.polygon
                  .map(p => `${p.x * (map.width ?? 1000) / 100},${p.y * (map.height ?? 600) / 100}`)
                  .join(' ');
                const cx = zone.polygon.reduce((s, p) => s + p.x, 0) / zone.polygon.length;
                const cy = zone.polygon.reduce((s, p) => s + p.y, 0) / zone.polygon.length;
                return (
                  <g key={zone.id}>
                    <polygon
                      points={points}
                      className="zone-polygon zone-active"
                    />
                    <text
                      x={`${cx}%`}
                      y={`${cy}%`}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="zone-label"
                    >
                      {zone.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Sidebar: zona legend */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-header">
            <span className="card-title">Zonas Operativas</span>
            <span className="badge info">{fronts.length} frentes</span>
          </div>
          <div className="flex-col gap-3">
            {fronts.length === 0 ? (
              <p className="text-sm text-muted text-center p-4">Sin frentes configurados</p>
            ) : (
              fronts.map(f => (
                <div
                  key={f.id}
                  className="flex items-center gap-3 p-3 bg-subtle rounded-lg cursor-pointer hover:bg-elevated transition-colors"
                >
                  <div className="w-3 h-3 rounded-full bg-green flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{f.name}</div>
                    <div className="text-xs text-muted">Activo</div>
                  </div>
                  <span className="badge active text-xs">OP</span>
                </div>
              ))
            )}
          </div>

          {/* Leyenda */}
          <div className="mt-6 pt-4 border-t border-solid border-border">
            <div className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Leyenda</div>
            <div className="flex-col gap-2">
              {[
                { color: 'var(--status-active)', label: 'Operativo' },
                { color: 'var(--brand-primary)', label: 'En espera' },
                { color: 'var(--status-danger)', label: 'Detenido' },
                { color: 'var(--status-offline)', label: 'Sin reporte' },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: color }} />
                  <span className="text-secondary">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
