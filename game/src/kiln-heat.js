// Signature mechanic: KILN HEAT + GLAZE. Fire cards stoke the Kiln Meter;
// at 6+ the next card is FIRED (bonus, glowing) and spends the meter.
// Past 10 the kiln overheats and singes you. Fire hitting a Glazed foe
// SETS the glaze: bonus damage and Shell for the keeper.
export const KILN_MAX = 10;
export const FIRED_AT = 6;
export const GLAZE_SET_DMG = 8;
// Returns true when the meter blew past the red line; the caller then
// singes the keeper through hurtPlayer so Shell and death are honoured.
export function stokeKiln(combat, amount, events) {
  combat.kiln = Math.max(0, combat.kiln + amount);
  if (combat.kiln > KILN_MAX) {
    combat.kiln = FIRED_AT;
    events.push({ t: 'banner', text: 'OVERHEATED! Singed for 3' });
    return true;
  }
  return false;
}
export function isFired(combat) { return combat.kiln >= FIRED_AT; }
export function spendFired(combat) {
  if (!isFired(combat)) return false;
  combat.kiln -= FIRED_AT;
  return true;
}
