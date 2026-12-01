/**
 * West Texas Mountain Ranges Explorer — Ville UI (`villeuiapp.Application`)
 * Alpha Showcase + Stage 8 Kickoff (Laravel 13 + Inertia.js v3 Kitchen Sink Architecture)
 *
 * Local-first data application backed by:
 *  - IndexedDB (`wtx_mountain_ranges_db` -> `mountain_ranges` object store with all 30 Trans-Pecos ranges)
 *  - `localStorage` (`wtx_visited_ids`, `wtx_hearted_ids`, `wtx_notes`, `wtx_appearance_mode`, `wtx_vendor_theme`, `wtx_user`)
 *  - All 5 Ville UI CSS Themes (`ville`, `fluent`, `mantine`, `obsidian`, `shadcn`)
 *
 * @asset(villeuiapp/images/*)
 * @external(villeuiapp/css/bundle.min.css)
 */
qx.Class.define("villeuiapp.Application", {
  extend: ville.ui.application.Standalone,

  members: {
    /**
     * Application startup entry point called by `ville.core.Init.ready()`.
     */
    main() {
      super.main();

      const appShell = this.getRoot();
      appShell.setAppearance("appshell");

      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      const getActiveVendor = () =>
        metaMgr.getVendorTheme() ||
        ville.core.Environment.get("ville.cssEngine") ||
        "ville";

      /* =====================================================================
       * 1. EMBEDDED v4.0 DATASET & INDEXEDDB + LOCALSTORAGE ENGINE
       * =================================================================== */
      const WTX_DATASET = {
  "dataset_info": {
    "title": "West Texas (Trans-Pecos) Mountain Ranges",
    "version": "4.0",
    "region": "Trans-Pecos, West Texas, USA",
    "total_ranges": 30,
    "units": {
      "elevation": "feet (elevation_ft) and meters (elevation_m)",
      "coordinates": "WGS84 decimal degrees (lat, lon)"
    }
  },
  "mountain_ranges": [
    {
      "id": "guadalupe_mountains",
      "name": "Guadalupe Mountains",
      "counties": [
        "Culberson",
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Guadalupe Peak",
        "elevation_ft": 8751,
        "elevation_m": 2667,
        "lat": 31.8913,
        "lon": -104.8606
      },
      "notable_secondary_peaks": [
        "Bush Mountain",
        "Shumard Peak",
        "Bartlett Peak",
        "El Capitan"
      ],
      "nearest_towns": [
        "Pine Springs, TX",
        "Dell City, TX",
        "Salt Flat, TX",
        "Carlsbad, NM",
        "Whites City, NM"
      ],
      "geology": "Uplifted Permian-age Capitan Reef limestone block faulted along its western escarpment, exposing one of the world's finest fossilized marine reefs.",
      "summary": "Home to the highest natural point in Texas, rising dramatically more than 3,000 feet above the surrounding Chihuahuan Desert salt flats.",
      "ecological_zones": [
        "Chihuahuan Desert scrub (creosote, lechuguilla, agave) at the base",
        "Riparian canyon woodlands (bigtooth maple, Texas madrone, ponderosa pine) in McKittrick Canyon",
        "Montane sky-island conifer forest (Douglas fir, southwestern white pine, quaking aspen) above 7,500 ft"
      ],
      "historical_notes": "Inhabited for millennia by Indigenous peoples including the Mescalero Apache. Site of the 1858 Butterfield Overland Mail route through Guadalupe Pass and the Pinery Station.",
      "notable_wildlife": [
        "Elk",
        "Mule deer",
        "Mountain lion",
        "Black bear",
        "Peregrine falcon",
        "Montezuma quail"
      ],
      "public_access": "Extensive public access via Guadalupe Mountains National Park, featuring over 80 miles of trails including the Guadalupe Peak Trail and McKittrick Canyon.",
      "protected_areas": [
        "Guadalupe Mountains National Park"
      ]
    },
    {
      "id": "davis_mountains",
      "name": "Davis Mountains",
      "counties": [
        "Jeff Davis"
      ],
      "highest_peak": {
        "name": "Mount Livermore",
        "elevation_ft": 8378,
        "elevation_m": 2554,
        "lat": 30.6331,
        "lon": -104.1731
      },
      "notable_secondary_peaks": [
        "Sawtooth Mountain",
        "Blue Mountain",
        "Black Mountain",
        "Timber Mountain"
      ],
      "nearest_towns": [
        "Fort Davis, TX",
        "Alpine, TX",
        "Marfa, TX",
        "Balmorhea, TX",
        "Valentine, TX"
      ],
      "geology": "Eroded Tertiary volcanic field composed of rhyolite, trachyte, tuff, and basalt flows extruded roughly 35 to 39 million years ago.",
      "summary": "The most extensive mountain range wholly within Texas, characterized by rugged volcanic peaks, high grassy basins, and pine-oak woodlands.",
      "ecological_zones": [
        "High desert grasslands (blue grama, sideoats grama, Emory oak)",
        "Pinyon-juniper-oak woodlands on mid-elevation slopes",
        "Mesic montane forest (ponderosa pine, southwestern white pine, quaking aspen) in upper canyons of Mount Livermore"
      ],
      "historical_notes": "Named for Fort Davis, established in 1854 to protect travelers along the San Antonio-El Paso Road from Comanche and Apache raids; later garrisoned by Buffalo Soldiers.",
      "notable_wildlife": [
        "Montezuma quail",
        "Black bear",
        "Desert mule deer",
        "Golden eagle",
        "Acorn woodpecker",
        "Gray fox"
      ],
      "public_access": "Public hiking and camping at Davis Mountains State Park and Madera Canyon Trail; limited seasonal open days at The Nature Conservancy's Davis Mountains Preserve; most interior peaks are private ranchland.",
      "protected_areas": [
        "Davis Mountains State Park",
        "Davis Mountains Preserve (The Nature Conservancy)",
        "Fort Davis National Historic Site"
      ]
    },
    {
      "id": "chisos_mountains",
      "name": "Chisos Mountains",
      "counties": [
        "Brewster"
      ],
      "highest_peak": {
        "name": "Emory Peak",
        "elevation_ft": 7825,
        "elevation_m": 2385,
        "lat": 29.2461,
        "lon": -103.3053
      },
      "notable_secondary_peaks": [
        "Lost Mine Peak",
        "Casa Grande",
        "Toll Mountain",
        "South Rim"
      ],
      "nearest_towns": [
        "Study Butte, TX",
        "Terlingua, TX",
        "Lajitas, TX",
        "Marathon, TX"
      ],
      "geology": "Oligocene igneous intrusions, lava flows, and ash-flow tuffs sculpted by erosion into dramatic spires, cliffs, and a central high basin.",
      "summary": "The only mountain range in the United States entirely contained within a single national park, rising like a forested oasis above the Big Bend desert.",
      "ecological_zones": [
        "Lower Chihuahuan Desert scrub (ocotillo, sotol, prickly pear)",
        "Chisos oak-pinyon-juniper woodland in The Basin",
        "Relict sky-island canyon forest (Arizona cypress, Douglas fir, bigtooth maple) in Boot Canyon"
      ],
      "historical_notes": "Stronghold of the Chisos and Mescalero Apache peoples; site of a Civilian Conservation Corps camp in the 1930s that built the Chisos Basin road and Lost Mine Trail.",
      "notable_wildlife": [
        "Colima warbler",
        "Mexican black bear",
        "Carmen Mountains white-tailed deer",
        "Mountain lion",
        "Peregrine falcon",
        "Lucifer hummingbird"
      ],
      "public_access": "Fully accessible within Big Bend National Park with paved road access to Chisos Basin and extensive trails including South Rim, Emory Peak, and Lost Mine.",
      "protected_areas": [
        "Big Bend National Park"
      ]
    },
    {
      "id": "chinati_mountains",
      "name": "Chinati Mountains",
      "counties": [
        "Presidio"
      ],
      "highest_peak": {
        "name": "Chinati Peak",
        "elevation_ft": 7728,
        "elevation_m": 2355,
        "lat": 29.9517,
        "lon": -104.4803
      },
      "notable_secondary_peaks": [
        "Aguja Peak",
        "South Chinati Peak",
        "West Chinati Peak"
      ],
      "nearest_towns": [
        "Presidio, TX",
        "Marfa, TX",
        "Ruidosa, TX",
        "Candelaria, TX"
      ],
      "geology": "Collapsed Oligocene volcanic caldera complex featuring thick rhyolitic ash-flow tuffs, lava domes, and deeply incised canyons.",
      "summary": "A remote, rugged volcanic range overlooking the Rio Grande valley in southwestern Presidio County with dramatic escarpments and natural springs.",
      "ecological_zones": [
        "Rio Grande desert scrub (creosote, mesquite, candelilla)",
        "Desert grassland and sotol-lechuguilla slopes",
        "Oak-pinyon woodland and spring-fed cottonwood-willow riparian canyons"
      ],
      "historical_notes": "Site of late 19th- and early 20th-century silver and lead mining camps such as Shafter on the southeastern flank; later inspired artist Donald Judd's Chinati Foundation in nearby Marfa.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mountain lion",
        "Golden eagle",
        "Javelina",
        "Zone-tailed hawk",
        "Trans-Pecos rat snake"
      ],
      "public_access": "Limited public access via Chinati Mountains State Natural Area (currently restricted/guided access due to lack of public road infrastructure); surrounding peaks are private.",
      "protected_areas": [
        "Chinati Mountains State Natural Area"
      ]
    },
    {
      "id": "franklin_mountains",
      "name": "Franklin Mountains",
      "counties": [
        "El Paso"
      ],
      "highest_peak": {
        "name": "North Franklin Peak",
        "elevation_ft": 7192,
        "elevation_m": 2192,
        "lat": 31.9028,
        "lon": -106.4936
      },
      "notable_secondary_peaks": [
        "South Franklin Peak",
        "Mount Franklin",
        "Anthony's Nose",
        "Ranger Peak"
      ],
      "nearest_towns": [
        "El Paso, TX",
        "Anthony, TX",
        "Canutillo, TX",
        "Sunland Park, NM"
      ],
      "geology": "West-tilted fault-block mountain range exposing Precambrian granites, rhyolites, and Red Bluff granite overlain by Paleozoic sedimentary strata.",
      "summary": "Bisecting the city of El Paso, this steep desert range forms the largest urban wilderness park in the continental United States.",
      "ecological_zones": [
        "Alluvial fan Chihuahuan Desert scrub (creosote, tarbush, honey mesquite)",
        "Rocky limestone and granite slope succulent communities (agave, ocotillo, barrel cactus)",
        "High-elevation desert grassland and sparse one-seed juniper stands"
      ],
      "historical_notes": "Contains thousands of years of Indigenous pictographs at Hueco and Franklin sites, historic tin mining ruins from the early 1900s, and the Wyler Aerial Tramway.",
      "notable_wildlife": [
        "Mule deer",
        "Golden eagle",
        "Rock squirrel",
        "Greater roadrunner",
        "Western diamondback rattlesnake",
        "Banded rock rattlesnake"
      ],
      "public_access": "Extensive public trail system (over 100 miles) within Franklin Mountains State Park, including trails to North Franklin Peak, Aztec Caves, and Ron Coleman Trail.",
      "protected_areas": [
        "Franklin Mountains State Park"
      ]
    },
    {
      "id": "eagle_mountains",
      "name": "Eagle Mountains",
      "counties": [
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Eagle Peak",
        "elevation_ft": 7484,
        "elevation_m": 2281,
        "lat": 30.9206,
        "lon": -105.0853
      },
      "notable_secondary_peaks": [
        "Wind Mountain",
        "Red Hill",
        "Panther Peak"
      ],
      "nearest_towns": [
        "Sierra Blanca, TX",
        "Van Horn, TX",
        "Indian Hot Springs, TX"
      ],
      "geology": "Tertiary volcanic caldera structure composed of rhyolite, trachyte, and intrusive syenite stocks surrounded by Cretaceous limestone.",
      "summary": "An isolated, towering volcanic massif rising sharply above the Rio Grande floodplain and Devil Ridge in southern Hudspeth County.",
      "ecological_zones": [
        "Lower Chihuahuan Desert scrub (creosote, mariola, lechuguilla)",
        "Tobosa and grama desert grassland on foothills",
        "Pinyon-juniper-gray oak woodland near the summit of Eagle Peak"
      ],
      "historical_notes": "Site of the 1880 Battle of Rattlesnake Springs involving Victorio's Apache band and U.S. Buffalo Soldiers; later mined for fluorspar in the 1940s.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mule deer",
        "Mountain lion",
        "Golden eagle",
        "Aoudad (introduced)"
      ],
      "public_access": "Entirely private ranchland; no general public trail access without landowner permission.",
      "protected_areas": []
    },
    {
      "id": "sierra_diablo",
      "name": "Sierra Diablo",
      "counties": [
        "Hudspeth",
        "Culberson"
      ],
      "highest_peak": {
        "name": "unnamed high point (Sierra Diablo plateau)",
        "elevation_ft": 6740,
        "elevation_m": 2054,
        "lat": 31.3264,
        "lon": -104.9228
      },
      "notable_secondary_peaks": [
        "Victor Peak",
        "Apache Peak",
        "North Diablo"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Sierra Blanca, TX",
        "Salt Flat, TX"
      ],
      "geology": "Uplifted fault-block plateau of Permian limestone and sandstone bounded on the east by steep, dramatic escarpments.",
      "summary": "A rugged mesa-like range north of Van Horn famed for sheer limestone cliffs, deep canyons, and historic Apache strongholds.",
      "ecological_zones": [
        "Chihuahuan Desert scrub along eastern escarpment talus",
        "Sotol-lechuguilla-agave rimrock communities",
        "Pinyon-juniper-oak plateau woodlands"
      ],
      "historical_notes": "Named 'Devil Mountains' by Spanish explorers; site of Victorio's 1880 skirmishes and Victorio Canyon, plus early silver and copper prospecting.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mule deer",
        "Mountain lion",
        "Peregrine falcon",
        "Montezuma quail"
      ],
      "public_access": "Mostly private ranchland; Texas Parks and Wildlife manages Sierra Diablo Wildlife Management Area, open only for drawn public hunts and scheduled conservation events.",
      "protected_areas": [
        "Sierra Diablo Wildlife Management Area"
      ]
    },
    {
      "id": "sierra_vieja",
      "name": "Sierra Vieja",
      "counties": [
        "Presidio",
        "Jeff Davis"
      ],
      "highest_peak": {
        "name": "Capote Peak",
        "elevation_ft": 6235,
        "elevation_m": 1900,
        "lat": 30.2889,
        "lon": -104.6486
      },
      "notable_secondary_peaks": [
        "Vieja Peak",
        "Gettysburg Peak",
        "Cuesta del Burro"
      ],
      "nearest_towns": [
        "Valentine, TX",
        "Marfa, TX",
        "Candelaria, TX",
        "Van Horn, TX"
      ],
      "geology": "Faulted volcanic rimrock of Tertiary ignimbrites, tuffs, and basalts forming a steep western escarpment above the Rio Grande trench.",
      "summary": "A dramatic rimrock range along the western edge of the Marfa Plateau, famous for Capote Falls\u2014the highest waterfall in Texas.",
      "ecological_zones": [
        "Chihuahuan Desert scrub on lower river benches",
        "Desert grassland and yucca-sotol rimrock",
        "Spring-fed canyon microhabitats with maidenhair fern, cottonwood, and velvet ash"
      ],
      "historical_notes": "Traversed by historic smugglers' and ranchers' trails descending from the Marfa Plateau to Candelaria along the Rio Grande.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mule deer",
        "Golden eagle",
        "Gray hawk",
        "Javelina"
      ],
      "public_access": "Entirely private ranchland; no public roads or trails reach the rim or Capote Falls.",
      "protected_areas": []
    },
    {
      "id": "hueco_mountains",
      "name": "Hueco Mountains",
      "counties": [
        "El Paso",
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Cerro Alto",
        "elevation_ft": 6703,
        "elevation_m": 2043,
        "lat": 31.9461,
        "lon": -105.9739
      },
      "notable_secondary_peaks": [
        "Hueco Tanks",
        "Navajo Hill"
      ],
      "nearest_towns": [
        "El Paso, TX",
        "Horizon City, TX",
        "Dell City, TX"
      ],
      "geology": "West-facing faulted limestone escarpment punctuated by Tertiary syenite porphyry intrusions that weather into natural rock basins (huecos).",
      "summary": "An arid limestone and igneous range east of El Paso renowned for natural rainwater cisterns and world-class rock art.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-tarbush flats",
        "Desert grassland and yucca-agave slopes",
        "Ephemeral rock-pool wetlands (huecos) supporting rare aquatic invertebrates and fairy shrimp"
      ],
      "historical_notes": "Over 10,000 years of human visitation recorded in thousands of Jornada Mogollon and Mescalero Apache pictographs; a vital watering stop on the Butterfield Overland Mail route.",
      "notable_wildlife": [
        "Mule deer",
        "Kit fox",
        "Burrowing owl",
        "Swainson's hawk",
        "Tiger salamander"
      ],
      "public_access": "Public access at Hueco Tanks State Park & Historic Site (advance reservations required due to daily visitor caps); northern and eastern peaks are largely private or state trust land.",
      "protected_areas": [
        "Hueco Tanks State Park & Historic Site"
      ]
    },
    {
      "id": "delaware_mountains",
      "name": "Delaware Mountains",
      "counties": [
        "Culberson"
      ],
      "highest_peak": {
        "name": "Delaware Mountain (unnamed high point)",
        "elevation_ft": 5890,
        "elevation_m": 1795,
        "lat": 31.5942,
        "lon": -104.5819
      },
      "notable_secondary_peaks": [
        "Seven Heart Gap",
        "Cone Peak"
      ],
      "nearest_towns": [
        "Pine Springs, TX",
        "Orla, TX",
        "Van Horn, TX",
        "Dell City, TX"
      ],
      "geology": "Permian Delaware Mountain Group sandstones, siltstones, and limestones forming a southward continuation of the Guadalupe uplift.",
      "summary": "A long, arid cuesta range extending south from Guadalupe Pass, characterized by west-facing cliffs and broad gypsum plains to the east.",
      "ecological_zones": [
        "Gypsophilous desert scrub on eastern plains",
        "Sotol-lechuguilla-ocotillo escarpment communities",
        "Sparse one-seed juniper and desert grassland on upper benches"
      ],
      "historical_notes": "Crossed by the 1849 Marcy Trail and the 1858 Butterfield Overland Mail stagecoach line through Delaware Springs and Guadalupe Pass.",
      "notable_wildlife": [
        "Pronghorn",
        "Mule deer",
        "Scaled quail",
        "Golden eagle",
        "Coyote"
      ],
      "public_access": "Private ranchland; scenic views from US Highway 62/180 and Texas Ranch Road 652.",
      "protected_areas": []
    },
    {
      "id": "beach_mountains",
      "name": "Beach Mountains",
      "counties": [
        "Culberson"
      ],
      "highest_peak": {
        "name": "Beach Mountain",
        "elevation_ft": 5935,
        "elevation_m": 1809,
        "lat": 31.1197,
        "lon": -104.8617
      },
      "notable_secondary_peaks": [
        "Bean Hills"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Sierra Blanca, TX"
      ],
      "geology": "Fault-bounded block of Ordovician El Paso Group limestone and Cambrian Van Horn Sandstone resting unconformably on Precambrian basement.",
      "summary": "A compact, flat-topped desert mountain block just north of Van Horn separating the Baylor and Sierra Diablo ranges.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-mariola scrub",
        "Limestone slope agave-lechuguilla-sotol community",
        "Arid summit grassland with sparse redberry juniper"
      ],
      "historical_notes": "Geologically studied since the late 19th century for its clear exposure of the Great Unconformity between Precambrian and Paleozoic rocks.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mule deer",
        "Javelina",
        "Rock squirrel",
        "Greater roadrunner"
      ],
      "public_access": "Private ranchland; visible directly north of Van Horn along Texas State Highway 54.",
      "protected_areas": []
    },
    {
      "id": "glass_mountains",
      "name": "Glass Mountains",
      "counties": [
        "Brewster",
        "Pecos"
      ],
      "highest_peak": {
        "name": "Old Blue Mountain",
        "elevation_ft": 6525,
        "elevation_m": 1989,
        "lat": 30.4094,
        "lon": -103.3075
      },
      "notable_secondary_peaks": [
        " Cathedral Mountain",
        "Leonard Mountain",
        "Iron Mountain"
      ],
      "nearest_towns": [
        "Marathon, TX",
        "Alpine, TX",
        "Fort Stockton, TX"
      ],
      "geology": "Northwest-tilted Permian marine limestones, dolomites, and shales rich in silicified fossils that glisten in sunlight, inspiring the range's name.",
      "summary": "A crescent-shaped limestone range north of Marathon world-famous among geologists as a global reference section for Permian stratigraphy.",
      "ecological_zones": [
        "Marathon Basin tobosa-grama desert grassland at the base",
        "Sotol-lechuguilla-yucca limestone slopes",
        "Pinyon-juniper-oak woodland on higher northern dip slopes"
      ],
      "historical_notes": "Named Sierra del Vidrio ('Glass Mountains') by Spanish travelers due to glistening glassy limestone; traversed by the historic Comanche War Trail.",
      "notable_wildlife": [
        "Pronghorn",
        "Mule deer",
        "Golden eagle",
        "Montezuma quail",
        "Black-tailed jackrabbit"
      ],
      "public_access": "Private ranchland; prominent views from US Highway 385 north of Marathon and US Highway 90.",
      "protected_areas": []
    },
    {
      "id": "christmas_mountains",
      "name": "Christmas Mountains",
      "counties": [
        "Brewster"
      ],
      "highest_peak": {
        "name": "Christmas Mountain",
        "elevation_ft": 5728,
        "elevation_m": 1746,
        "lat": 29.4358,
        "lon": -103.4389
      },
      "notable_secondary_peaks": [
        "Paisano Peak",
        "Little Christmas Mountain"
      ],
      "nearest_towns": [
        "Study Butte, TX",
        "Terlingua, TX",
        "Lajitas, TX"
      ],
      "geology": "Domed Tertiary quartz-syenite and rhyolite laccolithic intrusions uplifting surrounding Cretaceous limestones and shales.",
      "summary": "A stark, rugged volcanic range immediately northwest of Big Bend National Park framing the Terlingua Badlands.",
      "ecological_zones": [
        "Hyper-arid Chihuahuan Desert badlands scrub (creosote, candelilla, blind prickly pear)",
        "Sotol-lechuguilla-agave igneous talus slopes",
        "Sparse summit pinyon and scrub oak pockets"
      ],
      "historical_notes": "Site of early 20th-century cinnabar (mercury) prospecting connected to the Terlingua quicksilver mining district.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mountain lion",
        "Mule deer",
        "Peregrine falcon",
        "Cactus wren"
      ],
      "public_access": "Owned by the Texas General Land Office and managed as a restricted conservation easement with no public road or open trail access.",
      "protected_areas": [
        "Christmas Mountains Conservation Area"
      ]
    },
    {
      "id": "sierra_del_carmen",
      "name": "Sierra del Carmen (Texas section)",
      "counties": [
        "Brewster"
      ],
      "highest_peak": {
        "name": "Sue Peaks",
        "elevation_ft": 5857,
        "elevation_m": 1785,
        "lat": 29.3833,
        "lon": -102.9833
      },
      "notable_secondary_peaks": [
        "Sierra del Caballo Muerto",
        "McKinney Peak"
      ],
      "nearest_towns": [
        "Marathon, TX",
        "Study Butte, TX",
        "Terlingua, TX",
        "Boquillas del Carmen, Coahuila"
      ],
      "geology": "Faulted Cretaceous limestone blocks forming the northern tip of Mexico's massive Sierra del Carmen uplift, sliced by the Rio Grande at Boquillas Canyon.",
      "summary": "Sheer limestone cliffs and rugged desert canyons along the eastern boundary of Big Bend National Park.",
      "ecological_zones": [
        "Rio Grande riparian corridor (giant reed, tamarisk, cottonwood, willow)",
        "Chihuahuan Desert limestone scrub (candelilla, resurrection plant, living rock cactus)",
        "Upper canyon oak-juniper-sotol shrubland"
      ],
      "historical_notes": "Crossed for centuries via historic river fords near Boquillas; home to early 20th-century fluorspar and silver ore tramways across the Rio Grande.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Carmen Mountains white-tailed deer",
        "Peregrine falcon",
        "Beaver",
        "Vermilion flycatcher"
      ],
      "public_access": "Accessible via Big Bend National Park trails (Boquillas Canyon, Ernst Tinaja) and Black Gap Wildlife Management Area (permit required).",
      "protected_areas": [
        "Big Bend National Park",
        "Black Gap Wildlife Management Area"
      ]
    },
    {
      "id": "quitman_mountains",
      "name": "Quitman Mountains",
      "counties": [
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Quitman Peak",
        "elevation_ft": 6560,
        "elevation_m": 2000,
        "lat": 31.1114,
        "lon": -105.4756
      },
      "notable_secondary_peaks": [
        "Etholen Knobs",
        "Bug Hill"
      ],
      "nearest_towns": [
        "Sierra Blanca, TX",
        "Fort Hancock, TX",
        "Tornillo, TX"
      ],
      "geology": "Elongated Tertiary granite and quartz-monzonite ring-dike pluton intruding folded Cretaceous limestones along the eastern margin of the Hueco Bolson.",
      "summary": "A sharp, narrow north-south ridge west of Sierra Blanca bisected by Quitman Canyon, forming a dramatic wall above the Rio Grande valley.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-mesquite alluvial fans",
        "Granite boulder slope succulent communities (agave, ocotillo, claret cup cactus)",
        "Sparse high-ridge one-seed juniper and scrub oak"
      ],
      "historical_notes": "Named for Fort Quitman, established in 1858 at the southern end of the range to guard the San Antonio-El Paso Road and Rio Grande crossings.",
      "notable_wildlife": [
        "Mule deer",
        "Golden eagle",
        "Kit fox",
        "Javelina",
        "Western diamondback rattlesnake"
      ],
      "public_access": "Private ranchland and state trust parcels; visible from Interstate 10 at Quitman Canyon and Texas Ranch Road 192.",
      "protected_areas": []
    },
    {
      "id": "van_horn_mountains",
      "name": "Van Horn Mountains",
      "counties": [
        "Culberson",
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "High Lonesome Peak",
        "elevation_ft": 5650,
        "elevation_m": 1722,
        "lat": 30.7667,
        "lon": -104.8833
      },
      "notable_secondary_peaks": [
        "Mica Mine Peak",
        "Chispa Mountain"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Valentine, TX",
        "Sierra Blanca, TX"
      ],
      "geology": "Complex fault-block uplift exposing Precambrian metamorphic mica schists and pegmatites overlain by Cretaceous sandstones and Tertiary volcanics.",
      "summary": "A rugged, mineral-rich desert range south of Van Horn separating Lobo Valley from the Rio Grande bolson.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-tarbush basin flats",
        "Sotol-lechuguilla-ocotillo rocky ridges",
        "Desert grassland and sparse juniper draws"
      ],
      "historical_notes": "Site of historic mica and feldspar mining operations in the early-to-mid 20th century, as well as stagecoach stops along the Viejo Pass route.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Pronghorn",
        "Mule deer",
        "Coyote",
        "Scaled quail"
      ],
      "public_access": "Private ranchland; viewable from US Highway 90 between Van Horn and Valentine.",
      "protected_areas": []
    },
    {
      "id": "apache_mountains",
      "name": "Apache Mountains",
      "counties": [
        "Culberson"
      ],
      "highest_peak": {
        "name": "Apache Peak",
        "elevation_ft": 5696,
        "elevation_m": 1736,
        "lat": 31.2014,
        "lon": -104.4167
      },
      "notable_secondary_peaks": [
        "Seven Heart Peak"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Kent, TX",
        "Balmorhea, TX"
      ],
      "geology": "Permian Capitan Reef limestone uplift forming the southern rim of the Delaware Basin, structurally analogous to the Guadalupe Mountains.",
      "summary": "A prominent, pale limestone reef range northeast of Van Horn overlooking Interstate 10 and the Salt Basin.",
      "ecological_zones": [
        "Salt-tolerant desert scrub along western Salt Basin margins",
        "Limestone reef sotol-lechuguilla-agave communities",
        "Upper bench desert grassland with redberry juniper"
      ],
      "historical_notes": "Named for Mescalero Apache bands who used its canyons and springs as seasonal camps along travel corridors between the Davis and Guadalupe mountains.",
      "notable_wildlife": [
        "Mule deer",
        "Pronghorn",
        "Golden eagle",
        "Aoudad (introduced)",
        "Badger"
      ],
      "public_access": "Private ranchland; prominent views along Interstate 10 between Van Horn and Kent.",
      "protected_areas": []
    },
    {
      "id": "wylie_mountains",
      "name": "Wylie Mountains",
      "counties": [
        "Culberson"
      ],
      "highest_peak": {
        "name": "Wylie Peak",
        "elevation_ft": 5300,
        "elevation_m": 1615,
        "lat": 30.925,
        "lon": -104.7333
      },
      "notable_secondary_peaks": [
        "Cone Hill"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Valentine, TX",
        "Kent, TX"
      ],
      "geology": "Fault-bounded Permian limestone block flanked by alluvial fans separating Lobo Valley from Michigan Flat.",
      "summary": "A compact, flat-topped limestone uplift immediately southeast of Van Horn framing the eastern edge of Lobo Valley.",
      "ecological_zones": [
        "Alluvial fan creosote-mesquite desert scrub",
        "Tobosa and grama grassland flats",
        "Limestone slope lechuguilla-sotol-yucca communities"
      ],
      "historical_notes": "Ranched since the late 19th century following the arrival of the Texas and Pacific Railway through nearby Van Horn in 1881.",
      "notable_wildlife": [
        "Pronghorn",
        "Mule deer",
        "Scaled quail",
        "Kit fox",
        "Swainson's hawk"
      ],
      "public_access": "Private ranchland; visible from US Highway 90 and Interstate 10 near Van Horn.",
      "protected_areas": []
    },
    {
      "id": "baylor_mountains",
      "name": "Baylor Mountains",
      "counties": [
        "Culberson"
      ],
      "highest_peak": {
        "name": "Baylor Peak",
        "elevation_ft": 5560,
        "elevation_m": 1695,
        "lat": 31.225,
        "lon": -104.75
      },
      "notable_secondary_peaks": [
        "Red Hills"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Salt Flat, TX"
      ],
      "geology": "Faulted Paleozoic dolomites and limestones separated from the Sierra Diablo to the west by a narrow structural graben.",
      "summary": "A rugged limestone range north of Van Horn that forms an important wildlife corridor for desert bighorn sheep.",
      "ecological_zones": [
        "Chihuahuan Desert scrub at lower elevations",
        "Sotol-lechuguilla-agave limestone escarpments",
        "Upper plateau redberry juniper and desert grassland"
      ],
      "historical_notes": "Named for John R. Baylor, 19th-century Texas frontier figure; site of early copper and silver prospecting.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mule deer",
        "Mountain lion",
        "Golden eagle"
      ],
      "public_access": "Private ranchland; visible east of Texas State Highway 54 north of Van Horn.",
      "protected_areas": []
    },
    {
      "id": "del_norte_mountains",
      "name": "Del Norte Mountains",
      "counties": [
        "Brewster"
      ],
      "highest_peak": {
        "name": "Mount Ord",
        "elevation_ft": 6807,
        "elevation_m": 2075,
        "lat": 30.2408,
        "lon": -103.5169
      },
      "notable_secondary_peaks": [
        "Haley Peak",
        "Bird Mountain",
        "Altuda Mountain"
      ],
      "nearest_towns": [
        "Alpine, TX",
        "Marathon, TX",
        "Fort Davis, TX"
      ],
      "geology": "Folded and thrust-faulted Cretaceous limestones capped in the north by Tertiary volcanic flows contiguous with the Davis Mountains.",
      "summary": "A north-south range separating the Alpine and Marathon basins, forming the western rim of the Marathon Uplift.",
      "ecological_zones": [
        "High desert grasslands (grama, bluestem, yucca)",
        "Sotol-lechuguilla limestone slopes",
        "Pinyon-juniper-Emory oak woodlands on Mount Ord and northern ridges"
      ],
      "historical_notes": "Crossed by Del Norte Gap, a major historic pass for Indigenous travelers, Spanish expeditions, and the Chihuahua Trail.",
      "notable_wildlife": [
        "Pronghorn",
        "Mule deer",
        "Montezuma quail",
        "Golden eagle",
        "Gray fox"
      ],
      "public_access": "Mostly private ranchland; scenic views from US Highway 90 between Alpine and Marathon and US Highway 385.",
      "protected_areas": []
    },
    {
      "id": "santiago_mountains",
      "name": "Santiago Mountains",
      "counties": [
        "Brewster"
      ],
      "highest_peak": {
        "name": "Santiago Peak",
        "elevation_ft": 6521,
        "elevation_m": 1988,
        "lat": 29.8322,
        "lon": -103.4183
      },
      "notable_secondary_peaks": [
        "Black Peak",
        "Persimmon Gap"
      ],
      "nearest_towns": [
        "Marathon, TX",
        "Study Butte, TX",
        "Terlingua, TX"
      ],
      "geology": "Narrow, steeply folded anticline of Cretaceous limestone pierced by a prominent Tertiary syenite intrusion at Santiago Peak.",
      "summary": "A razor-backed limestone ridge extending southeast from the Del Norte Mountains toward Big Bend National Park, anchored by flat-topped Santiago Peak.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-tarbush flats",
        "Steep limestone sotol-lechuguilla-candelilla slopes",
        "High-elevation scrub oak and pinyon pockets around Santiago Peak"
      ],
      "historical_notes": "Traversed by the Comanche War Trail through Persimmon Gap at the range's southern tip, which now serves as the northern entrance to Big Bend National Park.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mule deer",
        "Mountain lion",
        "Peregrine falcon",
        "Javelina"
      ],
      "public_access": "Southern tip (Persimmon Gap) is inside Big Bend National Park; the main ridge and Santiago Peak are private ranchland.",
      "protected_areas": [
        "Big Bend National Park (southern tip)"
      ]
    },
    {
      "id": "the_solitario",
      "name": "The Solitario",
      "counties": [
        "Presidio",
        "Brewster"
      ],
      "highest_peak": {
        "name": "Solitario Peak",
        "elevation_ft": 4849,
        "elevation_m": 1478,
        "lat": 29.4508,
        "lon": -103.7889
      },
      "notable_secondary_peaks": [
        "Fresno Peak",
        " Tres Cuevas Mountain"
      ],
      "nearest_towns": [
        "Lajitas, TX",
        "Terlingua, TX",
        "Study Butte, TX",
        "Presidio, TX"
      ],
      "geology": "Classic laccolithic dome and collapsed volcanic caldera roughly 9 miles wide, exposing steeply upturned Paleozoic and Cretaceous strata encircled by a jagged rim.",
      "summary": "A circular geological amphitheater in Big Bend Ranch State Park prized by geologists for its textbook structural symmetry and dramatic isolation.",
      "ecological_zones": [
        "Chihuahuan Desert scrub on the interior basin floor",
        "Upturned limestone and novaculite hogback succulent communities",
        "Tinaja and spring-fed desert riparian pockets (cottonwood, seepwillow)"
      ],
      "historical_notes": "Site of early 20th-century mercury prospecting, historic ranching, and Cold War-era seismic monitoring experiments.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mountain lion",
        "Mule deer",
        "Golden eagle",
        "Greater roadrunner",
        "Red-spotted toad"
      ],
      "public_access": "Public access via Big Bend Ranch State Park, accessible by high-clearance 4WD roads, mountain biking, and backcountry hiking trails.",
      "protected_areas": [
        "Big Bend Ranch State Park"
      ]
    },
    {
      "id": "bofecillos_mountains",
      "name": "Bofecillos Mountains",
      "counties": [
        "Presidio"
      ],
      "highest_peak": {
        "name": "Oso Mountain",
        "elevation_ft": 5135,
        "elevation_m": 1565,
        "lat": 29.5167,
        "lon": -103.9833
      },
      "notable_secondary_peaks": [
        "Cienega Mountain",
        "Panther Mountain",
        "sauceda Peak"
      ],
      "nearest_towns": [
        "Presidio, TX",
        "Lajitas, TX",
        "Redford, TX",
        "Terlingua, TX"
      ],
      "geology": "Broad volcanic plateau of Oligocene lavas, tuffs, and volcanic conglomerates deeply carved by canyons draining into the Rio Grande.",
      "summary": "The rugged volcanic heart of Big Bend Ranch State Park, featuring mesas, volcanic necks, natural springs, and spring-fed waterfalls like Madrid Falls.",
      "ecological_zones": [
        "Chihuahuan Desert scrub on southern canyon benches",
        "Desert grassland and sotol-yucca mesas at Sauceda",
        "Lush spring-fed canyon riparian corridors (cottonwood, willow, maidenhair fern)"
      ],
      "historical_notes": "Inhabited by Chisos and Jumano peoples; later home to historic Mexican-American goat and cattle ranches such as Sauceda and Las Cuevas.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mountain lion",
        "Aoudad (introduced)",
        "Zone-tailed hawk",
        "Javelina",
        "Rio Grande cooter"
      ],
      "public_access": "Extensive public access within Big Bend Ranch State Park via Sauceda Ranger Station, backcountry dirt roads, and multi-use trails.",
      "protected_areas": [
        "Big Bend Ranch State Park"
      ]
    },
    {
      "id": "finlay_mountains",
      "name": "Finlay Mountains",
      "counties": [
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Finlay Peak (unnamed high point)",
        "elevation_ft": 5700,
        "elevation_m": 1737,
        "lat": 31.3667,
        "lon": -105.6167
      },
      "notable_secondary_peaks": [
        "Triple Hill"
      ],
      "nearest_towns": [
        "Sierra Blanca, TX",
        "Fort Hancock, TX",
        "Tornillo, TX"
      ],
      "geology": "Domed uplift of Permian and Cretaceous sedimentary strata intruded by Tertiary igneous sills and dikes.",
      "summary": "A low, arid desert range northwest of Sierra Blanca rising above the Hueco Bolson and Diablo Plateau transition.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-tarbush flats",
        "Limestone slope lechuguilla-agave-ocotillo scrub",
        "Sparse grama desert grassland on upper slopes"
      ],
      "historical_notes": "Named for Finlay, a historic Southern Pacific Railroad section station located just south of the range.",
      "notable_wildlife": [
        "Mule deer",
        "Pronghorn",
        "Coyote",
        "Scaled quail",
        "Burrowing owl"
      ],
      "public_access": "Private ranchland and state trust land; visible north of Interstate 10 near Finlay and Fort Hancock.",
      "protected_areas": []
    },
    {
      "id": "malone_mountains",
      "name": "Malone Mountains",
      "counties": [
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Malone Peak (unnamed high point)",
        "elevation_ft": 5050,
        "elevation_m": 1539,
        "lat": 31.2333,
        "lon": -105.5833
      },
      "notable_secondary_peaks": [
        "Gypsum Hills"
      ],
      "nearest_towns": [
        "Sierra Blanca, TX",
        "Fort Hancock, TX"
      ],
      "geology": "Tightly folded and thrust-faulted Jurassic and Cretaceous marine limestones, shales, and thick gypsum beds\u2014rare Jurassic outcrops in Texas.",
      "summary": "A compact, heavily folded ridge between Finlay and Sierra Blanca notable for exposing some of the few Jurassic-age rocks in Texas.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-mesquite scrub",
        "Gypsophilous plant communities on gypsum outcrops",
        "Arid limestone ridge agave-sotol scrub"
      ],
      "historical_notes": "Studied since the 1890s for unique Jurassic marine fossils; gypsum deposits along the range have been quarried for commercial use.",
      "notable_wildlife": [
        "Mule deer",
        "Kit fox",
        "Black-tailed jackrabbit",
        "Greater roadrunner",
        "Western diamondback rattlesnake"
      ],
      "public_access": "Private ranchland and active quarry areas; visible directly south of Interstate 10 west of Sierra Blanca.",
      "protected_areas": []
    },
    {
      "id": "rosillos_mountains",
      "name": "Rosillos Mountains",
      "counties": [
        "Brewster"
      ],
      "highest_peak": {
        "name": "Rosillo Peak",
        "elevation_ft": 5420,
        "elevation_m": 1652,
        "lat": 29.5358,
        "lon": -103.2422
      },
      "notable_secondary_peaks": [
        "Chalk Draw"
      ],
      "nearest_towns": [
        "Marathon, TX",
        "Study Butte, TX",
        "Terlingua, TX"
      ],
      "geology": "Large Tertiary basaltic-syenite laccolithic intrusion weathered into reddish-gray boulder slopes and rounded peaks.",
      "summary": "A striking, isolated volcanic range immediately north of Big Bend National Park whose name means 'roan-colored' in Spanish for its reddish rock hues.",
      "ecological_zones": [
        "Chihuahuan Desert creosote-lechuguilla flats",
        "Igneous boulder slope sotol-ocotillo-agave scrub",
        "High-elevation desert grassland and scrub oak pockets"
      ],
      "historical_notes": "Acquired through conservation partnerships in the 1990s (Harte Ranch addition) to expand Big Bend National Park's northern ecological corridor.",
      "notable_wildlife": [
        "Pronghorn",
        "Mule deer",
        "Mountain lion",
        "Golden eagle",
        "Javelina"
      ],
      "public_access": "Partially within Big Bend National Park (Harte Ranch section) offering primitive backcountry hiking; northern slopes remain private.",
      "protected_areas": [
        "Big Bend National Park"
      ]
    },
    {
      "id": "barilla_mountains",
      "name": "Barilla Mountains",
      "counties": [
        "Jeff Davis",
        "Reeves",
        "Pecos"
      ],
      "highest_peak": {
        "name": "Barilla Peak (unnamed high point)",
        "elevation_ft": 5560,
        "elevation_m": 1695,
        "lat": 30.8,
        "lon": -103.65
      },
      "notable_secondary_peaks": [
        "Sevenmile Mesa"
      ],
      "nearest_towns": [
        "Balmorhea, TX",
        "Fort Davis, TX",
        "Fort Stockton, TX",
        "Toyahvale, TX"
      ],
      "geology": "Northeastern volcanic extension of the Davis Mountains composed of Oligocene ash-flow tuffs, basalt flows, and tuffaceous sandstones.",
      "summary": "A rugged volcanic mesa and ridge system east of Balmorhea overlooking Toyah Basin and the historic San Solomon Springs.",
      "ecological_zones": [
        "Chihuahuan Desert scrub and mesquite-grassland flats",
        "Volcanic rimrock sotol-lechuguilla-yucca communities",
        "Juniper-oak draws on higher northern slopes"
      ],
      "historical_notes": "Named for barilla (saltwort/alkali plants) growing in nearby saline basins; overlooks the historic irrigated farming oasis of Balmorhea.",
      "notable_wildlife": [
        "Mule deer",
        "Pronghorn",
        "Javelina",
        "Golden eagle",
        "Scaled quail"
      ],
      "public_access": "Private ranchland; visible south of Interstate 10 between Balmorhea and Fort Stockton.",
      "protected_areas": []
    },
    {
      "id": "rustler_hills",
      "name": "Rustler Hills",
      "counties": [
        "Culberson"
      ],
      "highest_peak": {
        "name": "Rustler Hills high point",
        "elevation_ft": 4450,
        "elevation_m": 1356,
        "lat": 31.65,
        "lon": -104.15
      },
      "notable_secondary_peaks": [
        "Castile Hills"
      ],
      "nearest_towns": [
        "Orla, TX",
        "Mentone, TX",
        "Pecos, TX",
        "Pine Springs, TX"
      ],
      "geology": "Low cuesta and karstic hills formed of Permian Rustler Formation dolomites, limestones, and Castile Formation gypsum with extensive sinkholes and caves.",
      "summary": "An arid, gypsum-karst hill range between the Delaware Mountains and the Pecos River renowned for sulfur deposits and deep gypsum caves.",
      "ecological_zones": [
        "Gypsophilous desert scrub (gypseous grama, hairy coldenia, Mormon tea)",
        "Creosote-tarbush gravel flats",
        "Subterranean karst cave microhabitats"
      ],
      "historical_notes": "Site of historic native sulfur mining districts (Culberson Mine) and early Pecos Valley ranching.",
      "notable_wildlife": [
        "Pronghorn",
        "Mule deer",
        "Cave myotis bat",
        "Burrowing owl",
        "Western diamondback rattlesnake"
      ],
      "public_access": "Private ranchland and oil/gas lease land; crossed by Texas Ranch Road 652 west of Orla.",
      "protected_areas": []
    },
    {
      "id": "cienega_mountains",
      "name": "Cienega Mountains",
      "counties": [
        "Presidio"
      ],
      "highest_peak": {
        "name": "Cienega Mountain",
        "elevation_ft": 5227,
        "elevation_m": 1593,
        "lat": 29.7819,
        "lon": -104.2214
      },
      "notable_secondary_peaks": [
        "Bandera Mesa",
        " Cerro de la Cruz"
      ],
      "nearest_towns": [
        "Shafter, TX",
        "Presidio, TX",
        "Marfa, TX"
      ],
      "geology": "Tertiary rhyolitic and syenitic intrusions piercing Cretaceous limestones along the eastern flank of the Chinati Mountains.",
      "summary": "A cluster of steep, conical volcanic peaks south of Marfa named for the natural desert marshes ('ci\u00e9negas') fed by springs at their base.",
      "ecological_zones": [
        "Spring-fed desert wetland (ci\u00e9nega) with sedges, rushes, and cottonwoods",
        "Desert grassland and sotol-yucca foothills",
        "Rocky igneous slope scrub oak and one-seed juniper"
      ],
      "historical_notes": "Sustained historic ranching settlements and travelers along the Marfa-Presidio corridor thanks to reliable perennial springs.",
      "notable_wildlife": [
        "Mule deer",
        "Javelina",
        "Vermilion flycatcher",
        "Golden eagle",
        "Gray fox"
      ],
      "public_access": "Private ranchland; clearly visible along US Highway 67 between Marfa and Presidio.",
      "protected_areas": []
    },
    {
      "id": "indio_mountains",
      "name": "Indio Mountains",
      "counties": [
        "Hudspeth"
      ],
      "highest_peak": {
        "name": "Indio Peak (unnamed high point)",
        "elevation_ft": 5240,
        "elevation_m": 1597,
        "lat": 30.7833,
        "lon": -105.0167
      },
      "notable_secondary_peaks": [
        "Squaw Peak",
        "Red Bull Spring"
      ],
      "nearest_towns": [
        "Van Horn, TX",
        "Sierra Blanca, TX",
        "Indian Hot Springs, TX"
      ],
      "geology": "Faulted and folded Cretaceous sandstones, conglomerates, and limestones forming a rugged southern extension of the Eagle Mountains toward the Rio Grande.",
      "summary": "An ultra-remote, arid desert range overlooking the Rio Grande gorge in southern Hudspeth County, serving as an ecological field research station.",
      "ecological_zones": [
        "Hyper-arid Chihuahuan Desert scrub (creosote, ocotillo, lechuguilla, resurrection plant)",
        "Desert arroyo riparian scrub (apache plume, desert willow, mesquite)",
        "Rocky limestone ridge succulent communities"
      ],
      "historical_notes": "Contains numerous Indigenous lithic scatters, bedrock mortars, and historic frontier trail remnants near the Rio Grande.",
      "notable_wildlife": [
        "Desert bighorn sheep",
        "Mountain lion",
        "Mule deer",
        "Trans-Pecos rat snake",
        "Gila monster (rare/historical)",
        "Greater roadrunner"
      ],
      "public_access": "Largely managed by the University of Texas at El Paso (Indio Mountains Research Station) for academic research and educational trips; closed to general public drop-in access.",
      "protected_areas": [
        "Indio Mountains Research Station (UTEP)"
      ]
    }
  ]
};
      const DEFAULT_RANGES = WTX_DATASET.mountain_ranges || [];

      const STORAGE_KEYS = {
        VISITED: "wtx_visited_ids",
        HEARTED: "wtx_hearted_ids",
        NOTES: "wtx_notes",
        APPEARANCE: "wtx_appearance_mode",
        VENDOR: "wtx_vendor_theme",
        USER: "wtx_user",
        AUTH_SESSION: "wtx_authenticated"
      };

      const readJsonStorage = (key, fallback) => {
        try {
          const raw = window.localStorage.getItem(key);
          return raw ? JSON.parse(raw) : fallback;
        } catch (_) {
          return fallback;
        }
      };

      const writeJsonStorage = (key, val) => {
        try {
          window.localStorage.setItem(key, JSON.stringify(val));
        } catch (_) {
          // Ignore storage quota errors
        }
      };

      const computeInitials = (nameStr) => {
        const clean = String(nameStr || "West Texas Mountains Enthusiast").trim();
        if (!clean || clean === "West Texas Mountains Enthusiast") return "WE";
        const parts = clean.split(/\s+/).filter(Boolean);
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[1][0]).toUpperCase();
      };

      const computeRangeInitials = (rangeName) => {
        const words = String(rangeName || "WT")
          .replace(/^The\s+/i, "")
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        if (words.length === 0) return "WT";
        if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
      };

      let userProfile = readJsonStorage(STORAGE_KEYS.USER, {
        name: "West Texas Mountains Enthusiast",
        email: "wtxmnts@villeui.com",
        initials: "WE"
      });
      if (!userProfile || !userProfile.name) {
        userProfile = {
          name: "West Texas Mountains Enthusiast",
          email: "wtxmnts@villeui.com",
          initials: "WE"
        };
      }

      let visitedIds = readJsonStorage(STORAGE_KEYS.VISITED, []);
      if (!Array.isArray(visitedIds)) visitedIds = [];

      let heartedIds = readJsonStorage(STORAGE_KEYS.HEARTED, []);
      if (!Array.isArray(heartedIds)) heartedIds = [];

      const defaultSeedNotes = [
        {
          id: "note-seed-1",
          rangeId: "guadalupe_mountains",
          rangeName: "Guadalupe Mountains",
          authorName: userProfile.name,
          date: "11/30/2026",
          text: "Summited Guadalupe Peak (8,751 ft) via the Pine Springs trail. Views of El Capitan's Permian reef limestone escarpment at sunrise were unforgettable."
        },
        {
          id: "note-seed-2",
          rangeId: "chisos_mountains",
          rangeName: "Chisos Mountains",
          authorName: userProfile.name,
          date: "11/30/2026",
          text: "Hiked the South Rim and Emory Peak loop inside Big Bend National Park. Spotted a Carmen Mountains white-tailed deer in Boot Canyon."
        },
        {
          id: "note-seed-3",
          rangeId: "davis_mountains",
          rangeName: "Davis Mountains",
          authorName: userProfile.name,
          date: "11/30/2026",
          text: "Explored Davis Mountains State Park and checked out the sky-island ponderosa pine groves along the Scenic Loop toward McDonald Observatory."
        }
      ];

      let activityNotes = readJsonStorage(STORAGE_KEYS.NOTES, null);
      if (!Array.isArray(activityNotes)) {
        activityNotes = defaultSeedNotes.slice();
        writeJsonStorage(STORAGE_KEYS.NOTES, activityNotes);
      }

      // Appearance Mode ("light" | "dark" | "system") + Vendor Theme persistence
      let appearanceMode = "dark";
      try {
        appearanceMode = window.localStorage.getItem(STORAGE_KEYS.APPEARANCE) || "dark";
      } catch (_) {}

      const applyAppearanceMode = (mode) => {
        appearanceMode = mode === "light" || mode === "dark" || mode === "system" ? mode : "dark";
        try {
          window.localStorage.setItem(STORAGE_KEYS.APPEARANCE, appearanceMode);
        } catch (_) {}
        let effectiveScheme = appearanceMode;
        if (appearanceMode === "system") {
          const prefersDark =
            typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches;
          effectiveScheme = prefersDark ? "dark" : "light";
        }
        this.setColorScheme(/** @type {"light"|"dark"} */ (effectiveScheme));
      };

      try {
        const savedVendor = window.localStorage.getItem(STORAGE_KEYS.VENDOR);
        if (
          savedVendor &&
          ["ville", "fluent", "mantine", "obsidian", "shadcn"].includes(savedVendor)
        ) {
          this.setVendorTheme(
            /** @type {"ville"|"fluent"|"mantine"|"obsidian"|"shadcn"} */ (savedVendor)
          );
        }
      } catch (_) {}

      applyAppearanceMode(appearanceMode);

      if (typeof window.matchMedia === "function") {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        if (typeof mq.addEventListener === "function") {
          mq.addEventListener("change", () => {
            if (appearanceMode === "system") {
              applyAppearanceMode("system");
            }
          });
        }
      }

      // IndexedDB Database Engine (`wtx_mountain_ranges_db`)
      let allRanges = DEFAULT_RANGES.slice();
      const IDB_NAME = "wtx_mountain_ranges_db";
      const IDB_VERSION = 1;
      const IDB_STORE = "mountain_ranges";

      const initIndexedDB = () =>
        new Promise((resolve) => {
          if (typeof window.indexedDB === "undefined") {
            resolve(allRanges);
            return;
          }
          let req;
          try {
            req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
          } catch (_) {
            resolve(allRanges);
            return;
          }

          req.onupgradeneeded = (evt) => {
            const db = evt.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
              const store = db.createObjectStore(IDB_STORE, { keyPath: "id" });
              store.createIndex("name", "name", { unique: false });
            }
          };

          req.onerror = () => resolve(allRanges);

          req.onsuccess = (evt) => {
            const db = evt.target.result;
            try {
              const tx = db.transaction(IDB_STORE, "readonly");
              const store = tx.objectStore(IDB_STORE);
              const getAllReq = store.getAll();
              getAllReq.onsuccess = () => {
                const existing = getAllReq.result;
                if (Array.isArray(existing) && existing.length >= 30) {
                  allRanges = existing;
                  resolve(allRanges);
                } else {
                  const seedTx = db.transaction(IDB_STORE, "readwrite");
                  const seedStore = seedTx.objectStore(IDB_STORE);
                  for (const item of DEFAULT_RANGES) {
                    seedStore.put(item);
                  }
                  seedTx.oncomplete = () => {
                    allRanges = DEFAULT_RANGES.slice();
                    resolve(allRanges);
                  };
                  seedTx.onerror = () => resolve(allRanges);
                }
              };
              getAllReq.onerror = () => resolve(allRanges);
            } catch (_) {
              resolve(allRanges);
            }
          };
        });

      /* =====================================================================
       * 2. ROOT VIEW SWITCHER (Welcome | Login | Register | AppShell)
       * =================================================================== */
      const rootContainer = new ville.ui.core.Box("div");
      rootContainer.addClass("wtx-root-shell");
      appShell.add(rootContainer);

      const welcomeView = new ville.ui.core.Box("section");
      welcomeView.addClass("wtx-welcome-view");

      const loginView = new ville.ui.core.Box("section");
      loginView.addClass("wtx-auth-view");
      loginView.exclude();

      const registerView = new ville.ui.core.Box("section");
      registerView.addClass("wtx-auth-view");
      registerView.exclude();

      const appWorkspaceView = new ville.ui.core.Box("div");
      appWorkspaceView.addClass("wtx-appshell-view");
      appWorkspaceView.exclude();

      rootContainer.add(welcomeView);
      rootContainer.add(loginView);
      rootContainer.add(registerView);
      rootContainer.add(appWorkspaceView);

      let activeTopScreen = "welcome";
      let activeWorkspaceSubView = "dashboard"; // "dashboard" | "all-ranges" | "range-detail" | "settings"
      let activeDetailRangeId = "guadalupe_mountains";

      const switchTopScreen = (screen) => {
        activeTopScreen = screen;
        if (screen === "welcome") {
          welcomeView.show();
          loginView.exclude();
          registerView.exclude();
          appWorkspaceView.exclude();
          try {
            window.localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, "false");
          } catch (_) {}
        } else if (screen === "login") {
          welcomeView.exclude();
          loginView.show();
          registerView.exclude();
          appWorkspaceView.exclude();
        } else if (screen === "register") {
          welcomeView.exclude();
          loginView.exclude();
          registerView.show();
          appWorkspaceView.exclude();
        } else if (screen === "app") {
          welcomeView.exclude();
          loginView.exclude();
          registerView.exclude();
          appWorkspaceView.show();
          try {
            window.localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, "true");
          } catch (_) {}
        }
      };

      /* =====================================================================
       * 3. SCREEN 1: WELCOME PAGE (Screenshot 1 — No "Deploy now", Fun Logo)
       * =================================================================== */
      const welcomeTopBar = new ville.ui.core.Box("header");
      welcomeTopBar.addClass("wtx-welcome-topbar");

      const btnWelcomeLogin = new ville.ui.form.Button("Log in");
      btnWelcomeLogin.setVariant("subtle");
      btnWelcomeLogin.setSize("sm");
      btnWelcomeLogin.addListener("execute", () => switchTopScreen("login"));

      const btnWelcomeRegister = new ville.ui.form.Button("Register");
      btnWelcomeRegister.setVariant("default");
      btnWelcomeRegister.setSize("sm");
      btnWelcomeRegister.addListener("execute", () => switchTopScreen("register"));

      welcomeTopBar.add(btnWelcomeLogin);
      welcomeTopBar.add(btnWelcomeRegister);

      const welcomeCenter = new ville.ui.core.Box("div");
      welcomeCenter.addClass("wtx-welcome-center");

      const welcomeCard = new ville.ui.core.Box("div");
      welcomeCard.addClass("wtx-welcome-card");

      const welcomeLeft = new ville.ui.core.Box("div");
      welcomeLeft.addClass("wtx-welcome-left");

      const welcomeTitle = new ville.ui.typography.Title(2, "Let's get started");
      welcomeTitle.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

      const welcomeDesc = new ville.ui.typography.Text(
        "West Texas has an incredibly rich Trans-Pecos mountain ecosystem. Explore all 30 mountain ranges locally with IndexedDB & Ville UI."
      );
      welcomeDesc.setStyles({
        color: "var(--wtx-text-secondary)",
        fontSize: "0.92rem",
        lineHeight: "1.55"
      });

      const stepRow1 = new ville.ui.core.Box("div");
      stepRow1.addClass("wtx-welcome-step-row");
      const stepDot1 = new ville.ui.core.Box("span");
      stepDot1.addClass("wtx-welcome-step-dot");
      const stepText1 = new ville.ui.basic.Label("Explore the ");
      const stepLink1 = new ville.ui.basic.Label("30 West Texas Ranges ↗");
      stepLink1.addClass("wtx-accent-link");
      stepLink1.getContentElement().addListener("click", () => {
        switchTopScreen("app");
        navigateWorkspace("all-ranges");
      });
      stepRow1.add(stepDot1);
      stepRow1.add(stepText1);
      stepRow1.add(stepLink1);

      const stepRow2 = new ville.ui.core.Box("div");
      stepRow2.addClass("wtx-welcome-step-row");
      const stepDot2 = new ville.ui.core.Box("span");
      stepDot2.addClass("wtx-welcome-step-dot");
      const stepText2 = new ville.ui.basic.Label("Log in to your ");
      const stepLink2 = new ville.ui.basic.Label("Range Explorer Dashboard ↗");
      stepLink2.addClass("wtx-accent-link");
      stepLink2.getContentElement().addListener("click", () => {
        switchTopScreen("login");
      });
      stepRow2.add(stepDot2);
      stepRow2.add(stepText2);
      stepRow2.add(stepLink2);

      welcomeLeft.add(welcomeTitle);
      welcomeLeft.add(welcomeDesc);
      welcomeLeft.add(stepRow1);
      welcomeLeft.add(stepRow2);

      const welcomeRight = new ville.ui.core.Box("div");
      welcomeRight.addClass("wtx-welcome-right");

      const welcomeHeroLogo = new ville.ui.basic.Image(
        "images/w_tx_mnt_ranges.jpeg",
        "West Texas Mountain Ranges Fun Logo"
      );
      welcomeHeroLogo.addClass("wtx-welcome-logo-img");
      welcomeRight.add(welcomeHeroLogo);

      welcomeCard.add(welcomeLeft);
      welcomeCard.add(welcomeRight);
      welcomeCenter.add(welcomeCard);

      const welcomeFooter = new ville.ui.core.Box("footer");
      welcomeFooter.setStyles({
        textAlign: "center",
        fontSize: "0.78rem",
        color: "var(--wtx-text-muted)"
      });
      welcomeFooter.add(
        new ville.ui.typography.Text(
          "Powered by Ville UI (@villeui/core) · 30 Trans-Pecos Ranges Dataset v4.0 · IndexedDB + localStorage"
        )
      );

      welcomeView.add(welcomeTopBar);
      welcomeView.add(welcomeCenter);
      welcomeView.add(welcomeFooter);

      /* =====================================================================
       * 4. SCREEN 2: LOG IN PAGE (Screenshot 2 — Scaled Logo + Forgot Link)
       * =================================================================== */
      const loginCard = new ville.ui.core.Box("div");
      loginCard.addClass("wtx-auth-card");

      const loginHeader = new ville.ui.core.Box("div");
      loginHeader.addClass("wtx-auth-header");

      const loginLogo = new ville.ui.basic.Image(
        "images/w_tx_mnt_ranges.jpeg",
        "West Texas Mountain Ranges Logo"
      );
      loginLogo.addClass("wtx-auth-logo");
      loginLogo.setToolTipText("Return to Welcome Page");
      loginLogo.getContentElement().addListener("click", () => switchTopScreen("welcome"));

      const loginTitle = new ville.ui.typography.Title(2, "Log in to your account");
      loginTitle.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

      const loginSubtitle = new ville.ui.typography.Text(
        "Enter your email and password below to log in"
      );
      loginSubtitle.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.875rem" });

      loginHeader.add(loginLogo);
      loginHeader.add(loginTitle);
      loginHeader.add(loginSubtitle);

      const loginFormStack = new ville.ui.core.Box("div");
      loginFormStack.addClass("wtx-auth-form-stack");

      const loginEmailGroup = new ville.ui.core.Box("div");
      loginEmailGroup.addClass("wtx-field-group");
      const loginEmailLabel = new ville.ui.basic.Label("Email address");
      loginEmailLabel.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
      const loginEmailInput = new ville.ui.form.TextField(userProfile.email);
      loginEmailInput.setPlaceholder("email@example.com");
      loginEmailInput.setAutoComplete("email");
      loginEmailGroup.add(loginEmailLabel);
      loginEmailGroup.add(loginEmailInput);

      const loginPassGroup = new ville.ui.core.Box("div");
      loginPassGroup.addClass("wtx-field-group");
      const loginPassLabelRow = new ville.ui.core.Box("div");
      loginPassLabelRow.addClass("wtx-field-label-row");
      const loginPassLabel = new ville.ui.basic.Label("Password");
      const forgotPassLink = new ville.ui.navigation.Anchor("Forgot your password?", "button");
      forgotPassLink.setStyles({
        fontSize: "0.82rem",
        color: "var(--wtx-text-secondary)",
        textDecoration: "underline"
      });
      const forgotStatusText = new ville.ui.typography.Text("");
      forgotStatusText.setStyles({
        fontSize: "0.78rem",
        color: "var(--wtx-accent)"
      });
      forgotStatusText.exclude();
      forgotPassLink.addListener("click", (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        forgotStatusText.setText(
          "Local demo account active — click 'Log in' below with wtxmnts@villeui.com."
        );
        forgotStatusText.show();
      });
      loginPassLabelRow.add(loginPassLabel);
      loginPassLabelRow.add(forgotPassLink);

      const loginPassInput = new ville.ui.form.PasswordField("westtexas30");
      loginPassInput.setPlaceholder("Password");
      loginPassInput.setAutoComplete("current-password");
      loginPassGroup.add(loginPassLabelRow);
      loginPassGroup.add(loginPassInput);
      loginPassGroup.add(forgotStatusText);

      const loginRememberChk = new ville.ui.form.CheckBox("Remember me");
      loginRememberChk.setValue(true);

      const btnLoginSubmit = new ville.ui.form.Button("Log in");
      btnLoginSubmit.setVariant("filled");
      btnLoginSubmit.addClass("wtx-full-btn");
      btnLoginSubmit.addListener("execute", () => {
        const enteredEmail = (loginEmailInput.getValue() || "").trim();
        if (enteredEmail) {
          userProfile.email = enteredEmail;
          writeJsonStorage(STORAGE_KEYS.USER, userProfile);
          syncUserIdentityUI();
        }
        switchTopScreen("app");
        navigateWorkspace("dashboard");
      });

      loginFormStack.add(loginEmailGroup);
      loginFormStack.add(loginPassGroup);
      loginFormStack.add(loginRememberChk);
      loginFormStack.add(btnLoginSubmit);

      const loginFooter = new ville.ui.core.Box("div");
      loginFooter.addClass("wtx-auth-footer");
      const loginFooterText = new ville.ui.basic.Label("Don't have an account?");
      const loginToRegisterLink = new ville.ui.navigation.Anchor("Sign up", "button");
      loginToRegisterLink.setStyles({
        color: "var(--wtx-text-primary)",
        textDecoration: "underline",
        fontWeight: "500"
      });
      loginToRegisterLink.addListener("click", (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        switchTopScreen("register");
      });
      loginFooter.add(loginFooterText);
      loginFooter.add(loginToRegisterLink);

      loginCard.add(loginHeader);
      loginCard.add(loginFormStack);
      loginCard.add(loginFooter);
      loginView.add(loginCard);

      /* =====================================================================
       * 5. SCREEN 3: REGISTER PAGE (Screenshot 3 — Scaled Logo + 4 Fields)
       * =================================================================== */
      const registerCard = new ville.ui.core.Box("div");
      registerCard.addClass("wtx-auth-card");

      const registerHeader = new ville.ui.core.Box("div");
      registerHeader.addClass("wtx-auth-header");

      const registerLogo = new ville.ui.basic.Image(
        "images/w_tx_mnt_ranges.jpeg",
        "West Texas Mountain Ranges Logo"
      );
      registerLogo.addClass("wtx-auth-logo");
      registerLogo.setToolTipText("Return to Welcome Page");
      registerLogo.getContentElement().addListener("click", () => switchTopScreen("welcome"));

      const registerTitle = new ville.ui.typography.Title(2, "Create an account");
      registerTitle.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

      const registerSubtitle = new ville.ui.typography.Text(
        "Enter your details below to create your account"
      );
      registerSubtitle.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.875rem" });

      registerHeader.add(registerLogo);
      registerHeader.add(registerTitle);
      registerHeader.add(registerSubtitle);

      const registerFormStack = new ville.ui.core.Box("div");
      registerFormStack.addClass("wtx-auth-form-stack");

      const regNameGroup = new ville.ui.core.Box("div");
      regNameGroup.addClass("wtx-field-group");
      const regNameLabel = new ville.ui.basic.Label("Name");
      regNameLabel.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
      const regNameInput = new ville.ui.form.TextField(userProfile.name);
      regNameInput.setPlaceholder("Full name");
      regNameGroup.add(regNameLabel);
      regNameGroup.add(regNameInput);

      const regEmailGroup = new ville.ui.core.Box("div");
      regEmailGroup.addClass("wtx-field-group");
      const regEmailLabel = new ville.ui.basic.Label("Email address");
      regEmailLabel.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
      const regEmailInput = new ville.ui.form.TextField(userProfile.email);
      regEmailInput.setPlaceholder("email@example.com");
      regEmailGroup.add(regEmailLabel);
      regEmailGroup.add(regEmailInput);

      const regPassGroup = new ville.ui.core.Box("div");
      regPassGroup.addClass("wtx-field-group");
      const regPassLabel = new ville.ui.basic.Label("Password");
      regPassLabel.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
      const regPassInput = new ville.ui.form.PasswordField("");
      regPassInput.setPlaceholder("Password");
      regPassGroup.add(regPassLabel);
      regPassGroup.add(regPassInput);

      const regConfirmGroup = new ville.ui.core.Box("div");
      regConfirmGroup.addClass("wtx-field-group");
      const regConfirmLabel = new ville.ui.basic.Label("Confirm password");
      regConfirmLabel.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
      const regConfirmInput = new ville.ui.form.PasswordField("");
      regConfirmInput.setPlaceholder("Confirm password");
      regConfirmGroup.add(regConfirmLabel);
      regConfirmGroup.add(regConfirmInput);

      const btnRegisterSubmit = new ville.ui.form.Button("Create account");
      btnRegisterSubmit.setVariant("filled");
      btnRegisterSubmit.addClass("wtx-full-btn");
      btnRegisterSubmit.addListener("execute", () => {
        const enteredName = (regNameInput.getValue() || "").trim() || "West Texas Mountains Enthusiast";
        const enteredEmail = (regEmailInput.getValue() || "").trim() || "wtxmnts@villeui.com";
        userProfile = {
          name: enteredName,
          email: enteredEmail,
          initials: computeInitials(enteredName)
        };
        writeJsonStorage(STORAGE_KEYS.USER, userProfile);
        syncUserIdentityUI();
        switchTopScreen("app");
        navigateWorkspace("dashboard");
      });

      registerFormStack.add(regNameGroup);
      registerFormStack.add(regEmailGroup);
      registerFormStack.add(regPassGroup);
      registerFormStack.add(regConfirmGroup);
      registerFormStack.add(btnRegisterSubmit);

      const registerFooter = new ville.ui.core.Box("div");
      registerFooter.addClass("wtx-auth-footer");
      const regFooterText = new ville.ui.basic.Label("Already have an account?");
      const regToLoginLink = new ville.ui.navigation.Anchor("Log in", "button");
      regToLoginLink.setStyles({
        color: "var(--wtx-text-primary)",
        textDecoration: "underline",
        fontWeight: "500"
      });
      regToLoginLink.addListener("click", (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        switchTopScreen("login");
      });
      registerFooter.add(regFooterText);
      registerFooter.add(regToLoginLink);

      registerCard.add(registerHeader);
      registerCard.add(registerFormStack);
      registerCard.add(registerFooter);
      registerView.add(registerCard);

      /* =====================================================================
       * 6. SCREEN 4: AUTHENTICATED APPSHELL & COLLAPSIBLE LEFT SIDEBAR
       *    (Screenshots 4, 5, 6, 10)
       * =================================================================== */
      const sidebar = new ville.ui.core.Box("aside");
      sidebar.addClass("wtx-sidebar");

      let isSidebarCollapsed = false;
      const setSidebarCollapsed = (collapsed) => {
        isSidebarCollapsed = Boolean(collapsed);
        sidebar.getContentElement().setAttribute(
          "data-collapsed",
          isSidebarCollapsed ? "true" : "false"
        );
      };

      const sidebarTop = new ville.ui.core.Box("div");
      sidebarTop.addClass("wtx-sidebar-top");

      const brandRow = new ville.ui.core.Box("div");
      brandRow.addClass("wtx-brand-row");
      const sidebarLogo = new ville.ui.basic.Image(
        "images/w_tx_mnt_ranges.jpeg",
        "West Texas Mountain Ranges Logo"
      );
      sidebarLogo.addClass("wtx-brand-logo");
      const brandTitle = new ville.ui.basic.Label("West Texas Ranges");
      brandTitle.addClass("wtx-brand-title");
      brandRow.add(sidebarLogo);
      brandRow.add(brandTitle);
      brandRow.getContentElement().addListener("click", () => {
        navigateWorkspace("dashboard");
      });

      const sectionLabel = new ville.ui.basic.Label("Platform");
      sectionLabel.addClass("wtx-sidebar-section-label");

      const navDashboardBtn = new ville.ui.form.Button("Dashboard", "CHECK");
      navDashboardBtn.setVariant("subtle");
      navDashboardBtn.addClass("wtx-nav-btn");
      navDashboardBtn.getContentElement().setAttribute("data-active", "true");
      navDashboardBtn.addListener("execute", () => {
        navigateWorkspace("dashboard");
      });

      const navCollapsedRangesBtn = new ville.ui.form.ActionIcon("FOLDER_OPEN", "subtle");
      navCollapsedRangesBtn.addClass("wtx-collapsed-ranges-btn");
      navCollapsedRangesBtn.setAriaLabel("All Ranges");
      navCollapsedRangesBtn.setToolTipText("Ranges -> All Ranges");
      navCollapsedRangesBtn.addListener("execute", () => {
        navigateWorkspace("all-ranges");
      });

      const navTreeWrap = new ville.ui.core.Box("div");
      navTreeWrap.addClass("wtx-nav-tree-wrap");

      const rangesNavTree = new ville.ui.tree.Tree([
        {
          label: "Ranges",
          value: "ranges-folder",
          icon: "FOLDER",
          open: false,
          children: [
            {
              label: "All Ranges",
              value: "all-ranges",
              icon: "FILE"
            }
          ]
        }
      ]);
      rangesNavTree.setWithLines(true);

      rangesNavTree.addListener("nodeClick", (e) => {
        const d = e.getData();
        if (!d) return;
        if (d.value === "all-ranges") {
          navigateWorkspace("all-ranges");
        }
      });

      navTreeWrap.add(rangesNavTree);

      sidebarTop.add(brandRow);
      sidebarTop.add(sectionLabel);
      sidebarTop.add(navDashboardBtn);
      sidebarTop.add(navCollapsedRangesBtn);
      sidebarTop.add(navTreeWrap);

      // Sidebar Footer: User Menu Button ("WE" + "West Texas Mountains Enthusiast") & Popover (Screenshot 5)
      const sidebarFooter = new ville.ui.core.Box("div");
      sidebarFooter.addClass("wtx-sidebar-footer");

      const userPopover = new ville.ui.core.Box("div");
      userPopover.addClass("wtx-user-popover");
      userPopover.exclude();

      const userPopoverHeader = new ville.ui.core.Box("div");
      userPopoverHeader.addClass("wtx-user-popover-header");
      const popoverAvatar = new ville.ui.basic.Label(userProfile.initials);
      popoverAvatar.addClass("wtx-user-avatar");
      const popoverMeta = new ville.ui.core.Box("div");
      popoverMeta.addClass("wtx-user-popover-meta");
      const popoverName = new ville.ui.basic.Label(userProfile.name);
      popoverName.addClass("wtx-user-popover-name");
      const popoverEmail = new ville.ui.basic.Label(userProfile.email);
      popoverEmail.addClass("wtx-user-popover-email");
      popoverMeta.add(popoverName);
      popoverMeta.add(popoverEmail);
      userPopoverHeader.add(popoverAvatar);
      userPopoverHeader.add(popoverMeta);

      const btnPopoverSettings = new ville.ui.form.Button("Settings", "CHECK");
      btnPopoverSettings.setVariant("subtle");
      btnPopoverSettings.addClass("wtx-nav-btn");
      btnPopoverSettings.addListener("execute", () => {
        setUserPopoverOpen(false);
        navigateWorkspace("settings");
      });

      const btnPopoverLogout = new ville.ui.form.Button("Log out", "CLOSE");
      btnPopoverLogout.setVariant("subtle");
      btnPopoverLogout.addClass("wtx-nav-btn");
      btnPopoverLogout.addListener("execute", () => {
        setUserPopoverOpen(false);
        switchTopScreen("welcome");
      });

      userPopover.add(userPopoverHeader);
      userPopover.add(btnPopoverSettings);
      userPopover.add(btnPopoverLogout);

      const userTriggerBtn = new ville.ui.core.Box("button");
      userTriggerBtn.addClass("wtx-user-trigger");
      userTriggerBtn.getContentElement().setAttribute("type", "button");

      const triggerLeft = new ville.ui.layout.HGroup();
      triggerLeft.setGap("xs");
      triggerLeft.setStyles({ alignItems: "center", minWidth: "0", flex: "1" });

      const triggerAvatar = new ville.ui.basic.Label(userProfile.initials);
      triggerAvatar.addClass("wtx-user-avatar");
      const triggerName = new ville.ui.basic.Label(userProfile.name);
      triggerName.addClass("wtx-user-trigger-text");

      triggerLeft.add(triggerAvatar);
      triggerLeft.add(triggerName);

      const triggerChevron = new ville.ui.basic.Label("⌄");
      triggerChevron.addClass("wtx-user-trigger-chevron");
      triggerChevron.setStyles({ color: "var(--wtx-text-muted)", fontSize: "0.85rem" });

      userTriggerBtn.add(triggerLeft);
      userTriggerBtn.add(triggerChevron);

      let isUserPopoverOpen = false;
      const setUserPopoverOpen = (open) => {
        isUserPopoverOpen = Boolean(open);
        userTriggerBtn
          .getContentElement()
          .setAttribute("data-open", isUserPopoverOpen ? "true" : "false");
        if (isUserPopoverOpen) {
          userPopover.show();
        } else {
          userPopover.exclude();
        }
      };

      userTriggerBtn.getContentElement().addListener("click", (e) => {
        if (e && typeof e.stopPropagation === "function") e.stopPropagation();
        setUserPopoverOpen(!isUserPopoverOpen);
      });

      sidebarFooter.add(userPopover);
      sidebarFooter.add(userTriggerBtn);

      sidebar.add(sidebarTop);
      sidebar.add(sidebarFooter);

      /* =====================================================================
       * 7. MAIN WORKSPACE AREA (Topbar Breadcrumbs + Subviews)
       * =================================================================== */
      const workspaceMain = new ville.ui.core.Box("main");
      workspaceMain.addClass("wtx-workspace-main");

      // Topbar with Sidebar Collapse Toggle + Multi-Level Faked Breadcrumbs
      const topbar = new ville.ui.core.Box("header");
      topbar.addClass("wtx-topbar");

      const topbarLeft = new ville.ui.core.Box("div");
      topbarLeft.addClass("wtx-topbar-left");

      const btnCollapseSidebar = new ville.ui.form.ActionIcon("FOLDER", "subtle");
      btnCollapseSidebar.setAriaLabel("Toggle left navigation sidebar");
      btnCollapseSidebar.setToolTipText("Collapse / Expand Sidebar");
      btnCollapseSidebar.addListener("execute", () => {
        setSidebarCollapsed(!isSidebarCollapsed);
      });

      const breadcrumbTrail = new ville.ui.core.Box("nav");
      breadcrumbTrail.addClass("wtx-breadcrumb-trail");
      breadcrumbTrail.getContentElement().setAttribute("aria-label", "Breadcrumb");

      const bcRoot = new ville.ui.basic.Label("Ranges");
      bcRoot.addClass("wtx-breadcrumb-muted");
      bcRoot.exclude();
      bcRoot.getContentElement().addListener("click", () => {
        navigateWorkspace("all-ranges");
      });

      const bcSep1 = new ville.ui.basic.Label(">");
      bcSep1.addClass("wtx-breadcrumb-sep");
      bcSep1.exclude();

      const bcMid = new ville.ui.basic.Label("All Ranges");
      bcMid.addClass("wtx-breadcrumb-muted");
      bcMid.exclude();
      bcMid.getContentElement().addListener("click", () => {
        navigateWorkspace("all-ranges");
      });

      const bcSep2 = new ville.ui.basic.Label(">");
      bcSep2.addClass("wtx-breadcrumb-sep");
      bcSep2.exclude();

      const bcCurrent = new ville.ui.basic.Label("Dashboard");
      bcCurrent.addClass("wtx-breadcrumb-current");

      breadcrumbTrail.add(bcRoot);
      breadcrumbTrail.add(bcSep1);
      breadcrumbTrail.add(bcMid);
      breadcrumbTrail.add(bcSep2);
      breadcrumbTrail.add(bcCurrent);

      topbarLeft.add(btnCollapseSidebar);
      topbarLeft.add(breadcrumbTrail);

      const topbarRight = new ville.ui.layout.HGroup();
      topbarRight.setGap("xs");

      const topbarBadge = new ville.ui.basic.Label("IndexedDB: 30 Ranges Ready");
      topbarBadge.setStyles({
        fontSize: "0.75rem",
        color: "var(--wtx-text-muted)"
      });
      topbarRight.add(topbarBadge);

      topbar.add(topbarLeft);
      topbar.add(topbarRight);

      const pageBody = new ville.ui.core.Box("div");
      pageBody.addClass("wtx-page-body");

      workspaceMain.add(topbar);
      workspaceMain.add(pageBody);

      appWorkspaceView.add(sidebar);
      appWorkspaceView.add(workspaceMain);

      /* =====================================================================
       * 8. SUBVIEW A: DASHBOARD (3 Top Cards + Recent Activity MDataView List)
       *    (Screenshots 4, 9, 10)
       * =================================================================== */
      const dashboardView = new ville.ui.layout.VStack("stretch");
      dashboardView.setGap("md");

      const dashboardTopGrid = new ville.ui.core.Box("div");
      dashboardTopGrid.addClass("wtx-dashboard-top-grid");

      // Card 1: Count of Ranges Visited (tracked in localStorage)
      const cardVisited = new ville.ui.core.Box("div");
      cardVisited.addClass("wtx-stat-card");
      const cardVisitedTitle = new ville.ui.basic.Label("Ranges Visited");
      cardVisitedTitle.addClass("wtx-stat-card-title");
      const cardVisitedMetric = new ville.ui.basic.Label("0 / 30");
      cardVisitedMetric.addClass("wtx-stat-card-metric");
      const cardVisitedPills = new ville.ui.core.Box("div");
      cardVisitedPills.addClass("wtx-pill-row");
      const cardVisitedSub = new ville.ui.basic.Label("");
      cardVisitedSub.addClass("wtx-stat-card-sub");
      cardVisited.add(cardVisitedTitle);
      cardVisited.add(cardVisitedMetric);
      cardVisited.add(cardVisitedPills);
      cardVisited.add(cardVisitedSub);

      // Card 2: Ranges Hearted (tracked in localStorage)
      const cardHearted = new ville.ui.core.Box("div");
      cardHearted.addClass("wtx-stat-card");
      const cardHeartedTitle = new ville.ui.basic.Label("Hearted Ranges");
      cardHeartedTitle.addClass("wtx-stat-card-title");
      const cardHeartedMetric = new ville.ui.basic.Label("0");
      cardHeartedMetric.addClass("wtx-stat-card-metric");
      const cardHeartedPills = new ville.ui.core.Box("div");
      cardHeartedPills.addClass("wtx-pill-row");
      const cardHeartedSub = new ville.ui.basic.Label("");
      cardHeartedSub.addClass("wtx-stat-card-sub");
      cardHearted.add(cardHeartedTitle);
      cardHearted.add(cardHeartedMetric);
      cardHearted.add(cardHeartedPills);
      cardHearted.add(cardHeartedSub);

      // Card 3: Profile-Based Range Recommendation (unlocks once >= 3 ranges visited)
      const cardRecommended = new ville.ui.core.Box("div");
      cardRecommended.addClass("wtx-stat-card");
      const cardRecommendedTitle = new ville.ui.basic.Label("Ranges You'll Like");
      cardRecommendedTitle.addClass("wtx-stat-card-title");
      const cardRecommendedMetric = new ville.ui.basic.Label("Explore 3 Ranges");
      cardRecommendedMetric.addClass("wtx-stat-card-metric");
      cardRecommendedMetric.setStyles({ fontSize: "1.35rem" });
      const cardRecommendedSub = new ville.ui.basic.Label("");
      cardRecommendedSub.addClass("wtx-stat-card-sub");
      const cardRecommendedActions = new ville.ui.layout.HGroup();
      cardRecommendedActions.setGap("xs");
      cardRecommended.add(cardRecommendedTitle);
      cardRecommended.add(cardRecommendedMetric);
      cardRecommended.add(cardRecommendedSub);
      cardRecommended.add(cardRecommendedActions);

      dashboardTopGrid.add(cardVisited);
      dashboardTopGrid.add(cardHearted);
      dashboardTopGrid.add(cardRecommended);

      /**
       * Computes the closest-matching unvisited mountain range once the user has
       * visited >= 3 ranges, scoring candidate ranges by elevation similarity,
       * shared ecological zones, shared counties, and geological keywords.
       */
      const computeRecommendedRange = () => {
        if (visitedIds.length < 3) return null;

        const visitedSet = new Set(visitedIds);
        const heartedSet = new Set(heartedIds);
        const profileRanges = allRanges.filter(
          (r) => visitedSet.has(r.id) || heartedSet.has(r.id)
        );
        const unvisitedRanges = allRanges.filter((r) => !visitedSet.has(r.id));
        if (unvisitedRanges.length === 0 || profileRanges.length === 0) return null;

        let weightedElevationSum = 0;
        let totalWeight = 0;
        const zoneWeights = new Map();
        const countyWeights = new Map();
        const geoTokens = new Map();

        for (const r of profileRanges) {
          const w = heartedSet.has(r.id) ? 1.6 : 1.0;
          const elev = (r.highest_peak && r.highest_peak.elevation_ft) || 5500;
          weightedElevationSum += elev * w;
          totalWeight += w;

          for (const z of r.ecological_zones || []) {
            zoneWeights.set(z, (zoneWeights.get(z) || 0) + w);
          }
          for (const c of r.counties || []) {
            countyWeights.set(c, (countyWeights.get(c) || 0) + w);
          }
          const words = String(r.geology || "")
            .toLowerCase()
            .split(/[^a-z]+/)
            .filter((tok) => tok.length > 4);
          for (const tok of words) {
            geoTokens.set(tok, (geoTokens.get(tok) || 0) + w);
          }
        }

        const targetElevation = totalWeight > 0 ? weightedElevationSum / totalWeight : 6000;

        let bestRange = null;
        let bestScore = -Infinity;
        let bestReasons = [];

        for (const cand of unvisitedRanges) {
          let score = 0;
          const reasons = [];

          const candElev = (cand.highest_peak && cand.highest_peak.elevation_ft) || 5500;
          const elevDiff = Math.abs(candElev - targetElevation);
          const elevScore = Math.max(0, 10 - elevDiff / 350);
          score += elevScore;
          if (elevDiff <= 900) {
            reasons.push(`similar peak elevation (${candElev.toLocaleString()} ft)`);
          }

          let sharedZones = 0;
          for (const z of cand.ecological_zones || []) {
            if (zoneWeights.has(z)) {
              score += zoneWeights.get(z) * 2.2;
              sharedZones++;
            }
          }
          if (sharedZones > 0) {
            reasons.push(`${sharedZones} matching ecological zone${sharedZones > 1 ? "s" : ""}`);
          }

          for (const c of cand.counties || []) {
            if (countyWeights.has(c)) {
              score += countyWeights.get(c) * 2.5;
              reasons.push(`${c} County corridor`);
              break;
            }
          }

          const candWords = String(cand.geology || "")
            .toLowerCase()
            .split(/[^a-z]+/)
            .filter((tok) => tok.length > 4);
          let geoHits = 0;
          for (const tok of candWords) {
            if (geoTokens.has(tok)) {
              score += 0.45;
              geoHits++;
            }
          }
          if (geoHits >= 2) {
            reasons.push("matching volcanic/limestone geology");
          }

          if (score > bestScore) {
            bestScore = score;
            bestRange = cand;
            bestReasons = reasons.slice(0, 2);
          }
        }

        return bestRange
          ? {
              range: bestRange,
              reasonText:
                bestReasons.length > 0
                  ? `Matched by ${bestReasons.join(" & ")}.`
                  : "Closest match to your visited and hearted Trans-Pecos profile."
            }
          : null;
      };

      // Bottom Dashboard Area: Recent Activity Panel with `ville.ui.list.List` (`MDataView`) (Screenshots 9 & 10)
      const activityPanel = new ville.ui.core.Box("section");
      activityPanel.addClass("wtx-activity-panel");

      const activityHeaderRow = new ville.ui.layout.HGroup("space-between");
      activityHeaderRow.setGap("sm");
      activityHeaderRow.setStyles({ alignItems: "center", flexWrap: "wrap" });

      const activityTitleStack = new ville.ui.layout.VStack("flex-start");
      activityTitleStack.setGap("xs");

      const activityTitle = new ville.ui.typography.Title(3, "Recent Activity");
      activityTitle.setStyles({ fontSize: "1.08rem", fontWeight: "600", margin: "0" });

      const activitySubtitle = new ville.ui.typography.Text(
        "Latest notes added across all mountain ranges (click any note to open its Range Detail screen)"
      );
      activitySubtitle.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

      activityTitleStack.add(activityTitle);
      activityTitleStack.add(activitySubtitle);

      activityHeaderRow.add(activityTitleStack);

      const activityObservableModel = new ville.data.Array([]);
      const activityDataViewList = new ville.ui.list.List(activityObservableModel);
      activityDataViewList.addClass("wtx-activity-list");
      activityDataViewList.setRowHeight(68);
      activityDataViewList.setStyles({
        width: "100%",
        maxHeight: "30rem",
        overflowY: "auto"
      });

      activityDataViewList.addListener("itemClick", (e) => {
        const d = e.getData();
        if (d && d.item && typeof d.item.getModel === "function") {
          const noteObj = d.item.getModel();
          if (noteObj && noteObj.rangeId) {
            openRangeDetailPage(noteObj.rangeId);
          }
        }
      });

      activityPanel.add(activityHeaderRow);
      activityPanel.add(activityDataViewList);

      dashboardView.add(dashboardTopGrid);
      dashboardView.add(activityPanel);

      /* =====================================================================
       * 9. SUBVIEW B: ALL RANGES VIEW (Breadcrumbs + Search + Favorites + 30 Ranges)
       * =================================================================== */
      const allRangesView = new ville.ui.layout.VStack("stretch");
      allRangesView.setGap("md");
      allRangesView.exclude();

      const rangesToolbar = new ville.ui.core.Box("div");
      rangesToolbar.addClass("wtx-ranges-toolbar");

      const rangesSearchLeft = new ville.ui.layout.HGroup();
      rangesSearchLeft.setGap("sm");
      rangesSearchLeft.setStyles({ flex: "1 1 22rem", alignItems: "center", flexWrap: "wrap" });

      const searchRangesInput = new ville.ui.form.TextField("");
      searchRangesInput.setName("search-ranges");
      searchRangesInput.setAutoComplete("off");
      searchRangesInput.setPlaceholder(
        "Search all 30 West Texas ranges by name, peak, county, geology, or wildlife..."
      );
      searchRangesInput.setStyles({ minWidth: "18rem", flex: "1 1 18rem" });

      const btnFavoritesFilter = new ville.ui.form.ToggleButton("♥ Favorites", "CHECK");
      btnFavoritesFilter.setSize("sm");

      const btnVisitedFilter = new ville.ui.form.ToggleButton("✓ Visited", "CHECK");
      btnVisitedFilter.setSize("sm");

      const btnClearRangesSearch = new ville.ui.form.Button("Reset", "CLOSE");
      btnClearRangesSearch.setSize("sm");
      btnClearRangesSearch.setVariant("subtle");

      rangesSearchLeft.add(searchRangesInput);
      rangesSearchLeft.add(btnFavoritesFilter);
      rangesSearchLeft.add(btnVisitedFilter);
      rangesSearchLeft.add(btnClearRangesSearch);

      const rangesCountLabel = new ville.ui.basic.Label("Showing 30 of 30 Ranges");
      rangesCountLabel.setStyles({
        fontSize: "0.82rem",
        color: "var(--wtx-text-secondary)",
        fontWeight: "500"
      });

      rangesToolbar.add(rangesSearchLeft);
      rangesToolbar.add(rangesCountLabel);

      const rangesGrid = new ville.ui.core.Box("div");
      rangesGrid.addClass("wtx-ranges-grid");

      allRangesView.add(rangesToolbar);
      allRangesView.add(rangesGrid);

      const markRangeVisited = (rangeId) => {
        if (!rangeId) return;
        if (!visitedIds.includes(rangeId)) {
          visitedIds.push(rangeId);
          writeJsonStorage(STORAGE_KEYS.VISITED, visitedIds);
        }
      };

      const toggleRangeVisited = (rangeId) => {
        const idx = visitedIds.indexOf(rangeId);
        if (idx >= 0) {
          visitedIds.splice(idx, 1);
        } else {
          visitedIds.push(rangeId);
        }
        writeJsonStorage(STORAGE_KEYS.VISITED, visitedIds);
        refreshDashboardUI();
        refreshAllRangesUI();
      };

      const toggleRangeHearted = (rangeId) => {
        const idx = heartedIds.indexOf(rangeId);
        if (idx >= 0) {
          heartedIds.splice(idx, 1);
        } else {
          heartedIds.push(rangeId);
        }
        writeJsonStorage(STORAGE_KEYS.HEARTED, heartedIds);
        refreshDashboardUI();
        refreshAllRangesUI();
        if (activeWorkspaceSubView === "range-detail" && activeDetailRangeId === rangeId) {
          syncRangeDetailHeartButton();
        }
      };

      /* =====================================================================
       * 10. SUBVIEW C: RANGE DETAIL PAGE (Attached Screenshot — View-Only Header
       *     + 80% Complete Range Data on Left / 20% Fixed-Width Notes on Right)
       * =================================================================== */
      const rangeDetailView = new ville.ui.core.Box("div");
      rangeDetailView.addClass("wtx-detail-view");
      rangeDetailView.exclude();

      // Hero Header Row: Avatar Badge + Range Name + Heart ToggleButton (View-Only: No Edit/Delete buttons)
      const detailHero = new ville.ui.core.Box("div");
      detailHero.addClass("wtx-detail-hero");

      const detailHeroLeft = new ville.ui.core.Box("div");
      detailHeroLeft.addClass("wtx-detail-hero-left");

      const detailAvatar = new ville.ui.basic.Label("GM");
      detailAvatar.addClass("wtx-detail-avatar");

      const detailTitleStack = new ville.ui.core.Box("div");
      detailTitleStack.addClass("wtx-detail-title-stack");

      const detailTitleRow = new ville.ui.core.Box("div");
      detailTitleRow.addClass("wtx-detail-title-row");

      const detailRangeTitle = new ville.ui.typography.Title(2, "Guadalupe Mountains");
      detailRangeTitle.setStyles({ fontSize: "1.55rem", fontWeight: "700", margin: "0" });

      // Heart as a ToggleButton right next to the Range Name
      const detailHeartToggle = new ville.ui.form.ToggleButton("♡");
      detailHeartToggle.addClass("wtx-detail-heart-btn");
      detailHeartToggle.setSize("xs");
      detailHeartToggle.setToolTipText("Heart / unheart this mountain range");

      let syncingDetailHeart = false;
      const syncRangeDetailHeartButton = () => {
        const isHearted = heartedIds.includes(activeDetailRangeId);
        syncingDetailHeart = true;
        detailHeartToggle.setValue(isHearted);
        detailHeartToggle.setLabel(isHearted ? "♥" : "♡");
        syncingDetailHeart = false;
      };

      detailHeartToggle.addListener("changeValue", (e) => {
        if (syncingDetailHeart) return;
        const wantHeart = Boolean(e.getData());
        const currentlyHearted = heartedIds.includes(activeDetailRangeId);
        if (wantHeart !== currentlyHearted) {
          toggleRangeHearted(activeDetailRangeId);
        }
        detailHeartToggle.setLabel(wantHeart ? "♥" : "♡");
      });

      detailTitleRow.add(detailRangeTitle);
      detailTitleRow.add(detailHeartToggle);

      const detailSubtitlePill = new ville.ui.basic.Label("");
      detailSubtitlePill.addClass("wtx-detail-sub-pill");

      detailTitleStack.add(detailTitleRow);
      detailTitleStack.add(detailSubtitlePill);

      detailHeroLeft.add(detailAvatar);
      detailHeroLeft.add(detailTitleStack);

      // View-only header: No Edit or Delete buttons (per user instructions)
      detailHero.add(detailHeroLeft);

      // 80% / 20% Side-by-Side Split Container
      const detailSplit = new ville.ui.core.Box("div");
      detailSplit.addClass("wtx-detail-split");

      // Left (~80%) Card: All Available Data for the Range
      const detailDataCard = new ville.ui.core.Box("section");
      detailDataCard.addClass("wtx-detail-data-card");

      // Right (~20% Fixed-Width) Card: Notes composer + Notes list for this range
      const detailNotesCard = new ville.ui.core.Box("aside");
      detailNotesCard.addClass("wtx-detail-notes-card");

      const notesHeaderStack = new ville.ui.layout.VStack("flex-start");
      notesHeaderStack.setGap("xs");
      const notesCardTitle = new ville.ui.typography.Title(4, "Notes");
      notesCardTitle.setStyles({ fontSize: "1.02rem", fontWeight: "600", margin: "0" });
      const notesCardSub = new ville.ui.typography.Text(
        "Add and view notes for this range"
      );
      notesCardSub.setStyles({ fontSize: "0.78rem", color: "var(--wtx-text-secondary)" });
      notesHeaderStack.add(notesCardTitle);
      notesHeaderStack.add(notesCardSub);

      const detailNoteInput = new ville.ui.form.TextArea();
      detailNoteInput.setPlaceholder("Add a note...");
      detailNoteInput.setRows(4);

      const btnDetailAddNote = new ville.ui.form.Button("Add Note");
      btnDetailAddNote.setVariant("filled");
      btnDetailAddNote.setSize("sm");
      btnDetailAddNote.setStyles({ alignSelf: "flex-start" });

      const detailNotesListBox = new ville.ui.core.Box("div");
      detailNotesListBox.addClass("wtx-detail-notes-list");

      const refreshDetailNotesList = () => {
        detailNotesListBox.removeAll();
        const rangeNotes = activityNotes.filter((n) => n.rangeId === activeDetailRangeId);
        if (rangeNotes.length === 0) {
          const emptyNoteLabel = new ville.ui.basic.Label("No notes yet.");
          emptyNoteLabel.setStyles({
            fontSize: "0.82rem",
            color: "var(--wtx-text-muted)"
          });
          detailNotesListBox.add(emptyNoteLabel);
          return;
        }

        for (const note of rangeNotes) {
          const noteItem = new ville.ui.core.Box("div");
          noteItem.addClass("wtx-detail-note-item");

          const metaRow = new ville.ui.core.Box("div");
          metaRow.addClass("wtx-detail-note-meta");
          const authorLbl = new ville.ui.basic.Label(note.authorName || userProfile.name);
          authorLbl.setStyles({ fontWeight: "600", color: "var(--wtx-text-secondary)" });
          const dateLbl = new ville.ui.basic.Label(note.date || "11/30/2026");
          metaRow.add(authorLbl);
          metaRow.add(dateLbl);

          const bodyLbl = new ville.ui.typography.Text(note.text || "");
          bodyLbl.addClass("wtx-detail-note-body");

          noteItem.add(metaRow);
          noteItem.add(bodyLbl);
          detailNotesListBox.add(noteItem);
        }
      };

      btnDetailAddNote.addListener("execute", () => {
        const text = (detailNoteInput.getValue() || "").trim();
        if (!text) return;
        const rangeObj =
          allRanges.find((r) => r.id === activeDetailRangeId) || allRanges[0];
        const now = new Date();
        const dateStr = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
        const newNote = {
          id: `note-${Date.now()}`,
          rangeId: rangeObj ? rangeObj.id : activeDetailRangeId,
          rangeName: rangeObj ? rangeObj.name : "West Texas Range",
          authorName: userProfile.name,
          date: dateStr,
          text
        };
        activityNotes.unshift(newNote);
        writeJsonStorage(STORAGE_KEYS.NOTES, activityNotes);
        detailNoteInput.setValue("");
        refreshDetailNotesList();
        refreshDashboardUI();
        refreshAllRangesUI();
      });

      detailNotesCard.add(notesHeaderStack);
      detailNotesCard.add(detailNoteInput);
      detailNotesCard.add(btnDetailAddNote);
      detailNotesCard.add(detailNotesListBox);

      detailSplit.add(detailDataCard);
      detailSplit.add(detailNotesCard);

      rangeDetailView.add(detailHero);
      rangeDetailView.add(detailSplit);

      const makeKvItem = (label, value) => {
        const item = new ville.ui.core.Box("div");
        item.addClass("wtx-detail-kv-item");
        const l = new ville.ui.basic.Label(label);
        l.addClass("wtx-detail-kv-label");
        const v = new ville.ui.basic.Label(String(value ?? "—"));
        v.addClass("wtx-detail-kv-value");
        item.add(l);
        item.add(v);
        return item;
      };

      const makeBadgeSection = (heading, itemsArray, emptyText) => {
        const sec = new ville.ui.core.Box("div");
        sec.addClass("wtx-detail-section");
        const title = new ville.ui.basic.Label(heading);
        title.addClass("wtx-detail-section-title");
        sec.add(title);

        const row = new ville.ui.core.Box("div");
        row.addClass("wtx-range-meta-badges");
        if (Array.isArray(itemsArray) && itemsArray.length > 0) {
          for (const val of itemsArray) {
            const tag = new ville.ui.basic.Label(String(val));
            tag.addClass("wtx-meta-tag");
            row.add(tag);
          }
        } else {
          const noneLbl = new ville.ui.basic.Label(emptyText || "None listed");
          noneLbl.addClass("wtx-detail-prose");
          row.add(noneLbl);
        }
        sec.add(row);
        return sec;
      };

      const makeProseSection = (heading, textContent) => {
        const sec = new ville.ui.core.Box("div");
        sec.addClass("wtx-detail-section");
        const title = new ville.ui.basic.Label(heading);
        title.addClass("wtx-detail-section-title");
        const body = new ville.ui.typography.Text(String(textContent || "—"));
        body.addClass("wtx-detail-prose");
        sec.add(title);
        sec.add(body);
        return sec;
      };

      const populateRangeDetailView = (rangeId) => {
        const range =
          allRanges.find((r) => r.id === rangeId) ||
          allRanges.find((r) => r.name === rangeId) ||
          allRanges[0];
        if (!range) return;

        activeDetailRangeId = range.id;
        // Automatically mark range as visited in localStorage when user inspects its Detail screen
        markRangeVisited(range.id);

        detailAvatar.setValue(computeRangeInitials(range.name));
        detailRangeTitle.setText(range.name);
        syncRangeDetailHeartButton();

        const peak = range.highest_peak || {};
        const peakSummary = peak.name
          ? `⛰ ${peak.name} (${(peak.elevation_ft || 0).toLocaleString()} ft / ${(peak.elevation_m || 0).toLocaleString()} m) · ${(range.counties || []).join(", ")} County`
          : `${(range.counties || []).join(", ")} County`;
        detailSubtitlePill.setValue(peakSummary);

        // Rebuild Left (~80%) Card with ALL available data from west_texas_mountain_ranges_v4.json
        detailDataCard.removeAll();

        const dataCardHeading = new ville.ui.typography.Title(
          4,
          "Range Information & Complete Field Data"
        );
        dataCardHeading.setStyles({ fontSize: "1.02rem", fontWeight: "600", margin: "0" });
        detailDataCard.add(dataCardHeading);

        // Summary Paragraph
        const summaryProse = new ville.ui.typography.Text(range.summary || "");
        summaryProse.addClass("wtx-detail-prose");
        detailDataCard.add(summaryProse);

        // Key-Value Metadata Grid (All primary fields)
        const kvGrid = new ville.ui.core.Box("div");
        kvGrid.addClass("wtx-detail-kv-grid");

        kvGrid.add(makeKvItem("Range Identifier", range.id));
        kvGrid.add(makeKvItem("Highest Peak", peak.name || "—"));
        kvGrid.add(
          makeKvItem(
            "Peak Elevation",
            peak.elevation_ft
              ? `${peak.elevation_ft.toLocaleString()} ft (${(peak.elevation_m || 0).toLocaleString()} m)`
              : "—"
          )
        );
        kvGrid.add(
          makeKvItem(
            "Summit Coordinates",
            peak.lat !== undefined && peak.lon !== undefined
              ? `${peak.lat}° N, ${peak.lon}° W`
              : "—"
          )
        );
        kvGrid.add(makeKvItem("Counties", (range.counties || []).join(", ") || "—"));
        kvGrid.add(makeKvItem("Nearest Towns", (range.nearest_towns || []).join(", ") || "—"));
        kvGrid.add(makeKvItem("Public Access", range.public_access || "—"));
        kvGrid.add(
          makeKvItem(
            "Protected Areas",
            Array.isArray(range.protected_areas) && range.protected_areas.length > 0
              ? range.protected_areas.join(", ")
              : "None (Private Ranchland / Unprotected)"
          )
        );

        detailDataCard.add(kvGrid);

        // Notable Secondary Peaks
        detailDataCard.add(
          makeBadgeSection(
            "Notable Secondary Peaks",
            range.notable_secondary_peaks,
            "No secondary peaks listed"
          )
        );

        // Geology
        detailDataCard.add(makeProseSection("Geology & Tectonic Structure", range.geology));

        // Ecological Zones
        detailDataCard.add(
          makeBadgeSection("Ecological Zones", range.ecological_zones, "Chihuahuan Desert")
        );

        // Notable Wildlife
        detailDataCard.add(
          makeBadgeSection("Notable Wildlife", range.notable_wildlife, "Trans-Pecos Desert Fauna")
        );

        // Historical Notes
        detailDataCard.add(
          makeProseSection("Historical & Cultural Notes", range.historical_notes)
        );

        // Populate Right (~20%) Notes Column
        detailNoteInput.setValue("");
        refreshDetailNotesList();
      };

      const openRangeDetailPage = (rangeId) => {
        populateRangeDetailView(rangeId);
        navigateWorkspace("range-detail");
      };

      /* =====================================================================
       * 11. POPULATE ALL RANGES GRID (Cards link directly to Range Detail Page)
       * =================================================================== */
      const refreshAllRangesUI = () => {
        rangesGrid.removeAll();

        const query = (searchRangesInput.getValue() || "").trim().toLowerCase();
        const onlyFavs = Boolean(btnFavoritesFilter.getValue());
        const onlyVisited = Boolean(btnVisitedFilter.getValue());
        const visitedSet = new Set(visitedIds);
        const heartedSet = new Set(heartedIds);

        const filtered = allRanges.filter((r) => {
          if (onlyFavs && !heartedSet.has(r.id)) return false;
          if (onlyVisited && !visitedSet.has(r.id)) return false;
          if (!query) return true;
          const haystack = [
            r.name,
            r.highest_peak && r.highest_peak.name,
            r.highest_peak && r.highest_peak.elevation_ft,
            ...(r.counties || []),
            ...(r.nearest_towns || []),
            r.geology,
            r.summary,
            ...(r.ecological_zones || []),
            ...(r.notable_wildlife || []),
            r.public_access
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(query);
        });

        rangesCountLabel.setValue(
          `Showing ${filtered.length} of ${allRanges.length} Ranges${onlyFavs ? " (♥ Favorites)" : ""}`
        );

        if (filtered.length === 0) {
          const emptyCard = new ville.ui.core.Box("div");
          emptyCard.addClass("wtx-stat-card");
          emptyCard.add(
            new ville.ui.typography.Text(
              onlyFavs
                ? "No hearted ranges match your filter yet. Click '♥ Heart' on any range card or detail page to save it to Favorites!"
                : `No mountain ranges matched "${searchRangesInput.getValue()}".`
            )
          );
          rangesGrid.add(emptyCard);
          return;
        }

        for (const range of filtered) {
          const isVisited = visitedSet.has(range.id);
          const isHearted = heartedSet.has(range.id);
          const noteCountForRange = activityNotes.filter((n) => n.rangeId === range.id).length;

          const card = new ville.ui.core.Box("article");
          card.addClass("wtx-range-card");
          card.getContentElement().setAttribute("data-hearted", isHearted ? "true" : "false");

          const cardTop = new ville.ui.layout.VStack("stretch");
          cardTop.setGap("xs");

          const headerRow = new ville.ui.core.Box("div");
          headerRow.addClass("wtx-range-card-header");

          const titleBlock = new ville.ui.layout.VStack("flex-start");
          titleBlock.setGap("xs");

          const rangeNameTitle = new ville.ui.typography.Title(4, range.name);
          rangeNameTitle.addClass("wtx-range-title-link");
          rangeNameTitle.setStyles({ fontSize: "1.02rem", fontWeight: "600", margin: "0" });
          rangeNameTitle.getContentElement().addListener("click", () => {
            openRangeDetailPage(range.id);
          });

          const peakText = range.highest_peak
            ? `Peak: ${range.highest_peak.name} · ${range.highest_peak.elevation_ft.toLocaleString()} ft (${range.highest_peak.elevation_m.toLocaleString()} m)`
            : "Trans-Pecos Range";
          const peakLabel = new ville.ui.basic.Label(peakText);
          peakLabel.setStyles({
            fontSize: "0.8rem",
            color: "var(--wtx-accent)",
            fontWeight: "600"
          });

          titleBlock.add(rangeNameTitle);
          titleBlock.add(peakLabel);

          const btnHeart = new ville.ui.form.Button(isHearted ? "♥ Hearted" : "♡ Heart");
          btnHeart.setSize("xs");
          btnHeart.setVariant(isHearted ? "filled" : "default");
          btnHeart.addListener("execute", () => toggleRangeHearted(range.id));

          headerRow.add(titleBlock);
          headerRow.add(btnHeart);

          const metaRow = new ville.ui.core.Box("div");
          metaRow.addClass("wtx-range-meta-badges");

          const countyTag = new ville.ui.basic.Label(
            `Counties: ${(range.counties || []).join(", ")}`
          );
          countyTag.addClass("wtx-meta-tag");

          const townTag = new ville.ui.basic.Label(
            `Near: ${(range.nearest_towns || []).slice(0, 2).join(", ")}`
          );
          townTag.addClass("wtx-meta-tag");

          metaRow.add(countyTag);
          metaRow.add(townTag);

          const summaryText = new ville.ui.typography.Text(range.summary || "");
          summaryText.setStyles({
            fontSize: "0.82rem",
            color: "var(--wtx-text-secondary)",
            lineHeight: "1.45"
          });

          cardTop.add(headerRow);
          cardTop.add(metaRow);
          cardTop.add(summaryText);

          const actionRow = new ville.ui.core.Box("div");
          actionRow.addClass("wtx-range-card-actions");

          const btnVisited = new ville.ui.form.Button(
            isVisited ? "✓ Visited" : "Mark Visited"
          );
          btnVisited.setSize("xs");
          btnVisited.setVariant(isVisited ? "filled" : "default");
          btnVisited.addListener("execute", () => toggleRangeVisited(range.id));

          const btnViewDetails = new ville.ui.form.Button(
            noteCountForRange > 0
              ? `View Details (${noteCountForRange} note${noteCountForRange > 1 ? "s" : ""}) →`
              : "View Details →"
          );
          btnViewDetails.setSize("xs");
          btnViewDetails.setVariant("subtle");
          btnViewDetails.addListener("execute", () => openRangeDetailPage(range.id));

          actionRow.add(btnVisited);
          actionRow.add(btnViewDetails);

          card.add(cardTop);
          card.add(actionRow);
          rangesGrid.add(card);
        }

        queueMicrotask(() => {
          const domEl = rangesGrid.getContentElement().getDomElement();
          if (domEl) {
            ville.ui.core.MDataView.applyCssHighlight(
              domEl,
              searchRangesInput.getValue() || ""
            );
          }
        });
      };

      searchRangesInput.addListener("input", () => refreshAllRangesUI());
      btnFavoritesFilter.addListener("changeValue", () => refreshAllRangesUI());
      btnVisitedFilter.addListener("changeValue", () => refreshAllRangesUI());
      btnClearRangesSearch.addListener("execute", () => {
        searchRangesInput.setValue("");
        btnFavoritesFilter.setValue(false);
        btnVisitedFilter.setValue(false);
        refreshAllRangesUI();
      });

      /* =====================================================================
       * 12. SUBVIEW D: SETTINGS PAGE (Left Vertical TabView: Profile & Appearance)
       *     + TWO-DIALOG DELETE ACCOUNT WORKFLOW WITH 5-SECOND PROGRESS BAR
       * =================================================================== */
      const settingsView = new ville.ui.core.Box("div");
      settingsView.addClass("wtx-settings-container");
      settingsView.exclude();

      const settingsHeaderStack = new ville.ui.layout.VStack("flex-start");
      settingsHeaderStack.setGap("xs");
      const settingsMainTitle = new ville.ui.typography.Title(2, "Settings");
      settingsMainTitle.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });
      const settingsMainSub = new ville.ui.typography.Text(
        "Manage your profile and account settings"
      );
      settingsMainSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.875rem" });
      settingsHeaderStack.add(settingsMainTitle);
      settingsHeaderStack.add(settingsMainSub);

      // --- Dialog 1: Delete Account Warning + "Delete my account" TextField + 5s ProgressBar ---
      const deleteWarnDialog = new ville.ui.overlay.Modal("Delete Account Confirmation");
      const deleteWarnStack = new ville.ui.core.Box("div");
      deleteWarnStack.addClass("wtx-delete-dialog-stack");

      const deleteWarnBanner = new ville.ui.typography.Text(
        "Warning: You are about to permanently delete your account and erase your visited ranges, hearted favorites, and field notes."
      );
      deleteWarnBanner.setStyles({
        color: "#f87171",
        fontSize: "0.88rem",
        fontWeight: "500",
        lineHeight: "1.5"
      });

      const deletePhrasePrompt = new ville.ui.basic.Label(
        'To confirm, type the phrase "Delete my account" below:'
      );
      deletePhrasePrompt.setStyles({ fontSize: "0.85rem", fontWeight: "500" });

      const deletePhraseInput = new ville.ui.form.TextField("");
      deletePhraseInput.setPlaceholder("Delete my account");
      deletePhraseInput.setAutoComplete("off");

      // 5-Second ProgressBar Container (hidden until phrase "Delete my account" is entered)
      const deleteProgressBox = new ville.ui.core.Box("div");
      deleteProgressBox.addClass("wtx-progress-box");
      deleteProgressBox.exclude();

      const deleteProgressLabel = new ville.ui.basic.Label(
        "Deleting account and purging local records... 0% (5.0s)"
      );
      deleteProgressLabel.setStyles({
        fontSize: "0.8rem",
        fontWeight: "500",
        color: "var(--wtx-text-secondary)"
      });

      const deleteProgressBar = new ville.ui.indicator.ProgressBar(0, 100);
      deleteProgressBar.setSize("md");
      deleteProgressBar.setStyles({ width: "100%" });

      deleteProgressBox.add(deleteProgressLabel);
      deleteProgressBox.add(deleteProgressBar);

      const deleteDialogBtnRow = new ville.ui.layout.HGroup("flex-end");
      deleteDialogBtnRow.setGap("xs");

      const btnCancelDeleteDialog = new ville.ui.form.Button("Cancel", "CLOSE");
      btnCancelDeleteDialog.setVariant("default");
      btnCancelDeleteDialog.setSize("sm");

      const btnConfirmDeleteDialog = new ville.ui.form.Button("Delete my account");
      btnConfirmDeleteDialog.setSize("sm");
      btnConfirmDeleteDialog.setEnabled(false);
      btnConfirmDeleteDialog.setStyles({
        backgroundColor: "var(--wtx-danger-btn)",
        color: "#ffffff",
        border: "none"
      });

      deleteDialogBtnRow.add(btnCancelDeleteDialog);
      deleteDialogBtnRow.add(btnConfirmDeleteDialog);

      deleteWarnStack.add(deleteWarnBanner);
      deleteWarnStack.add(deletePhrasePrompt);
      deleteWarnStack.add(deletePhraseInput);
      deleteWarnStack.add(deleteProgressBox);
      deleteWarnStack.add(deleteDialogBtnRow);
      deleteWarnDialog.add(deleteWarnStack);

      // --- Dialog 2: Account Deleted Notification & Redirect to Welcome Page ---
      const accountDeletedDialog = new ville.ui.overlay.Modal("Account Deleted");
      const accountDeletedStack = new ville.ui.core.Box("div");
      accountDeletedStack.addClass("wtx-delete-dialog-stack");

      const accountDeletedMsg = new ville.ui.typography.Text(
        "Your account has been deleted, and now directing you to the Welcome page"
      );
      accountDeletedMsg.setStyles({
        fontSize: "0.95rem",
        fontWeight: "500",
        lineHeight: "1.5"
      });

      const btnGoWelcomeNow = new ville.ui.form.Button("Continue to Welcome Page →");
      btnGoWelcomeNow.setVariant("filled");
      btnGoWelcomeNow.setSize("sm");
      btnGoWelcomeNow.setStyles({ alignSelf: "flex-end" });

      accountDeletedStack.add(accountDeletedMsg);
      accountDeletedStack.add(btnGoWelcomeNow);
      accountDeletedDialog.add(accountDeletedStack);

      let deleteTimerId = null;
      let redirectTimerId = null;
      let isDeletingInProgress = false;

      const finalizeAccountDeletionAndRedirect = () => {
        if (redirectTimerId) {
          clearTimeout(redirectTimerId);
          redirectTimerId = null;
        }
        accountDeletedDialog.close("redirected");
        switchTopScreen("welcome");
      };

      btnGoWelcomeNow.addListener("execute", () => {
        finalizeAccountDeletionAndRedirect();
      });

      const startFiveSecondDeleteProgress = () => {
        if (isDeletingInProgress) return;
        isDeletingInProgress = true;
        deletePhraseInput.setEnabled(false);
        btnConfirmDeleteDialog.setEnabled(false);
        btnCancelDeleteDialog.setEnabled(false);
        deleteProgressBar.setValue(0);
        deleteProgressLabel.setValue(
          "Deleting account and purging local records... 0% (5.0s remaining)"
        );
        deleteProgressBox.show();

        const durationMs = 5000;
        const intervalMs = 50;
        const startTime = Date.now();

        deleteTimerId = setInterval(() => {
          const elapsed = Date.now() - startTime;
          const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
          const remainingSec = Math.max(0, ((durationMs - elapsed) / 1000)).toFixed(1);
          deleteProgressBar.setValue(pct);
          deleteProgressLabel.setValue(
            `Deleting account and purging local records... ${pct}% (${remainingSec}s remaining)`
          );

          if (elapsed >= durationMs) {
            clearInterval(deleteTimerId);
            deleteTimerId = null;
            isDeletingInProgress = false;

            // Reset account data in localStorage
            visitedIds = [];
            heartedIds = [];
            activityNotes = defaultSeedNotes.slice();
            userProfile = {
              name: "West Texas Mountains Enthusiast",
              email: "wtxmnts@villeui.com",
              initials: "WE"
            };
            writeJsonStorage(STORAGE_KEYS.VISITED, visitedIds);
            writeJsonStorage(STORAGE_KEYS.HEARTED, heartedIds);
            writeJsonStorage(STORAGE_KEYS.NOTES, activityNotes);
            writeJsonStorage(STORAGE_KEYS.USER, userProfile);
            syncUserIdentityUI();
            refreshDashboardUI();
            refreshAllRangesUI();

            // Close first dialog and open second dialog
            deleteWarnDialog.close("deleted");
            accountDeletedDialog.open();

            // Automatically direct user back to Welcome page after showing the second dialog
            redirectTimerId = setTimeout(() => {
              finalizeAccountDeletionAndRedirect();
            }, 2200);
          }
        }, intervalMs);
      };

      deletePhraseInput.addListener("input", () => {
        const val = (deletePhraseInput.getValue() || "").trim();
        const matches = val === "Delete my account";
        btnConfirmDeleteDialog.setEnabled(matches);
        if (matches && !isDeletingInProgress) {
          startFiveSecondDeleteProgress();
        }
      });

      btnConfirmDeleteDialog.addListener("execute", () => {
        const val = (deletePhraseInput.getValue() || "").trim();
        if (val === "Delete my account") {
          startFiveSecondDeleteProgress();
        }
      });

      btnCancelDeleteDialog.addListener("execute", () => {
        if (deleteTimerId) {
          clearInterval(deleteTimerId);
          deleteTimerId = null;
        }
        isDeletingInProgress = false;
        deleteWarnDialog.close("cancel");
      });

      // Left Vertical TabView ("left") with ONLY Profile and Appearance tabs (Screenshots 7 & 8)
      const settingsTabView = new ville.ui.tabview.TabView("left");
      settingsTabView.setUseViewTransition(true);
      settingsTabView.setStyles({ width: "100%", minHeight: "24rem" });

      // Tab 1: Profile (Screenshot 7)
      const tabProfile = new ville.ui.tabview.Page("Profile");
      tabProfile.setLayout(new ville.ui.layout.VBox(14));

      const profileTitle = new ville.ui.typography.Title(4, "Profile");
      profileTitle.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
      const profileSub = new ville.ui.typography.Text(
        "Update your name and email address"
      );
      profileSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

      const profileNameGroup = new ville.ui.core.Box("div");
      profileNameGroup.addClass("wtx-field-group");
      const profileNameLabel = new ville.ui.basic.Label("Name");
      profileNameLabel.setStyles({ fontSize: "0.85rem", fontWeight: "500" });
      const profileNameInput = new ville.ui.form.TextField(userProfile.name);
      profileNameGroup.add(profileNameLabel);
      profileNameGroup.add(profileNameInput);

      const profileEmailGroup = new ville.ui.core.Box("div");
      profileEmailGroup.addClass("wtx-field-group");
      const profileEmailLabel = new ville.ui.basic.Label("Email address");
      profileEmailLabel.setStyles({ fontSize: "0.85rem", fontWeight: "500" });
      const profileEmailInput = new ville.ui.form.TextField(userProfile.email);
      profileEmailGroup.add(profileEmailLabel);
      profileEmailGroup.add(profileEmailInput);

      const profileSaveRow = new ville.ui.layout.HGroup();
      profileSaveRow.setGap("sm");
      profileSaveRow.setStyles({ alignItems: "center" });

      const btnSaveProfile = new ville.ui.form.Button("Save");
      btnSaveProfile.setVariant("filled");
      btnSaveProfile.setSize("sm");

      const profileSavedFeedback = new ville.ui.basic.Label("");
      profileSavedFeedback.setStyles({
        fontSize: "0.8rem",
        color: "var(--wtx-accent)"
      });

      btnSaveProfile.addListener("execute", () => {
        const nextName =
          (profileNameInput.getValue() || "").trim() || "West Texas Mountains Enthusiast";
        const nextEmail =
          (profileEmailInput.getValue() || "").trim() || "wtxmnts@villeui.com";
        userProfile = {
          name: nextName,
          email: nextEmail,
          initials: computeInitials(nextName)
        };
        writeJsonStorage(STORAGE_KEYS.USER, userProfile);
        syncUserIdentityUI();
        profileSavedFeedback.setValue("Saved to localStorage.");
      });

      profileSaveRow.add(btnSaveProfile);
      profileSaveRow.add(profileSavedFeedback);

      // Delete Account Warning Box (Screenshot 7)
      const deleteSectionTitle = new ville.ui.typography.Title(4, "Delete account");
      deleteSectionTitle.setStyles({
        fontSize: "1rem",
        fontWeight: "600",
        margin: "1.25rem 0 0"
      });
      const deleteSectionSub = new ville.ui.typography.Text(
        "Delete your account and all of its resources"
      );
      deleteSectionSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

      const dangerCard = new ville.ui.core.Box("div");
      dangerCard.addClass("wtx-danger-zone");
      const dangerHeading = new ville.ui.basic.Label("Warning");
      dangerHeading.setStyles({ fontWeight: "600", fontSize: "0.9rem" });
      const dangerDesc = new ville.ui.basic.Label(
        "Please proceed with caution, this cannot be undone."
      );
      dangerDesc.setStyles({ fontSize: "0.82rem", color: "var(--wtx-text-secondary)" });

      const btnDeleteAccount = new ville.ui.form.Button("Delete account");
      btnDeleteAccount.setSize("sm");
      btnDeleteAccount.setStyles({
        backgroundColor: "var(--wtx-danger-btn)",
        color: "#ffffff",
        border: "none",
        alignSelf: "flex-start"
      });
      btnDeleteAccount.addListener("execute", () => {
        if (deleteTimerId) {
          clearInterval(deleteTimerId);
          deleteTimerId = null;
        }
        isDeletingInProgress = false;
        deletePhraseInput.setValue("");
        deletePhraseInput.setEnabled(true);
        btnConfirmDeleteDialog.setEnabled(false);
        btnCancelDeleteDialog.setEnabled(true);
        deleteProgressBar.setValue(0);
        deleteProgressBox.exclude();
        deleteWarnDialog.open();
      });

      dangerCard.add(dangerHeading);
      dangerCard.add(dangerDesc);
      dangerCard.add(btnDeleteAccount);

      tabProfile.add(profileTitle);
      tabProfile.add(profileSub);
      tabProfile.add(profileNameGroup);
      tabProfile.add(profileEmailGroup);
      tabProfile.add(profileSaveRow);
      tabProfile.add(deleteSectionTitle);
      tabProfile.add(deleteSectionSub);
      tabProfile.add(dangerCard);

      // Tab 2: Appearance (Screenshot 8 — Light | Dark | System segmented pill + 5-Theme Selector)
      const tabAppearance = new ville.ui.tabview.Page("Appearance");
      tabAppearance.setLayout(new ville.ui.layout.VBox(14));

      const appearanceTitle = new ville.ui.typography.Title(4, "Appearance settings");
      appearanceTitle.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
      const appearanceSub = new ville.ui.typography.Text(
        "Update the appearance settings for your account"
      );
      appearanceSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

      const segmentedBar = new ville.ui.core.Box("div");
      segmentedBar.addClass("wtx-segmented-group");

      const btnModeLight = new ville.ui.form.Button("☀ Light");
      btnModeLight.setSize("sm");
      const btnModeDark = new ville.ui.form.Button("☾ Dark");
      btnModeDark.setSize("sm");
      const btnModeSystem = new ville.ui.form.Button("🖥 System");
      btnModeSystem.setSize("sm");

      const syncAppearanceButtons = () => {
        btnModeLight.setVariant(appearanceMode === "light" ? "filled" : "subtle");
        btnModeDark.setVariant(appearanceMode === "dark" ? "filled" : "subtle");
        btnModeSystem.setVariant(appearanceMode === "system" ? "filled" : "subtle");
      };

      btnModeLight.addListener("execute", () => {
        applyAppearanceMode("light");
        syncAppearanceButtons();
      });
      btnModeDark.addListener("execute", () => {
        applyAppearanceMode("dark");
        syncAppearanceButtons();
      });
      btnModeSystem.addListener("execute", () => {
        applyAppearanceMode("system");
        syncAppearanceButtons();
      });
      syncAppearanceButtons();

      segmentedBar.add(btnModeLight);
      segmentedBar.add(btnModeDark);
      segmentedBar.add(btnModeSystem);

      const vendorThemeTitle = new ville.ui.typography.Title(4, "Ville UI CSS Theme Engine");
      vendorThemeTitle.setStyles({
        fontSize: "0.95rem",
        fontWeight: "600",
        margin: "1rem 0 0"
      });
      const vendorThemeSub = new ville.ui.typography.Text(
        "Switch live across all 5 Ville UI CSS theme architectures (saved to localStorage)"
      );
      vendorThemeSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.82rem" });

      const vendorSelectBox = new ville.ui.form.NativeSelect([
        {
          group: "Ville UI Main Themes",
          items: [
            { label: "Ville Default (Hero-Inspired Flagship)", value: "ville" },
            { label: "Microsoft Fluent 2 (with STRAT-EXC-01 Focus Line)", value: "fluent" },
            { label: "Mantine v8 Theme", value: "mantine" },
            { label: "Obsidian Theme", value: "obsidian" },
            { label: "shadcn/ui OKLCH Theme", value: "shadcn" }
          ]
        }
      ]);
      vendorSelectBox.setValue(getActiveVendor());
      vendorSelectBox.addListener("changeValue", (e) => {
        const nextVendor = e.getData();
        if (nextVendor) {
          this.setVendorTheme(nextVendor);
          try {
            window.localStorage.setItem(STORAGE_KEYS.VENDOR, nextVendor);
          } catch (_) {}
        }
      });

      tabAppearance.add(appearanceTitle);
      tabAppearance.add(appearanceSub);
      tabAppearance.add(segmentedBar);
      tabAppearance.add(vendorThemeTitle);
      tabAppearance.add(vendorThemeSub);
      tabAppearance.add(vendorSelectBox);

      settingsTabView.add(tabProfile);
      settingsTabView.add(tabAppearance);

      settingsTabView.addListener("changeSelection", () => {
        const sel = settingsTabView.getSelection();
        if (activeWorkspaceSubView === "settings" && sel && sel[0]) {
          const isAppearance = sel[0] === tabAppearance;
          bcCurrent.setValue(isAppearance ? "Appearance settings" : "Profile settings");
        }
      });

      settingsView.add(settingsHeaderStack);
      settingsView.add(settingsTabView);

      pageBody.add(dashboardView);
      pageBody.add(allRangesView);
      pageBody.add(rangeDetailView);
      pageBody.add(settingsView);

      /* =====================================================================
       * 13. REACTIVE UI SYNCHRONIZATION & NAVIGATION ROUTER
       * =================================================================== */
      const syncUserIdentityUI = () => {
        triggerAvatar.setValue(userProfile.initials || "WE");
        triggerName.setValue(userProfile.name);
        popoverAvatar.setValue(userProfile.initials || "WE");
        popoverName.setValue(userProfile.name);
        popoverEmail.setValue(userProfile.email);
        profileNameInput.setValue(userProfile.name);
        profileEmailInput.setValue(userProfile.email);
      };

      const refreshDashboardUI = () => {
        // 1. Ranges Visited Card
        cardVisitedMetric.setValue(`${visitedIds.length} / ${allRanges.length}`);
        cardVisitedPills.removeAll();
        const visitedRanges = allRanges.filter((r) => visitedIds.includes(r.id));
        if (visitedRanges.length === 0) {
          cardVisitedSub.setValue(
            "No ranges visited yet. Open Ranges -> All Ranges to inspect a range."
          );
        } else {
          cardVisitedSub.setValue(
            `${Math.round((visitedIds.length / allRanges.length) * 100)}% of West Texas Trans-Pecos ranges explored.`
          );
          for (const r of visitedRanges.slice(0, 5)) {
            const pill = new ville.ui.basic.Label(`✓ ${r.name}`);
            pill.addClass("wtx-range-pill");
            pill.getContentElement().addListener("click", () => {
              openRangeDetailPage(r.id);
            });
            cardVisitedPills.add(pill);
          }
        }

        // 2. Hearted Ranges Card
        cardHeartedMetric.setValue(String(heartedIds.length));
        cardHeartedPills.removeAll();
        const heartedRanges = allRanges.filter((r) => heartedIds.includes(r.id));
        if (heartedRanges.length === 0) {
          cardHeartedSub.setValue(
            "Heart your favorite West Texas ranges in All Ranges or on any Range Detail page."
          );
        } else {
          cardHeartedSub.setValue("Click any hearted range pill to open its Range Detail page.");
          for (const r of heartedRanges.slice(0, 5)) {
            const pill = new ville.ui.basic.Label(`♥ ${r.name}`);
            pill.addClass("wtx-range-pill");
            pill.getContentElement().addListener("click", () => {
              openRangeDetailPage(r.id);
            });
            cardHeartedPills.add(pill);
          }
        }

        // 3. Profile-Based Recommender Card (Requires >= 3 visited ranges)
        cardRecommendedActions.removeAll();
        if (visitedIds.length < 3) {
          const remaining = 3 - visitedIds.length;
          cardRecommendedMetric.setValue(`Visit ${remaining} More Range${remaining > 1 ? "s" : ""}`);
          cardRecommendedSub.setValue(
            `Visit at least 3 ranges (${visitedIds.length}/3 visited so far) to unlock a personalized recommendation matching your elevation, county, and geological profile.`
          );
          const btnExploreRanges = new ville.ui.form.Button("Explore All Ranges →");
          btnExploreRanges.setSize("xs");
          btnExploreRanges.setVariant("default");
          btnExploreRanges.addListener("execute", () => navigateWorkspace("all-ranges"));
          cardRecommendedActions.add(btnExploreRanges);
        } else {
          const rec = computeRecommendedRange();
          if (!rec) {
            cardRecommendedMetric.setValue("All 30 Ranges Visited!");
            cardRecommendedSub.setValue(
              "Incredible achievement — you have explored every Trans-Pecos mountain range in West Texas!"
            );
          } else {
            const r = rec.range;
            const elevText =
              r.highest_peak && r.highest_peak.elevation_ft
                ? `${r.highest_peak.elevation_ft.toLocaleString()} ft`
                : "";
            cardRecommendedMetric.setValue(r.name);
            cardRecommendedSub.setValue(
              `${r.highest_peak ? r.highest_peak.name + " (" + elevText + ") · " : ""}${rec.reasonText}`
            );

            const btnRecOpen = new ville.ui.form.Button("Open Range Details →");
            btnRecOpen.setSize("xs");
            btnRecOpen.setVariant("default");
            btnRecOpen.addListener("execute", () => openRangeDetailPage(r.id));

            cardRecommendedActions.add(btnRecOpen);
          }
        }

        // 4. Recent Activity MDataView List (Screenshot 9)
        const listEntries = activityNotes.map((note, idx) => ({
          label: `${note.authorName || userProfile.name} added a note on ${note.rangeName}   ·   ${note.date}`,
          value: note.id || `note-${idx}`,
          description: note.text,
          rangeId: note.rangeId,
          rangeName: note.rangeName
        }));
        activityDataViewList.setModel(new ville.data.Array(listEntries));
      };

      const navigateWorkspace = (subView, optionalSearchQuery) => {
        activeWorkspaceSubView = subView;
        setUserPopoverOpen(false);

        if (subView === "dashboard") {
          dashboardView.show();
          allRangesView.exclude();
          rangeDetailView.exclude();
          settingsView.exclude();
          bcRoot.exclude();
          bcSep1.exclude();
          bcMid.exclude();
          bcSep2.exclude();
          bcCurrent.setValue("Dashboard");
          navDashboardBtn.getContentElement().setAttribute("data-active", "true");
          rangesNavTree.resetSelection();
          refreshDashboardUI();
        } else if (subView === "all-ranges") {
          dashboardView.exclude();
          allRangesView.show();
          rangeDetailView.exclude();
          settingsView.exclude();
          bcRoot.show();
          bcSep1.show();
          bcMid.exclude();
          bcSep2.exclude();
          bcRoot.setValue("Ranges");
          bcCurrent.setValue("All Ranges");
          navDashboardBtn.getContentElement().setAttribute("data-active", "false");
          rangesNavTree.expandAll();
          if (typeof optionalSearchQuery === "string") {
            searchRangesInput.setValue(optionalSearchQuery);
          }
          refreshAllRangesUI();
        } else if (subView === "range-detail") {
          dashboardView.exclude();
          allRangesView.exclude();
          rangeDetailView.show();
          settingsView.exclude();
          const currentRange =
            allRanges.find((r) => r.id === activeDetailRangeId) || allRanges[0];
          bcRoot.show();
          bcSep1.show();
          bcMid.show();
          bcSep2.show();
          bcRoot.setValue("Ranges");
          bcMid.setValue("All Ranges");
          bcCurrent.setValue(currentRange ? currentRange.name : "Range Details");
          navDashboardBtn.getContentElement().setAttribute("data-active", "false");
          rangesNavTree.expandAll();
          refreshDashboardUI();
          refreshAllRangesUI();
        } else if (subView === "settings") {
          dashboardView.exclude();
          allRangesView.exclude();
          rangeDetailView.exclude();
          settingsView.show();
          bcRoot.exclude();
          bcSep1.exclude();
          bcMid.exclude();
          bcSep2.exclude();
          const sel = settingsTabView.getSelection();
          const isAppearance = sel && sel[0] === tabAppearance;
          bcCurrent.setValue(isAppearance ? "Appearance settings" : "Profile settings");
          navDashboardBtn.getContentElement().setAttribute("data-active", "false");
          rangesNavTree.resetSelection();
        }
      };

      // Boot IndexedDB and initialize views
      initIndexedDB().then((loadedRanges) => {
        topbarBadge.setValue(`IndexedDB: ${loadedRanges.length} Ranges Active`);
        refreshDashboardUI();
        refreshAllRangesUI();
      });

      // Start on the Welcome Page by default
      switchTopScreen("welcome");
    }
  }
});
