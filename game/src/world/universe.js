import { REALMS, REALM_LINKS, flattenSites } from '../data/realms.js';
import { angleTo, dist, TAU } from '../utils.js';

export function createUniverse() {
  const realms = new Map(REALMS.map((realm) => [realm.id, realm]));
  const sites = flattenSites(REALMS).map((site) => ({
    ...site,
    discovered: false,
    sampled: 0,
    scanProgress: 0,
    orbitDrift: 0.00015 + (1 / Math.max(120, site.orbit)) * 0.035
  }));
  const siteMap = new Map(sites.map((site) => [site.id, site]));
  return { realms, sites, siteMap, links: REALM_LINKS };
}

export function sitePosition(site, day = 0) {
  const angle = site.angle + day * site.orbitDrift * TAU;
  return {
    x: Math.cos(angle) * site.orbit,
    y: Math.sin(angle) * site.orbit * 0.72,
    angle
  };
}

export function sitesInRealm(universe, realmId) {
  return universe.sites.filter((site) => site.realm === realmId);
}

export function nearestSite(universe, realmId, x, y, day, maxDistance = Infinity) {
  let best = null;
  let bestDistance = maxDistance;
  for (const site of sitesInRealm(universe, realmId)) {
    const p = sitePosition(site, day);
    const d = dist(x, y, p.x, p.y) - site.size;
    if (d < bestDistance) {
      bestDistance = d;
      best = { site, position: p, distance: Math.max(0, d) };
    }
  }
  return best;
}

export function linkedRealms(realmId) {
  return REALM_LINKS.flatMap((link) => {
    if (link.from === realmId) return [{ ...link, realm: link.to }];
    if (link.to === realmId) return [{ ...link, realm: link.from }];
    return [];
  });
}

export function routeBetween(from, to) {
  const direct = REALM_LINKS.find((link) => (link.from === from && link.to === to) || (link.to === from && link.from === to));
  return direct || null;
}

export function realmById(universe, realmId) {
  return universe.realms.get(realmId);
}

export function bearingToSite(site, ship, day) {
  const p = sitePosition(site, day);
  return angleTo(ship.x, ship.y, p.x, p.y);
}

export function siteTags(site) {
  return [site.kind, site.body, site.biome, site.id, site.realm, 'any'].filter(Boolean);
}

export function siteMatches(site, tag) {
  if (!tag || tag === 'any') return true;
  const haystack = siteTags(site).join(' ').toLowerCase();
  return haystack.includes(String(tag).toLowerCase());
}
