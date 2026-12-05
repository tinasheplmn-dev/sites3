/* Ververst assets/reviews.json met de actuele score en het actuele
   aantal Google-reviews, via de Google Places API.

   Gebruik:
     GOOGLE_PLACES_API_KEY=... node tools/ververs-reviews.mjs

   Eenmalig nodig: een API-sleutel met "Places API (New)" aan
   (console.cloud.google.com) en het place_id van de zaak hieronder.
   Zonder sleutel doet dit script niets destructiefs: het legt uit
   wat er mist en laat reviews.json ongemoeid.

   De reviewteksten op de site staan bewust in de HTML (curated);
   dit script houdt alleen score, aantal en de Google-link vers. */

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HIER = dirname(fileURLToPath(import.meta.url));
const JSON_PAD = join(HIER, '..', 'assets', 'reviews.json');

// Zoek het place_id eenmalig op via
// https://developers.google.com/maps/documentation/places/web-service/place-id
// (zoek op "Magical Hairdesigner 's-Hertogenbosch") en vul het hier in:
const PLACE_ID = process.env.MAGICAL_PLACE_ID || '';

const sleutel = process.env.GOOGLE_PLACES_API_KEY;
if (!sleutel) {
  console.log('Geen GOOGLE_PLACES_API_KEY gezet; reviews.json blijft ongewijzigd.');
  console.log('Zet de sleutel en (eenmalig) het place_id bovenin dit script, en draai opnieuw.');
  process.exit(0);
}
if (!PLACE_ID) {
  console.log('Geen place_id ingevuld (MAGICAL_PLACE_ID of constante in dit script).');
  process.exit(1);
}

const antwoord = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?fields=rating,userRatingCount`, {
  headers: { 'X-Goog-Api-Key': sleutel }
});
if (!antwoord.ok) {
  console.error('Places API gaf status', antwoord.status, await antwoord.text());
  process.exit(1);
}
const plaats = await antwoord.json();
if (typeof plaats.rating !== 'number' || typeof plaats.userRatingCount !== 'number') {
  console.error('Onverwacht antwoord:', plaats);
  process.exit(1);
}

const data = JSON.parse(await readFile(JSON_PAD, 'utf8'));
const oud = `${data.rating} (${data.count})`;
data.rating = plaats.rating;
data.count = plaats.userRatingCount;
data.bron = `Google Places API, ververst op ${new Date().toISOString().slice(0, 10)}.`;
await writeFile(JSON_PAD, JSON.stringify(data, null, 2) + '\n');
console.log(`reviews.json bijgewerkt: ${oud} -> ${data.rating} (${data.count})`);
