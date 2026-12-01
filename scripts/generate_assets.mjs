#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const INV_PATH = path.join(ROOT, 'data', 'asset_inventory.json');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'sprites');
const MANIFEST_PATH = path.join(ROOT, 'public', 'assets', 'manifest.json');

const inventory = JSON.parse(fs.readFileSync(INV_PATH, 'utf8'));

// Isometric tile geometry: 128x64 ground diamond centered at (64, 80) inside 128x112 SVG canvas.
// Diamond vertices: N=(64,48), E=(124,78), S=(64,108), W=(4,78) -> wait exact 2:1 120x60 or 128x64!
// Using full 128x64 diamond anchored at S=(64,110), W=(0,78), N=(64,46), E=(128,78):
const W = 128;
const H = 112;
const N_X = 64, N_Y = 46;
const E_X = 128, E_Y = 78;
const S_X = 64, S_Y = 110;
const W_X = 0, W_Y = 78;
const CX = 64, CY = 78;

function svgWrap(body, w = W, h = H, anchorY = CY) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" data-anchor-x="${w / 2}" data-anchor-y="${anchorY}">\n${body}\n</svg>\n`;
}

// Project normalized tile-plane coords u in [-1,1] (W->E axis? no, iso u along NE, v along SE)
// Actually: u in [0,1] along W->N edge, v in [0,1] along W->S edge:
// p(u,v) = W + u*(N-W) + v*(S-W) - z*(0,1)
function isoPt(u, v, z = 0) {
  const x = W_X + u * (N_X - W_X) + v * (S_X - W_X);
  const y = W_Y + u * (N_Y - W_Y) + v * (S_Y - W_Y) - z;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

function pts(list) {
  return list.map(([x, y]) => `${x},${y}`).join(' ');
}

function isoBox(u0, v0, u1, v1, z0, z1, colLeft, colRight, colTop, stroke = 'rgba(30,26,24,0.35)') {
  // SW face: v = v1, u from u0..u1
  const sw00 = isoPt(u0, v1, z0);
  const sw10 = isoPt(u1, v1, z0);
  const sw11 = isoPt(u1, v1, z1);
  const sw01 = isoPt(u0, v1, z1);
  // SE face: u = u1, v from v0..v1
  const se00 = isoPt(u1, v0, z0);
  const se10 = isoPt(u1, v1, z0);
  const se11 = isoPt(u1, v1, z1);
  const se01 = isoPt(u1, v1 === v0 ? v1 : v0, z1);
  // Top face
  const t00 = isoPt(u0, v0, z1);
  const t10 = isoPt(u1, v0, z1);
  const t11 = isoPt(u1, v1, z1);
  const t01 = isoPt(u0, v1, z1);
  return [
    `<polygon points="${pts([sw00, sw10, sw11, sw01])}" fill="${colLeft}" stroke="${stroke}" stroke-width="0.9"/>`,
    `<polygon points="${pts([se00, se10, se11, se01])}" fill="${colRight}" stroke="${stroke}" stroke-width="0.9"/>`,
    `<polygon points="${pts([t00, t10, t11, t01])}" fill="${colTop}" stroke="${stroke}" stroke-width="0.9"/>`,
  ].join('\n');
}

function climateRoof(u0, v0, u1, v1, zBase, roofStyle, culturalPalette) {
  const { accent = '#B85D3B', wood = '#6E4F35', stone = '#8C908E' } = culturalPalette || {};
  const uc = (u0 + u1) / 2;
  const vc = (v0 + v1) / 2;
  if (roofStyle === 'snow_pitched') {
    const ridgeH = zBase + 22;
    const pW0 = isoPt(u0 - 0.05, vc, zBase + 1);
    const pW1 = isoPt(u1 + 0.05, vc, ridgeH);
    const pE0 = isoPt(u0 - 0.05, v1 + 0.06, zBase - 2);
    const pE1 = isoPt(u1 + 0.05, v1 + 0.06, zBase - 2);
    const r0 = isoPt(u0 - 0.03, vc, ridgeH);
    const r1 = isoPt(u1 + 0.03, vc, ridgeH);
    const n0 = isoPt(u0 - 0.05, v0 - 0.05, zBase - 1);
    const n1 = isoPt(u1 + 0.05, v0 - 0.05, zBase - 1);
    const s0 = isoPt(u0 - 0.05, v1 + 0.05, zBase - 1);
    const s1 = isoPt(u1 + 0.05, v1 + 0.05, zBase - 1);
    // Steep pitched snowcap roof + stone chimney + icicle trim
    const [chx, chy] = isoPt(u0 + 0.14, v0 + 0.25, ridgeH + 5);
    return [
      `<polygon points="${pts([n0, n1, r1, r0])}" fill="#D6E2EC" stroke="#5A6B7C" stroke-width="0.9"/>`,
      `<polygon points="${pts([r0, r1, s1, s0])}" fill="#F1F6FA" stroke="#7A8C9E" stroke-width="0.9"/>`,
      `<polygon points="${pts([n0, r0, s0])}" fill="${wood}" stroke="#2F261F" stroke-width="0.8"/>`,
      `<polygon points="${pts([n1, r1, s1])}" fill="#9BA8B4" stroke="#2F261F" stroke-width="0.8"/>`,
      `<rect x="${chx - 3}" y="${chy - 6}" width="6" height="10" fill="${stone}" stroke="#2E2E33" stroke-width="0.8"/>`,
      `<ellipse cx="${chx}" cy="${chy - 9}" rx="4" ry="2.2" fill="rgba(230,236,242,0.75)"/>`,
      `<path d="M ${r0[0]},${r0[1]} L ${r1[0]},${r1[1]}" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>`,
    ].join('\n');
  }
  if (roofStyle === 'arid_flat') {
    const zR = zBase + 3;
    const t00 = isoPt(u0 - 0.02, v0 - 0.02, zR);
    const t10 = isoPt(u1 + 0.02, v0 - 0.02, zR);
    const t11 = isoPt(u1 + 0.02, v1 + 0.02, zR);
    const t01 = isoPt(u0 - 0.02, v1 + 0.02, zR);
    const b01 = isoPt(u0 - 0.02, v1 + 0.02, zBase);
    const b11 = isoPt(u1 + 0.02, v1 + 0.02, zBase);
    const b10 = isoPt(u1 + 0.02, v0 - 0.02, zBase);
    // Windcatcher (badgir) tower on N corner
    const wc = isoBox(u0 + 0.04, v0 + 0.04, u0 + 0.20, v0 + 0.20, zR, zR + 13, '#D5B588', '#A6885E', '#E3CA9E');
    return [
      `<polygon points="${pts([b01, b11, t11, t01])}" fill="#C7A579" stroke="#5A452C" stroke-width="0.8"/>`,
      `<polygon points="${pts([b11, b10, t10, t11])}" fill="#9D7D54" stroke="#5A452C" stroke-width="0.8"/>`,
      `<polygon points="${pts([t00, t10, t11, t01])}" fill="#DEC59C" stroke="#7A5E3B" stroke-width="0.9"/>`,
      `<polygon points="${pts([isoPt(u0 + 0.06, v0 + 0.06, zR + 0.2), isoPt(u1 - 0.06, v0 + 0.06, zR + 0.2), isoPt(u1 - 0.06, v1 - 0.06, zR + 0.2), isoPt(u0 + 0.06, v1 - 0.06, zR + 0.2)])}" fill="#AD8C62" opacity="0.65"/>`,
      wc,
    ].join('\n');
  }
  if (roofStyle === 'wet_stilt') {
    const ridgeH = zBase + 15;
    const n0 = isoPt(u0 - 0.08, v0 - 0.08, zBase - 2);
    const n1 = isoPt(u1 + 0.08, v0 - 0.08, zBase - 2);
    const s0 = isoPt(u0 - 0.08, v1 + 0.08, zBase - 2);
    const s1 = isoPt(u1 + 0.08, v1 + 0.08, zBase - 2);
    const r0 = isoPt(u0 + 0.04, vc, ridgeH);
    const r1 = isoPt(u1 - 0.04, vc, ridgeH);
    // Pilings underneath
    const p1 = isoPt(u0 + 0.04, v1 - 0.02, 0), p1t = isoPt(u0 + 0.04, v1 - 0.02, 7);
    const p2 = isoPt(u1 - 0.04, v1 - 0.02, 0), p2t = isoPt(u1 - 0.04, v1 - 0.02, 7);
    const p3 = isoPt(u1 - 0.02, v0 + 0.06, 0), p3t = isoPt(u1 - 0.02, v0 + 0.06, 7);
    return [
      `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p1t[0]}" y2="${p1t[1]}" stroke="#543D28" stroke-width="2.2"/>`,
      `<line x1="${p2[0]}" y1="${p2[1]}" x2="${p2t[0]}" y2="${p2t[1]}" stroke="#543D28" stroke-width="2.2"/>`,
      `<line x1="${p3[0]}" y1="${p3[1]}" x2="${p3t[0]}" y2="${p3t[1]}" stroke="#422E1C" stroke-width="2.2"/>`,
      `<polygon points="${pts([n0, n1, r1, r0])}" fill="#8A7642" stroke="#3D321B" stroke-width="0.9"/>`,
      `<polygon points="${pts([r0, r1, s1, s0])}" fill="#B49C5A" stroke="#3D321B" stroke-width="0.9"/>`,
      `<polygon points="${pts([n0, r0, s0])}" fill="#6B582E" stroke="#3D321B" stroke-width="0.8"/>`,
      `<polygon points="${pts([n1, r1, s1])}" fill="#7C6838" stroke="#3D321B" stroke-width="0.8"/>`,
    ].join('\n');
  }
  if (roofStyle === 'highland_stone') {
    const ridgeH = zBase + 9;
    const n0 = isoPt(u0 - 0.02, v0 - 0.02, zBase);
    const n1 = isoPt(u1 + 0.02, v0 - 0.02, zBase);
    const s0 = isoPt(u0 - 0.02, v1 + 0.02, zBase);
    const s1 = isoPt(u1 + 0.02, v1 + 0.02, zBase);
    const r0 = isoPt(u0 + 0.1, vc, ridgeH);
    const r1 = isoPt(u1 - 0.1, vc, ridgeH);
    return [
      `<polygon points="${pts([n0, n1, r1, r0])}" fill="#6E7278" stroke="#2D3036" stroke-width="0.9"/>`,
      `<polygon points="${pts([r0, r1, s1, s0])}" fill="#9A9684" stroke="#2D3036" stroke-width="0.9"/>`,
      `<polygon points="${pts([n0, r0, s0])}" fill="#5D6066" stroke="#2D3036" stroke-width="0.8"/>`,
      `<polygon points="${pts([n1, r1, s1])}" fill="#7E7D73" stroke="#2D3036" stroke-width="0.8"/>`,
    ].join('\n');
  }
  // temperate_gable / default
  const ridgeH = zBase + 13;
  const n0 = isoPt(u0 - 0.04, v0 - 0.04, zBase);
  const n1 = isoPt(u1 + 0.04, v0 - 0.04, zBase);
  const s0 = isoPt(u0 - 0.04, v1 + 0.04, zBase);
  const s1 = isoPt(u1 + 0.04, v1 + 0.04, zBase);
  const r0 = isoPt(u0, vc, ridgeH);
  const r1 = isoPt(u1, vc, ridgeH);
  return [
    `<polygon points="${pts([n0, n1, r1, r0])}" fill="${accent}" stroke="#332219" stroke-width="0.9"/>`,
    `<polygon points="${pts([r0, r1, s1, s0])}" fill="${accent}" opacity="0.85" stroke="#332219" stroke-width="0.9"/>`,
    `<polygon points="${pts([n0, r0, s0])}" fill="${wood}" stroke="#332219" stroke-width="0.8"/>`,
    `<polygon points="${pts([n1, r1, s1])}" fill="${wood}" stroke="#332219" stroke-width="0.8"/>`,
  ].join('\n');
}

const CULTURAL_PALETTES = {
  universal: { left: '#C2A886', right: '#9A8162', top: '#D6BF9F', accent: '#9D5B3B', wood: '#6E4F35', stone: '#8C908E' },
  east_asia_timber_hangtu: { left: '#B89F78', right: '#8E7958', top: '#CFB894', accent: '#595E66', wood: '#8E2D24', stone: '#7C828A' },
  south_asia_fired_brick: { left: '#A9523B', right: '#7D3B29', top: '#C4684F', accent: '#D8BE94', wood: '#5C3A21', stone: '#B59B74' },
  near_east_mudbrick: { left: '#C7A579', right: '#9E7F57', top: '#DEC59C', accent: '#1E8C99', wood: '#705132', stone: '#DED4C1' },
  african_laterite_stone: { left: '#9F4D30', right: '#783821', top: '#BA6242', accent: '#E6C465', wood: '#5E412A', stone: '#5E5A58' },
  mediterranean_ashlar: { left: '#E2D7C0', right: '#B3A790', top: '#F0E8D6', accent: '#B85D3B', wood: '#6B4D33', stone: '#A29F96' },
  andean_dry_stone: { left: '#87898F', right: '#63666B', top: '#A2A4AA', accent: '#B39E63', wood: '#665239', stone: '#73757A' },
  mesoamerican_stucco: { left: '#EDE7D9', right: '#C4BCB0', top: '#FAF6EC', accent: '#2E8BA6', wood: '#7D3D35', stone: '#9E968D' },
};

const BIOME_COLORS = {
  river_floodplain: { fill: '#4E4335', hi: '#62944B', water: '#5A8B82', sand: '#C9B996' },
  temperate_woodland: { fill: '#4C6B3C', hi: '#688A3F', tree: '#2F522B', rock: '#8C908E' },
  arid_piedmont: { fill: '#B98B63', hi: '#7D8052', cliff: '#D0C3AE', sand: '#C99B70' },
  grassland_steppe: { fill: '#C2A65B', hi: '#7D874B', cliff: '#D2BA8A', rock: '#A39162' },
  high_mountain_puna: { fill: '#6B6E74', hi: '#A89458', salar: '#EAE8E1', water: '#346B8C' },
  shallow_lake_wetland: { fill: '#4B7D6D', hi: '#4A7C3A', muck: '#353028', water: '#5F9383' },
  tropical_forest: { fill: '#1E4D2B', hi: '#346E33', laterite: '#99482F', tree: '#153B20' },
  tropical_savanna: { fill: '#C79F46', hi: '#556B32', ferric: '#9F4D30', tree: '#445926' },
  coastal_archipelago: { fill: '#2EA6A4', hi: '#5E7843', sand: '#EFE4C8', deep: '#1E3D66' },
  cold_tundra_boreal: { fill: '#8E9B87', hi: '#EAEFF2', tree: '#243A32', water: '#7CA0B2' },
  hyper_arid_desert: { fill: '#DFA76C', hi: '#F2EFE9', rock: '#5C5249', palm: '#477A3B' },
};

function drawGroundDiamond(fill, edge = 'rgba(255,255,255,0.10)') {
  return `<polygon points="${pts([[N_X, N_Y], [E_X, E_Y], [S_X, S_Y], [W_X, W_Y]])}" fill="${fill}" stroke="${edge}" stroke-width="0.8"/>`;
}

function generateSpriteSvg(asset, climateVariant = null) {
  const id = asset.asset_id;
  const cat = asset.category;
  const pal = CULTURAL_PALETTES[asset.cultural_style_variants?.[0]] || CULTURAL_PALETTES.universal;
  const roof = climateVariant && climateVariant !== 'none'
    ? climateVariant
    : (asset.climate_variants?.find(v => v !== 'none') || 'temperate_gable');

  // 1. Terrain & Biomes
  if (cat === 'terrain_and_biomes') {
    if (id.startsWith('biome_tile_')) {
      const bId = id.replace('biome_tile_', '');
      const bc = BIOME_COLORS[bId] || BIOME_COLORS.temperate_woodland;
      const base = drawGroundDiamond(bc.fill);
      let deco = '';
      if (bId === 'river_floodplain') {
        deco = `<path d="M22,74 Q54,68 78,80 T106,82" fill="none" stroke="${bc.water}" stroke-width="7" stroke-linecap="round"/><path d="M30,86 Q50,82 64,90" fill="none" stroke="${bc.hi}" stroke-width="2"/>`;
      } else if (bId === 'temperate_woodland' || bId === 'tropical_forest') {
        const tc = bc.tree || '#2F522B';
        deco = `<circle cx="48" cy="68" r="7" fill="${tc}"/><circle cx="54" cy="65" r="5" fill="${bc.hi}"/><circle cx="76" cy="76" r="8" fill="${tc}"/><circle cx="80" cy="72" r="5" fill="${bc.hi}"/><circle cx="62" cy="84" r="6" fill="${tc}"/>`;
      } else if (bId === 'coastal_archipelago') {
        deco = `<polygon points="${pts([isoPt(0.25, 0.25), isoPt(0.72, 0.28), isoPt(0.68, 0.72), isoPt(0.28, 0.65)])}" fill="${bc.sand}"/><polygon points="${pts([isoPt(0.34, 0.34), isoPt(0.62, 0.36), isoPt(0.58, 0.62), isoPt(0.36, 0.58)])}" fill="${bc.hi}"/>`;
      } else if (bId === 'cold_tundra_boreal') {
        deco = `<ellipse cx="52" cy="76" rx="16" ry="7" fill="${bc.hi}" opacity="0.85"/><polygon points="78,60 72,74 84,74" fill="${bc.tree}"/><polygon points="44,64 39,75 49,75" fill="${bc.tree}"/>`;
      } else if (bId === 'high_mountain_puna') {
        deco = `<polygon points="42,76 62,56 86,78" fill="#54575D" stroke="#3B3D42" stroke-width="0.8"/><polygon points="62,56 86,78 70,80" fill="#7D8088"/><ellipse cx="44" cy="84" rx="10" ry="4" fill="${bc.salar}" opacity="0.7"/>`;
      } else if (bId === 'shallow_lake_wetland') {
        deco = `<ellipse cx="64" cy="78" rx="34" ry="15" fill="${bc.water}"/><path d="M40,76 L40,68 M44,78 L44,69 M84,80 L84,71" stroke="${bc.hi}" stroke-width="2"/>`;
      } else {
        deco = `<ellipse cx="50" cy="74" rx="12" ry="5" fill="${bc.hi}" opacity="0.65"/><ellipse cx="78" cy="82" rx="10" ry="4" fill="${bc.hi}" opacity="0.55"/>`;
      }
      if (climateVariant === 'snow_pitched') {
        deco += `<polygon points="${pts([[N_X, N_Y], [E_X, E_Y], [S_X, S_Y], [W_X, W_Y]])}" fill="#EAEFF2" opacity="0.48"/>`;
      }
      return svgWrap(base + deco);
    }
    if (id.startsWith('hydro_')) {
      const col = id.includes('monsoon') ? '#1E3D66' : '#4C847E';
      return svgWrap(`<path d="M18,74 Q56,64 96,86" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/><path d="M24,73 Q58,65 90,84" fill="none" stroke="#8BC3BE" stroke-width="2" stroke-dasharray="6,6"/>`);
    }
    return svgWrap(`<polygon points="${pts([[N_X, N_Y + 4], [E_X - 8, E_Y], [S_X, S_Y - 4], [W_X + 8, W_Y]])}" fill="#EAEFF2" opacity="0.52" stroke="#B8C9D9" stroke-width="1"/>`);
  }

  // 2. Resource & Extraction
  if (cat === 'resource_and_extraction') {
    if (id === 'res_terraced_opencast_mine') {
      // Terraced stepped open-cast mine + timber adit hoist
      return svgWrap([
        `<polygon points="${pts([isoPt(0.12, 0.12), isoPt(0.88, 0.12), isoPt(0.88, 0.88), isoPt(0.12, 0.88)])}" fill="#7C776F" stroke="#3E3A35" stroke-width="1"/>`,
        `<polygon points="${pts([isoPt(0.22, 0.22, 4), isoPt(0.78, 0.22, 4), isoPt(0.78, 0.78, 4), isoPt(0.22, 0.78, 4)])}" fill="#5F5A53" stroke="#2D2A26" stroke-width="0.9"/>`,
        `<polygon points="${pts([isoPt(0.34, 0.34, 0), isoPt(0.68, 0.34, 0), isoPt(0.68, 0.68, 0), isoPt(0.34, 0.68, 0)])}" fill="#3D3833" stroke="#99482F" stroke-width="1.2"/>`,
        `<path d="M56,74 L56,56 L72,56 L72,74 M56,56 L64,49 L72,56" fill="none" stroke="#6E4F35" stroke-width="2"/>`,
        `<circle cx="48" cy="84" r="3" fill="#B5653B"/><circle cx="76" cy="82" r="3.5" fill="#46967D"/>`,
      ].join('\n'));
    }
    if (id === 'res_ruina_montium_hydraulic_scar') {
      return svgWrap([
        `<polygon points="20,80 56,42 106,72 72,102" fill="#8E6248" stroke="#4D3426" stroke-width="1"/>`,
        `<path d="M56,42 Q64,66 74,94" fill="none" stroke="#4C8FA6" stroke-width="5" stroke-linecap="round"/>`,
        `<rect x="48" y="34" width="18" height="8" fill="#A29F96" stroke="#3B3A36" stroke-width="0.8"/>`,
      ].join('\n'));
    }
    const accentMap = {
      res_flint_chert_outcrop: ['#8F9499', '#5A5E63'],
      res_obsidian_ridge: ['#262830', '#4D5263'],
      res_clay_digging_pit: ['#A86446', '#7A4630'],
      res_salt_evaporation_pan: ['#F4F2EC', '#D1CDC2'],
      res_surface_copper_tin_vein: ['#3B8E7A', '#6E5A4C'],
      res_iron_laterite_hematite_pit: ['#99482F', '#612D1D'],
      res_limestone_pozzolana_quarry: ['#DFD7C5', '#A9A293'],
      res_magnetite_lodestone_seam: ['#38424D', '#D94B38'],
      res_subsurface_aquifer_spring: ['#3A95A8', '#4A823F'],
    };
    if (id === 'res_wild_forage_cereals_tubers') {
      return svgWrap(`<ellipse cx="64" cy="78" rx="30" ry="14" fill="#6F8C46" opacity="0.75"/><path d="M46,78 L44,68 M54,80 L54,68 M66,76 L68,66 M78,81 L80,70" stroke="#E0BE58" stroke-width="2"/>`);
    }
    if (id === 'res_timber_logging_camp') {
      return svgWrap(`<circle cx="48" cy="72" r="8" fill="#2F522B"/><circle cx="76" cy="70" r="9" fill="#346E33"/><ellipse cx="60" cy="84" rx="5" ry="2.5" fill="#B89364" stroke="#5E4326"/><rect x="68" y="80" width="18" height="4" rx="1.5" fill="#7D5836" stroke="#3D2B19" stroke-width="0.7"/><rect x="70" y="76" width="16" height="4" rx="1.5" fill="#8C643F" stroke="#3D2B19" stroke-width="0.7"/>`);
    }
    const [c1, c2] = accentMap[id] || ['#8C908E', '#595C5B'];
    return svgWrap([
      `<polygon points="40,84 54,66 74,64 88,82 64,92" fill="${c2}" stroke="#2A2622" stroke-width="0.9"/>`,
      `<polygon points="48,78 58,64 72,72 62,84" fill="${c1}"/>`,
      id === 'res_subsurface_aquifer_spring' ? `<path d="M74,64 Q82,56 76,50 M74,64 Q66,56 70,50" fill="none" stroke="#4A823F" stroke-width="2.2"/>` : '',
    ].join('\n'));
  }

  // 3. Agriculture & Husbandry
  if (cat === 'agriculture_and_husbandry') {
    if (id === 'agri_ox_ard_plowed_field') {
      // Unmistakable long parallel furrows + yoked oxen + wooden ard plow!
      const plot = drawGroundDiamond('#6B5538', '#4A3924');
      let furrows = '';
      for (let t = 0.2; t <= 0.85; t += 0.14) {
        const a = isoPt(0.12, t), b = isoPt(0.88, t);
        furrows += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#3E2E1C" stroke-width="2.4"/>`;
      }
      // Paired oxen + yoke + plow
      const ox = isoPt(0.55, 0.45);
      const oxenSvg = `
        <ellipse cx="${ox[0] - 8}" cy="${ox[1] - 3}" rx="6.5" ry="4" fill="#9E6234" stroke="#2A1D12" stroke-width="0.8"/>
        <circle cx="${ox[0] - 2}" cy="${ox[1] - 5}" r="2.6" fill="#8B5329"/>
        <path d="M${ox[0] - 1},${ox[1] - 7} Q${ox[0] + 1},${ox[1] - 10} ${ox[0] + 3},${ox[1] - 8}" stroke="#EFE7D6" stroke-width="1.2" fill="none"/>
        <ellipse cx="${ox[0] - 14}" cy="${ox[1] + 2}" rx="6" ry="3.8" fill="#7E4C27" stroke="#2A1D12" stroke-width="0.8"/>
        <line x1="${ox[0] - 14}" y1="${ox[1] + 2}" x2="${ox[0] - 26}" y2="${ox[1] + 8}" stroke="#5A3F25" stroke-width="1.8"/>
        <circle cx="${ox[0] - 27}" cy="${ox[1] + 4}" r="2.5" fill="#D9A87E"/>
      `;
      return svgWrap(plot + furrows + oxenSvg);
    }
    if (id === 'agri_iron_seed_drill_rows') {
      const plot = drawGroundDiamond('#4F6E39', '#354A25');
      let rows = '';
      for (let t = 0.16; t <= 0.86; t += 0.11) {
        const a = isoPt(0.1, t), b = isoPt(0.9, t);
        rows += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#83B85A" stroke-width="2"/>`;
      }
      return svgWrap(plot + rows + `<rect x="58" y="68" width="12" height="7" fill="#595E66" stroke="#1E1A18" stroke-width="0.9"/>`);
    }
    if (id === 'agri_river_canal_irrigation' || id === 'agri_dujiangyan_fishmouth_weir') {
      const plot = drawGroundDiamond('#597D45', '#3D572F');
      const c1a = isoPt(0.05, 0.5), c1b = isoPt(0.95, 0.5);
      const c2a = isoPt(0.5, 0.1), c2b = isoPt(0.5, 0.9);
      const shadoof = `<line x1="78" y1="78" x2="78" y2="62" stroke="#6E4F35" stroke-width="2"/><line x1="62" y1="54" x2="92" y2="68" stroke="#8C6442" stroke-width="2"/><circle cx="92" cy="69" r="3" fill="#5A5248"/>`;
      return svgWrap(plot + `<line x1="${c1a[0]}" y1="${c1a[1]}" x2="${c1b[0]}" y2="${c1b[1]}" stroke="#4C91A1" stroke-width="5"/><line x1="${c2a[0]}" y1="${c2a[1]}" x2="${c2b[0]}" y2="${c2b[1]}" stroke="#4C91A1" stroke-width="4"/>` + shadoof);
    }
    if (id === 'agri_andean_andenes_terraces') {
      return svgWrap([
        isoBox(0.10, 0.10, 0.90, 0.90, 0, 7, '#73757A', '#595C61', '#5D8742'),
        isoBox(0.16, 0.16, 0.84, 0.68, 7, 14, '#73757A', '#595C61', '#6D994F'),
        isoBox(0.22, 0.22, 0.78, 0.48, 14, 21, '#73757A', '#595C61', '#7DAC5C'),
        `<circle cx="88" cy="86" r="7" fill="none" stroke="#4C91A1" stroke-width="2.2"/><circle cx="88" cy="86" r="3" fill="#4C91A1"/>`,
      ].join('\n'));
    }
    if (id === 'agri_chinampa_raised_islands') {
      const lake = drawGroundDiamond('#457B72', '#2E5952');
      const i1 = isoBox(0.14, 0.18, 0.46, 0.48, 0, 3, '#3E3325', '#2E251A', '#569943');
      const i2 = isoBox(0.54, 0.18, 0.86, 0.48, 0, 3, '#3E3325', '#2E251A', '#62AA4D');
      const i3 = isoBox(0.18, 0.56, 0.82, 0.84, 0, 3, '#3E3325', '#2E251A', '#52943F');
      return svgWrap(lake + i1 + i2 + i3 + `<circle cx="34" cy="70" r="3.5" fill="#77B858"/><circle cx="94" cy="70" r="3.5" fill="#77B858"/>`);
    }
    if (id === 'agri_qanat_oasis_plot') {
      const desert = drawGroundDiamond('#C99D6E', '#9C754E');
      const qanatCraters = `<circle cx="28" cy="64" r="3.5" fill="#9E7B54" stroke="#3D2E1E"/><circle cx="28" cy="64" r="1.4" fill="#2A3E45"/><circle cx="44" cy="70" r="3.5" fill="#9E7B54" stroke="#3D2E1E"/><circle cx="44" cy="70" r="1.4" fill="#2A3E45"/>`;
      const oasis = isoBox(0.45, 0.40, 0.88, 0.82, 0, 3, '#B59467', '#8F714B', '#4F9444');
      return svgWrap(desert + qanatCraters + oasis);
    }
    if (id === 'agri_livestock_wattle_pen' || id === 'agri_pastoral_transhumance_camp') {
      const ground = drawGroundDiamond('#947C56', '#69563B');
      const fence = `<polygon points="${pts([isoPt(0.18, 0.18, 5), isoPt(0.82, 0.18, 5), isoPt(0.82, 0.82, 5), isoPt(0.18, 0.82, 5)])}" fill="none" stroke="#6E4E2E" stroke-width="2.2" stroke-dasharray="4,2"/>`;
      const animals = `<ellipse cx="56" cy="76" rx="4.5" ry="3" fill="#EAE6DC"/><ellipse cx="70" cy="80" rx="4.5" ry="3" fill="#DDD7C8"/><ellipse cx="64" cy="72" rx="4" ry="2.6" fill="#C49A6C"/>`;
      return svgWrap(ground + fence + animals);
    }
    // hand hoed garden plot / botanical garden
    return svgWrap(drawGroundDiamond('#5B4B39', '#403427') + `<ellipse cx="52" cy="74" rx="14" ry="6" fill="#639647"/><ellipse cx="76" cy="80" rx="12" ry="5" fill="#77AA54"/>`);
  }

  // 4. Housing & Urban Fabric
  if (cat === 'housing_and_urban_fabric') {
    if (id === 'house_paleolithic_lean_to_hearth') {
      return svgWrap([
        drawGroundDiamond('#6B7349', 'none'),
        `<path d="M36,78 L50,58 L64,74" fill="#7E6240" stroke="#3D2B19" stroke-width="1"/>`,
        `<path d="M68,72 L82,58 L94,76" fill="#735838" stroke="#3D2B19" stroke-width="1"/>`,
        `<circle cx="64" cy="83" r="6" fill="#6D7075"/><circle cx="64" cy="82" r="3.8" fill="#FF7B29"/><circle cx="64" cy="80" r="2" fill="#FFD257"/>`,
      ].join('\n'));
    }
    if (id === 'house_lined_well_sanitation_pit') {
      return svgWrap([
        `<ellipse cx="64" cy="78" rx="20" ry="10" fill="#B59F7E"/>`,
        `<ellipse cx="60" cy="76" rx="8" ry="4.5" fill="#8C908E" stroke="#3E4145" stroke-width="1.2"/>`,
        `<ellipse cx="60" cy="75" rx="5" ry="2.6" fill="#2A7A8C"/>`,
        `<path d="M53,75 L53,61 L67,61 L67,75" fill="none" stroke="#6E4F35" stroke-width="2"/>`,
      ].join('\n'));
    }
    if (id === 'house_village_elevated_granary') {
      return svgWrap([
        isoBox(0.32, 0.34, 0.68, 0.68, 6, 22, pal.left, pal.right, pal.top),
        climateRoof(0.32, 0.34, 0.68, 0.68, 22, roof, pal),
      ].join('\n'));
    }
    if (id === 'house_urban_cloaca_outfall') {
      return svgWrap(isoBox(0.25, 0.25, 0.78, 0.78, 0, 14, pal.stone, '#5F6368', pal.top) + `<path d="M56,92 A8,9 0 0,1 72,92 Z" fill="#1D2B36"/>`);
    }
    const zTop = id.includes('insula') ? 32 : 17;
    const zBase = roof === 'wet_stilt' ? 7 : 0;
    const shell = isoBox(0.22, 0.22, 0.78, 0.78, zBase, zTop, pal.left, pal.right, pal.top);
    const crown = climateRoof(0.22, 0.22, 0.78, 0.78, zTop, roof, pal);
    const door = `<polygon points="${pts([isoPt(0.42, 0.78, zBase), isoPt(0.56, 0.78, zBase), isoPt(0.56, 0.78, zBase + 9), isoPt(0.42, 0.78, zBase + 9)])}" fill="#2F231A"/>`;
    return svgWrap(shell + door + crown);
  }

  // 5. Industry & Infrastructure
  if (cat === 'industry_and_infrastructure') {
    if (id === 'ind_han_blast_furnace_complex' || id === 'ind_industrial_smokestack_slot') {
      const hStack = id === 'ind_industrial_smokestack_slot' ? 54 : 42;
      const base = isoBox(0.18, 0.22, 0.82, 0.80, 0, 14, pal.left, pal.right, pal.top);
      const chimney = isoBox(0.36, 0.30, 0.62, 0.56, 14, hStack, '#704438', '#4F2F26', '#2D2724');
      const [sx, sy] = isoPt(0.49, 0.43, hStack + 4);
      const plume = id === 'ind_industrial_smokestack_slot'
        ? `<circle cx="${sx}" cy="${sy}" r="6" fill="#3B3D42" opacity="0.8"/><circle cx="${sx + 7}" cy="${sy - 6}" r="7.5" fill="#4E5157" opacity="0.65"/>`
        : `<circle cx="${sx}" cy="${sy}" r="5.5" fill="#595D63" opacity="0.75"/><circle cx="${sx + 6}" cy="${sy - 5}" r="6.5" fill="#74787F" opacity="0.55"/>`;
      const glow = `<circle cx="54" cy="78" r="4" fill="#FFD257"/>`;
      return svgWrap(base + chimney + glow + plume);
    }
    if (id === 'ind_african_clay_shaft_furnace') {
      return svgWrap([
        `<polygon points="52,84 58,42 70,42 76,84" fill="#9F4D30" stroke="#4D2315" stroke-width="1"/>`,
        `<ellipse cx="64" cy="42" rx="6" ry="2.5" fill="#FF7B29"/>`,
        `<ellipse cx="64" cy="84" rx="12" ry="5" fill="#783821"/>`,
        `<circle cx="64" cy="78" r="3.5" fill="#FF9E3B"/>`,
      ].join('\n'));
    }
    if (id === 'ind_roman_arch_aqueduct_spline') {
      return svgWrap([
        isoBox(0.08, 0.42, 0.92, 0.62, 0, 26, '#C9C2B2', '#9A9384', '#5CA8BF'),
        `<path d="M36,88 A6,11 0 0,1 48,88 Z" fill="#89A4B0"/><path d="M58,78 A6,11 0 0,1 70,78 Z" fill="#89A4B0"/><path d="M80,68 A6,11 0 0,1 92,68 Z" fill="#89A4B0"/>`,
      ].join('\n'));
    }
    if (id === 'ind_imperial_paved_road_spline') {
      return svgWrap(`<polygon points="${pts([isoPt(0.0, 0.36), isoPt(1.0, 0.36), isoPt(1.0, 0.64), isoPt(0.0, 0.64)])}" fill="#9D968A" stroke="#666057" stroke-width="0.9"/><line x1="20" y1="86" x2="108" y2="70" stroke="#DDD6C7" stroke-width="1.4" stroke-dasharray="6,5"/>`);
    }
    if (id === 'ind_watermill_flume_gearhouse') {
      return svgWrap([
        isoBox(0.28, 0.24, 0.76, 0.72, 0, 18, pal.left, pal.right, pal.top),
        climateRoof(0.28, 0.24, 0.76, 0.72, 18, roof, pal),
        `<circle cx="48" cy="82" r="10" fill="none" stroke="#6B4828" stroke-width="3"/><line x1="48" y1="72" x2="48" y2="92" stroke="#6B4828" stroke-width="1.6"/><line x1="38" y1="82" x2="58" y2="82" stroke="#6B4828" stroke-width="1.6"/>`,
      ].join('\n'));
    }
    if (id === 'ind_river_harbor_dock_lighthouse') {
      return svgWrap([
        isoBox(0.14, 0.20, 0.86, 0.80, 0, 8, '#A69F90', '#7E786B', '#C9C2B2'),
        isoBox(0.60, 0.24, 0.78, 0.42, 8, 42, '#EFE7D6', '#BEB6A5', '#FFCF4D'),
        `<circle cx="80" cy="24" r="5" fill="#FFB830" opacity="0.85"/>`,
      ].join('\n'));
    }
    const kiln = isoBox(0.26, 0.26, 0.74, 0.74, 0, 18, pal.left, pal.right, pal.top);
    const kilnRoof = climateRoof(0.26, 0.26, 0.74, 0.74, 18, roof, pal);
    return svgWrap(kiln + kilnRoof + `<circle cx="64" cy="78" r="3.5" fill="#FF8C2A"/>`);
  }

  // 6. Civic & Society Landmarks
  if (cat === 'civic_and_society_landmarks') {
    if (id === 'civ_megalithic_stone_circle') {
      return svgWrap([
        drawGroundDiamond('#6D7A4E', 'none'),
        `<rect x="44" y="58" width="5" height="16" fill="#7D8085" stroke="#2D3036" stroke-width="0.7"/>`,
        `<rect x="61" y="52" width="6" height="18" fill="#8C9096" stroke="#2D3036" stroke-width="0.7"/>`,
        `<rect x="78" y="60" width="5" height="15" fill="#73767C" stroke="#2D3036" stroke-width="0.7"/>`,
        `<rect x="52" y="72" width="14" height="5" fill="#9A9EA4" stroke="#2D3036" stroke-width="0.7"/>`,
      ].join('\n'));
    }
    if (id === 'civ_basalt_law_stela_courthouse') {
      return svgWrap([
        isoBox(0.20, 0.20, 0.78, 0.74, 0, 18, pal.left, pal.right, pal.top),
        climateRoof(0.20, 0.20, 0.78, 0.74, 18, roof, pal),
        isoBox(0.42, 0.76, 0.56, 0.90, 0, 22, '#2B2D33', '#1C1E22', '#3D4048'),
      ].join('\n'));
    }
    if (id === 'civ_ziggurat_pyramid_temple_platform' || id === 'civ_long_count_plaza_observatory') {
      return svgWrap([
        isoBox(0.10, 0.10, 0.90, 0.90, 0, 12, pal.left, pal.right, pal.top),
        isoBox(0.24, 0.24, 0.76, 0.76, 12, 24, pal.left, pal.right, pal.top),
        isoBox(0.38, 0.38, 0.62, 0.62, 24, 34, pal.accent, pal.right, pal.top),
      ].join('\n'));
    }
    if (id === 'civ_ashokan_pillar_dharmashala' || id === 'civ_aksumite_stela_meroitic_pyramid') {
      return svgWrap([
        isoBox(0.18, 0.20, 0.70, 0.70, 0, 14, pal.left, pal.right, pal.top),
        isoBox(0.68, 0.68, 0.80, 0.80, 0, 38, pal.stone, pal.right, '#E6C465'),
      ].join('\n'));
    }
    const b = isoBox(0.18, 0.18, 0.82, 0.82, 0, 22, pal.left, pal.right, pal.top);
    const r = climateRoof(0.18, 0.18, 0.82, 0.82, 22, roof, pal);
    return svgWrap(b + r);
  }

  // 7. Vehicles, Watercraft & Agents
  if (cat === 'vehicles_watercraft_and_agents') {
    if (id.startsWith('veh_watercraft')) {
      // Scale hull & rig cleanly by variant/size tag!
      if (id.includes('stream_era2') || id.includes('dugout')) {
        return svgWrap(`<ellipse cx="64" cy="78" rx="12" ry="3.5" fill="#6B4828" stroke="#2B1C0E" stroke-width="0.9"/><circle cx="64" cy="74" r="2.2" fill="#E0B48A"/>`, 128, 112);
      }
      if (id.includes('river_era3')) {
        return svgWrap(`<path d="M44,78 Q64,86 84,78 L78,73 L50,73 Z" fill="#8C5F34" stroke="#2D1E10" stroke-width="0.9"/><line x1="64" y1="76" x2="64" y2="54" stroke="#5A3C20" stroke-width="2"/><polygon points="54,56 74,56 72,68 56,68" fill="#F2E6C9" stroke="#7A6B4F" stroke-width="0.8"/>`);
      }
      if (id.includes('coast_era3')) {
        return svgWrap(`<path d="M36,78 Q64,88 92,78 L84,71 L44,71 Z" fill="#7A4F2B" stroke="#26180C" stroke-width="1"/><line x1="64" y1="75" x2="64" y2="48" stroke="#4D331B" stroke-width="2.2"/><polygon points="50,51 78,51 75,67 53,67" fill="#EAE0C8" stroke="#B5382B" stroke-width="1"/>`);
      }
      // monsoon_era5 or base: deep two-mast oceanic ship!
      return svgWrap(`<path d="M28,78 Q64,92 100,78 L90,69 L38,69 Z" fill="#6E4422" stroke="#1E140B" stroke-width="1"/><line x1="56" y1="74" x2="56" y2="40" stroke="#452B15" stroke-width="2.4"/><line x1="78" y1="74" x2="78" y2="48" stroke="#452B15" stroke-width="2"/><polygon points="40,43 72,46 66,66 44,64" fill="#F4ECDA" stroke="#2868A6" stroke-width="1"/><polygon points="74,50 92,55 86,67 74,65" fill="#E8DCC2" stroke="#C83728" stroke-width="0.9"/>`);
    }
    if (id === 'veh_snow_runner_sledge') {
      return svgWrap(`<path d="M48,80 L78,74 M48,84 L78,78" stroke="#5C4026" stroke-width="2"/><rect x="52" y="70" width="20" height="8" rx="1.5" fill="#A67D52" stroke="#3B2916"/>`);
    }
    if (id === 'veh_ox_cart_and_spoked_chariot' || id === 'veh_single_wheelbarrow_porter') {
      return svgWrap(`<rect x="52" y="68" width="18" height="10" fill="#8C5F34" stroke="#2B1C0E"/><circle cx="56" cy="80" r="5" fill="none" stroke="#4A321B" stroke-width="2"/><circle cx="68" cy="78" r="5" fill="none" stroke="#4A321B" stroke-width="2"/><ellipse cx="78" cy="73" rx="5.5" ry="3.5" fill="#9E6234"/>`);
    }
    if (id === 'veh_camel_llama_caravan') {
      return svgWrap(`<ellipse cx="52" cy="76" rx="5" ry="3.5" fill="#C49A64"/><circle cx="56" cy="71" r="2.2" fill="#C49A64"/><ellipse cx="66" cy="78" rx="5" ry="3.5" fill="#B58A52"/><circle cx="70" cy="73" r="2.2" fill="#B58A52"/><ellipse cx="80" cy="80" rx="5" ry="3.5" fill="#C49A64"/>`);
    }
    // Agent sprite: high contrast Tier 3 rim + shadow
    const coat = id.includes('soldier') ? '#B5382B' : id.includes('scholar') ? '#2B4D8C' : '#D98E38';
    return svgWrap(`<ellipse cx="64" cy="82" rx="6" ry="2.6" fill="rgba(26,34,43,0.38)"/><rect x="61" y="70" width="6" height="11" rx="2" fill="${coat}" stroke="#1E1A18" stroke-width="0.9"/><circle cx="64" cy="66" r="3.4" fill="#F0C8A0" stroke="#1E1A18" stroke-width="0.9"/>`);
  }

  // 8. VFX & Crisis Overlays
  const vfxColors = {
    vfx_hearth_campfire_glow: ['#FF9632', '#FFD257'],
    vfx_industrial_smoke_soot_plume: ['#3E4147', '#6A6E75'],
    vfx_sanitation_disease_miasma: ['#8FD14F', '#5E9932'],
    vfx_drought_famine_withered_overlay: ['#C78D44', '#7D5427'],
    vfx_social_unrest_debt_banners: ['#D9383A', '#FF8E3C'],
    vfx_frontier_threat_telegraph_arc: ['#E0463A', '#FFD166'],
    vfx_cultural_exchange_diffusion_sparkle: ['#6C8CFF', '#FFD166'],
    vfx_composite_projectile_spark_knap: ['#FFA938', '#FFF2A6'],
  };
  const [vc1, vc2] = vfxColors[id] || ['#FFD166', '#E0463A'];
  if (id === 'vfx_frontier_threat_telegraph_arc') {
    return svgWrap(`<path d="M24,84 Q64,34 104,76" fill="none" stroke="${vc1}" stroke-width="3" stroke-dasharray="6,4"/><polygon points="104,76 95,70 98,81" fill="${vc2}"/>`);
  }
  return svgWrap(`<circle cx="64" cy="68" r="14" fill="${vc1}" opacity="0.32"/><circle cx="64" cy="66" r="6" fill="${vc2}" opacity="0.72"/><polygon points="64,46 72,56 64,66 56,56" fill="${vc1}" stroke="#1E1A18" stroke-width="0.8"/>`);
}

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const manifest = {
    version: '1.0.0',
    projection: '2:1_dimetric',
    base_width: W,
    base_height: H,
    anchor: { x: CX, y: CY },
    assets: {},
  };

  let fileCount = 0;
  for (const asset of inventory.assets) {
    const catDir = path.join(OUT_DIR, asset.category);
    fs.mkdirSync(catDir, { recursive: true });

    const baseFile = `${asset.asset_id}.svg`;
    const basePath = path.join(catDir, baseFile);
    fs.writeFileSync(basePath, generateSpriteSvg(asset, null), 'utf8');
    fileCount++;

    const relBase = `/assets/sprites/${asset.category}/${baseFile}`;
    const variants = {};

    // Write explicit climate roof/biome variants where specified
    for (const cv of asset.climate_variants || []) {
      if (cv && cv !== 'none') {
        const varFile = `${asset.asset_id}__${cv}.svg`;
        fs.writeFileSync(path.join(catDir, varFile), generateSpriteSvg(asset, cv), 'utf8');
        variants[cv] = `/assets/sprites/${asset.category}/${varFile}`;
        fileCount++;
      }
    }

    // Extra waterway x tech watercraft sizing tiers
    if (asset.asset_id === 'veh_watercraft_era_waterway_scaled') {
      for (const wt of ['stream_era2', 'river_era3', 'coast_era3', 'monsoon_era5']) {
        const varFile = `${asset.asset_id}__${wt}.svg`;
        fs.writeFileSync(
          path.join(catDir, varFile),
          generateSpriteSvg({ ...asset, asset_id: `veh_watercraft__${wt}` }, null),
          'utf8'
        );
        variants[wt] = `/assets/sprites/${asset.category}/${varFile}`;
        fileCount++;
      }
    }

    manifest.assets[asset.asset_id] = {
      name: asset.name,
      category: asset.category,
      era_lods: asset.era_lods,
      linked_nodes: asset.linked_nodes,
      base_url: relBase,
      variants,
    };
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Generated ${fileCount} deterministic 2:1 isometric SVG files for ${inventory.assets.length} inventory assets.`);
}

main();
