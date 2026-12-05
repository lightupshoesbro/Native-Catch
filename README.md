# Native Catch

A GPS walking game for the native bugs of the San Fernando Valley. Walk around, find bugs on the map, photograph them or net them, and log the native plants and fungi they were found on.

- **Spawns** depend on where you are (7 Valley areas, each with its own pool from iNaturalist records), live weather (sunny, clear, cloudy, rainy, storming, foggy), time of day, season and nearby survey stops.
- **80 catchable groups** (the most recorded families and genera plus every weather, night and unlock special) covering 415 native arthropod species, shown as original stylized 3D models (three.js). Each catch reveals a real species.
- **Hosts**: every bug is found on a real native plant or fungus it uses. Those go in the Host Log with their own info cards.
- **Unlockable spawns**: some groups only appear after you reach a goal, such as photographing 5 fly species to unlock the Aphideaters.

Play it at the GitHub Pages address for this repository. On iPhone, open it in Safari, tap Share, then Add to Home Screen.

Data: species and host links come from the Field Journal project (iNaturalist records). Weather: Open-Meteo. Map: OpenStreetMap contributors, CARTO tiles, Leaflet. Photos: iNaturalist contributors (loaded live).

`build-tools/build_data.js` rebuilds `data.js` from the Field Journal data and its `hosts.js` rules.
