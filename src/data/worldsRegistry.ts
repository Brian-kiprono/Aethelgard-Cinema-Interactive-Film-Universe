import { WorldDefinitionSchema, type WorldDefinition } from '@/src/types/world';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_cinema_universe_1796374281060.jpg';

const INITIAL_WORLDS: WorldDefinition[] = [
  {
    id: 'lost-civilization',
    title: 'Sunken Sanctuary of Solara',
    subtitle: 'An unmapped limestone citadel emerging through highland mist.',
    genre: 'Archaeological Mystery',
    atmosphere: 'Golden Mist & Overgrown Stone',
    durationMinutes: 18,
    difficulty: 'Guided',
    description:
      'High above the cloud line of an uncharted basin, stepped limestone temples and carved basalt monoliths preserve the final astronomical calculations of a vanished solar civilization.',
    directorNote:
      'Composed around warm directional sun shafts, weathered travertine masonry, and resonant stone acoustics. Follow the causeway steles to unlock the upper sundial terrace and inner vault.',
    coverImage: '/src/assets/images/world_lost_civilization_1796374277429.jpg',
    accentColor: '#D49B4B',
    fogColor: '#2A2720',
    skyTopColor: '#2C3E4C',
    skyBottomColor: '#C99E66',
    weather: 'dust',
    spawnPosition: [0, 1.8, 28],
    spawnYaw: 0,
    introShot: {
      id: 'solara-intro',
      label: 'Establishing Valley Reveal',
      cameraPosition: [-16, 12, 38],
      lookAt: [0, 7, -6],
      durationSec: 4.8,
      fov: 45,
    },
    introNarration:
      'Expedition Log 01: Three centuries after the valley drained, the solar causeway of Solara still tracks the meridian.',
    published: true,
    featured: true,
    sortOrder: 1,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    chapters: [
      {
        number: 1,
        title: 'The Threshold Causeway',
        synopsis: 'Inspect the mossy outer obelisk to translate the temple alignment.',
        objective: 'Approach the Carved Threshold Stele along the stone approach.',
      },
      {
        number: 2,
        title: 'Meridian Sundial',
        synopsis: 'Ascend to the upper stone plaza and align the brass astrolabe.',
        objective: 'Activate the Solar Observatory Pedestal overlooking the sunken pool.',
      },
      {
        number: 3,
        title: 'Chronicle of the Eclipse',
        synopsis: 'Enter the unlocked sanctuary chamber to recover the obsidian tablet.',
        objective: 'Inspect the Inner Sanctum Altar beyond the temple threshold.',
      },
    ],
    storyNodes: [
      {
        id: 'solara-stele',
        chapterNumber: 1,
        title: 'Carved Threshold Stele',
        locationName: 'Southern Causeway',
        promptLabel: 'Inspect Stele',
        position: [0, 1.2, 16],
        interactionRadius: 4.2,
        unlocksZoneId: 'inner-sanctum',
        clueTitle: 'Meridian Alignment Inscription',
        clueSummary:
          'Deeply incised solstice markings align directly with the upper ziggurat portico, unlocking the sealed sanctuary archway.',
        recordingTitle: 'Dr. Elena Vance — Field Memo 04',
        speaker: 'Dr. Elena Vance, Lead Archaeologist',
        transcript:
          'The basalt glyphs are not ceremonial prayers—they are orbital ephemerides. As the capstone shadow crosses this stele, the counterweighted portico gate releases.',
        audioMood: 'ancient-chime',
        optional: false,
        cinematicShot: {
          id: 'solara-shot-1',
          label: 'Temple Staircase Reveal',
          cameraPosition: [9, 4.5, 20],
          lookAt: [0, 7.5, -10],
          durationSec: 4.5,
          fov: 42,
        },
      },
      {
        id: 'solara-astrolabe',
        chapterNumber: 2,
        title: 'Solar Observatory Pedestal',
        locationName: 'West Courtyard Terrace',
        promptLabel: 'Align Astrolabe',
        position: [-11, 2.0, 2],
        interactionRadius: 4.2,
        clueTitle: 'Concentric Brass Ring',
        clueSummary:
          'A corrosion-resistant bronze ring calibrated to an 18.6-year lunar standstill cycle sits atop the limestone plinth.',
        recordingTitle: 'Dr. Elena Vance — Acoustic Survey',
        speaker: 'Dr. Elena Vance, Lead Archaeologist',
        transcript:
          'Listen to the ring resonance as it locks into meridian north. The architects engineered the entire basin as a giant resonant chamber.',
        audioMood: 'ancient-chime',
        optional: false,
        cinematicShot: {
          id: 'solara-shot-2',
          label: 'Courtyard Sweep',
          cameraPosition: [-18, 9, 10],
          lookAt: [0, 3, -4],
          durationSec: 4.2,
          fov: 46,
        },
      },
      {
        id: 'solara-vault',
        chapterNumber: 3,
        title: 'Obsidian Archive Tablet',
        locationName: 'Inner Temple Sanctum',
        promptLabel: 'Examine Tablet',
        position: [0, 5.2, -13],
        interactionRadius: 4.5,
        requiredZoneId: 'inner-sanctum',
        clueTitle: 'The Solara Migration Record',
        clueSummary:
          'The civilization was not conquered; the tablet documents a deliberate ascent into the eastern ridges ahead of a century-long drought.',
        recordingTitle: 'Dr. Elena Vance — Final Entry',
        speaker: 'Dr. Elena Vance, Lead Archaeologist',
        transcript:
          'They sealed the sanctuary intentionally so future observers could read the climate warning etched in volcanic glass.',
        audioMood: 'ancient-chime',
        optional: false,
        cinematicShot: {
          id: 'solara-shot-3',
          label: 'Sanctum Panorama',
          cameraPosition: [0, 14, 14],
          lookAt: [0, 4, -14],
          durationSec: 5.0,
          fov: 40,
        },
      },
    ],
  },
  {
    id: 'last-city',
    title: 'Sector 9 — Meridian Rain',
    subtitle: 'A rain-swept concrete metropolis abandoned mid-evacuation.',
    genre: 'Sci-Fi Mystery',
    atmosphere: 'Twilight Rain & Wet Asphalt',
    durationMinutes: 20,
    difficulty: 'Guided',
    description:
      'Eighteen days after an unexplained acoustic blackout swept the coastal district, brutalist towers stand silent in relentless twilight rain while emergency relays still cycle in the dark.',
    directorNote:
      'Built around wet asphalt specular reflections, restrained amber hazard lighting, and environmental mystery. Discover the abandoned transit vehicle to unlock the subterranean relay room.',
    coverImage: '/src/assets/images/world_last_city_1796374278300.jpg',
    accentColor: '#E09A48',
    fogColor: '#131922',
    skyTopColor: '#0C1118',
    skyBottomColor: '#233040',
    weather: 'rain',
    spawnPosition: [0, 1.8, 30],
    spawnYaw: 0,
    introShot: {
      id: 'city-intro',
      label: 'Rainy Avenue Dolly',
      cameraPosition: [-8, 3.2, 36],
      lookAt: [0, 4, -8],
      durationSec: 5.0,
      fov: 44,
    },
    introNarration:
      'Sector 9 Perimeter: Rain falls through empty skybridges. Three blocks ahead, an abandoned vehicle hazard light cuts through the mist.',
    published: true,
    featured: true,
    sortOrder: 2,
    createdAt: '2026-11-05T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    chapters: [
      {
        number: 1,
        title: 'The Abandoned Vehicle',
        synopsis: 'Investigate the idling transit sedan with the flickering amber lamp.',
        objective: 'Open the driver door of the Abandoned Transit Vehicle on Meridian Ave.',
      },
      {
        number: 2,
        title: 'Substation Relay',
        synopsis: 'Access the newly unlocked underground shelter relay console.',
        objective: 'Activate the Shelter Relay Terminal inside the eastern concrete alcove.',
      },
      {
        number: 3,
        title: 'Skyline Overlook',
        synopsis: 'Climb the ramp to the elevated terrace to inspect the atmospheric array.',
        objective: 'Engage the Rooftop Observation Beacon above West Plaza.',
      },
    ],
    storyNodes: [
      {
        id: 'city-vehicle',
        chapterNumber: 1,
        title: 'Abandoned Transit Vehicle',
        locationName: 'Meridian Avenue',
        promptLabel: 'Open Vehicle Door',
        position: [-4.5, 1.0, 14],
        interactionRadius: 4.5,
        unlocksZoneId: 'relay-shelter',
        clueTitle: 'Dashboard Flight Recorder',
        clueSummary:
          'Inside the cabin, an emergency transceiver blinks with an access key that unlocks the Substation Relay Shelter across the street.',
        recordingTitle: 'Unit 414 — Intercepted Cabin Audio',
        speaker: 'Transit Officer Mara Lin',
        transcript:
          'All civilian corridors cleared at 21:14. Leaving my relay key active on the dash—whoever reaches Sector 9 next, check the substation terminal before the backup cells drain.',
        audioMood: 'rain-radio',
        optional: false,
        cinematicShot: {
          id: 'city-shot-1',
          label: 'Vehicle Cabin Reveal',
          cameraPosition: [-1.2, 2.1, 17.8],
          lookAt: [-4.6, 1.1, 13.5],
          durationSec: 4.5,
          fov: 38,
        },
      },
      {
        id: 'city-relay',
        chapterNumber: 2,
        title: 'Shelter Relay Terminal',
        locationName: 'Substation Room B',
        promptLabel: 'Play Relay Log',
        position: [13, 1.3, 1],
        interactionRadius: 4.2,
        requiredZoneId: 'relay-shelter',
        unlocksZoneId: 'skybridge-terrace',
        clueTitle: 'Acoustic Grid Telemetry',
        clueSummary:
          'The terminal log reveals the evacuation was triggered by a harmless harmonic resonance in the upper atmospheric collector—and unlocks the elevated terrace ramp.',
        recordingTitle: 'Chief Engineer Sato — Terminal Log',
        speaker: 'Kenji Sato, Grid Director',
        transcript:
          'Power rerouted to the rooftop observation deck. The city is intact; the silence was a preventive grid-wide shutdown.',
        audioMood: 'rain-radio',
        optional: false,
        cinematicShot: {
          id: 'city-shot-2',
          label: 'Substation Console Close-Up',
          cameraPosition: [9.5, 2.4, 5.5],
          lookAt: [13.2, 1.4, 1],
          durationSec: 4.0,
          fov: 40,
        },
      },
      {
        id: 'city-rooftop',
        chapterNumber: 3,
        title: 'Rooftop Observation Beacon',
        locationName: 'West Tower Skybridge',
        promptLabel: 'Inspect Beacon',
        position: [-14, 6.2, -11],
        interactionRadius: 4.5,
        requiredZoneId: 'skybridge-terrace',
        clueTitle: 'All-Clear Transmission',
        clueSummary:
          'From the elevated deck, the beacon resumes broadcasting an automated return signal across the bay.',
        recordingTitle: 'Meridian Tower — Automated Broadcast',
        speaker: 'Sector 9 Beacon',
        transcript:
          'Atmospheric interference cleared. Structural integrity nominal across all sixteen districts. Resuming city illumination.',
        audioMood: 'rain-radio',
        optional: false,
        cinematicShot: {
          id: 'city-shot-3',
          label: 'Skyline Pullback',
          cameraPosition: [-22, 14, 8],
          lookAt: [0, 7, -14],
          durationSec: 5.2,
          fov: 48,
        },
      },
    ],
  },
  {
    id: 'forbidden-forest',
    title: 'Vaelor Hollow',
    subtitle: 'Primeval cedar cathedrals, cascading rivers, and hidden stone arches.',
    genre: 'Fantasy Adventure',
    atmosphere: 'Sunlit Mist & Flowing Water',
    durationMinutes: 16,
    difficulty: 'Story',
    description:
      'Beyond the western watershed lies an old-growth sanctuary where towering moss-draped cedars shelter a rushing glacial river, a limestone waterfall, and a forgotten cavern shrine.',
    directorNote:
      'Focused on organic silhouette variety, animated river and waterfall shaders, and volumetric light shafts filtering through canopy mist.',
    coverImage: '/src/assets/images/world_forbidden_forest_1796374278959.jpg',
    accentColor: '#78A87A',
    fogColor: '#1B2823',
    skyTopColor: '#253D36',
    skyBottomColor: '#8CA38A',
    weather: 'mist-leaves',
    spawnPosition: [0, 1.8, 26],
    spawnYaw: 0,
    introShot: {
      id: 'forest-intro',
      label: 'Canopy River Glide',
      cameraPosition: [12, 6, 30],
      lookAt: [-2, 3, -6],
      durationSec: 4.6,
      fov: 46,
    },
    introNarration:
      'Vaelor Hollow: Morning light fractures through three-hundred-year-old cedars above a river that remembers older footsteps.',
    published: true,
    featured: true,
    sortOrder: 3,
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    chapters: [
      {
        number: 1,
        title: 'The Moss-Bound Waystone',
        synopsis: 'Read the weathered boundary marker beside the forest stream.',
        objective: 'Inspect the Mossy Stone Archway along the western bank.',
      },
      {
        number: 2,
        title: 'The Gorge Cascade',
        synopsis: 'Follow the basalt boulders upstream to the bronze river bell.',
        objective: 'Ring the Waterfall Shrine Bell near the cascade basin.',
      },
      {
        number: 3,
        title: 'Heartwood Cavern',
        synopsis: 'Step inside the mist-veiled cavern behind the falls.',
        objective: 'Examine the Luminescent Seed Basin inside Echo Cavern.',
      },
    ],
    storyNodes: [
      {
        id: 'forest-arch',
        chapterNumber: 1,
        title: 'Mossy Stone Archway',
        locationName: 'Western Riverbank',
        promptLabel: 'Read Archway Inscription',
        position: [-10, 1.3, 12],
        interactionRadius: 4.2,
        clueTitle: 'Warden Boundary Mark',
        clueSummary:
          'Lichens trace carved river-knots instructing travelers to follow the sound of falling water without cutting live timber.',
        recordingTitle: 'Ranger Journal — Entry 12',
        speaker: 'Ansel Thorne, Forest Archivist',
        transcript:
          'Every archway in Vaelor Hollow aligns with a natural spring. Whoever built them wanted travelers to hear the river before seeing the shrine.',
        audioMood: 'forest-bell',
        optional: false,
        cinematicShot: {
          id: 'forest-shot-1',
          label: 'Archway & Canopy Frame',
          cameraPosition: [-4.5, 3.2, 18],
          lookAt: [-10, 2.5, 11],
          durationSec: 4.0,
          fov: 44,
        },
      },
      {
        id: 'forest-shrine',
        chapterNumber: 2,
        title: 'Waterfall Shrine Bell',
        locationName: 'Gorge Basin',
        promptLabel: 'Strike River Bell',
        position: [6, 1.4, -4],
        interactionRadius: 4.5,
        unlocksZoneId: 'echo-cavern',
        clueTitle: 'Resonant Passage',
        clueSummary:
          'The low bronze tone parts the veil of mist along the eastern cliff face, opening access to Echo Cavern.',
        recordingTitle: 'Ranger Journal — Entry 19',
        speaker: 'Ansel Thorne, Forest Archivist',
        transcript:
          'When the bell strikes 110 hertz, the cavern sluice shifts behind the waterfall, draining the ankle-deep threshold stone.',
        audioMood: 'forest-bell',
        optional: false,
        cinematicShot: {
          id: 'forest-shot-2',
          label: 'Waterfall Rise',
          cameraPosition: [14, 4.5, 6],
          lookAt: [2, 5.5, -14],
          durationSec: 4.6,
          fov: 45,
        },
      },
      {
        id: 'forest-cavern',
        chapterNumber: 3,
        title: 'Heartwood Seed Basin',
        locationName: 'Echo Cavern',
        promptLabel: 'Inspect Basin',
        position: [13, 1.5, -15],
        interactionRadius: 4.4,
        requiredZoneId: 'echo-cavern',
        clueTitle: 'Living Canopy Archive',
        clueSummary:
          'Stone vessels inside the cave preserve viable seeds from forty extinct highland tree species.',
        recordingTitle: 'Ranger Journal — Final Note',
        speaker: 'Ansel Thorne, Forest Archivist',
        transcript:
          'The forest was never forbidden out of fear—it was guarded as a living vault of botanical memory.',
        audioMood: 'forest-bell',
        optional: false,
        cinematicShot: {
          id: 'forest-shot-3',
          label: 'Cavern Glow Reveal',
          cameraPosition: [6, 4.2, -9],
          lookAt: [13, 1.8, -16],
          durationSec: 4.5,
          fov: 42,
        },
      },
    ],
  },
  {
    id: 'beyond-earth',
    title: 'Kepler Basin — Outpost 04',
    subtitle: 'Iron-basalt ridges beneath a colossal ringed gas giant.',
    genre: 'Space Exploration',
    atmosphere: 'Thin Amber Horizon & Dust',
    durationMinutes: 19,
    difficulty: 'Deep Exploration',
    description:
      'On the tidally locked moon of a pale ringed giant, an unmanned geological research outpost and six-wheeled exploration rover stand silent amid wind-carved silicate spires.',
    directorNote:
      'Designed for vast planetary scale: procedural cratered basalt terrain, a massive atmospheric ringed planet dome, and detailed hard-surface aerospace instrumentation.',
    coverImage: '/src/assets/images/world_beyond_earth_1796374279204.jpg',
    accentColor: '#C98952',
    fogColor: '#3A2E25',
    skyTopColor: '#19222C',
    skyBottomColor: '#A8825D',
    weather: 'exoplanet-dust',
    spawnPosition: [0, 1.8, 28],
    spawnYaw: 0,
    introShot: {
      id: 'space-intro',
      label: 'Planetary Horizon Pan',
      cameraPosition: [-18, 8, 34],
      lookAt: [4, 6, -18],
      durationSec: 5.0,
      fov: 48,
    },
    introNarration:
      'Kepler-442b Moon, Outpost 04: Surface pressure 0.42 bar. The survey crew departed six sols ago leaving telemetry beacons active.',
    published: true,
    featured: false,
    sortOrder: 4,
    createdAt: '2026-11-15T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    chapters: [
      {
        number: 1,
        title: 'Rover Telemetry',
        synopsis: 'Retrieve the navigation cache from the six-wheeled survey rover.',
        objective: 'Access the Pressurized Exploration Rover on the southern ridge.',
      },
      {
        number: 2,
        title: 'Silicate Core Drill',
        synopsis: 'Inspect the seismic drill rig near the obsidian spires.',
        objective: 'Download sample telemetry from the Seismic Drill Rig.',
      },
      {
        number: 3,
        title: 'Habitat Deep-Space Link',
        synopsis: 'Restore the high-gain dish aboard the modular research habitat.',
        objective: 'Activate the Outpost 04 Comms Console outside the airlock.',
      },
    ],
    storyNodes: [
      {
        id: 'space-rover',
        chapterNumber: 1,
        title: 'Pressurized Survey Rover',
        locationName: 'Southern Landing Ridge',
        promptLabel: 'Read Rover Telemetry',
        position: [-9, 1.3, 14],
        interactionRadius: 4.5,
        clueTitle: 'Subsurface Ice Vector',
        clueSummary:
          'Rover wheel sensors mapped a liquid brine aquifer 400 meters beneath the northern basalt spires.',
        recordingTitle: 'Commander Nair — Rover Log 88',
        speaker: 'Cmdr. Priya Nair, Mission Specialist',
        transcript:
          'Moving north toward the spire formation. Our spectrometers just picked up hydrated minerals below the crust.',
        audioMood: 'orbital-pulse',
        optional: false,
        cinematicShot: {
          id: 'space-shot-1',
          label: 'Rover & Ringed Giant',
          cameraPosition: [-3, 2.8, 21],
          lookAt: [-10, 4, -10],
          durationSec: 4.5,
          fov: 44,
        },
      },
      {
        id: 'space-drill',
        chapterNumber: 2,
        title: 'Seismic Core Drill',
        locationName: 'Silicate Spire Crater',
        promptLabel: 'Analyze Core Sample',
        position: [12, 1.3, 4],
        interactionRadius: 4.4,
        unlocksZoneId: 'habitat-airlock',
        clueTitle: 'Biogenic Isotope Signature',
        clueSummary:
          'Core sleeve 09 records organic carbon ratios consistent with chemosynthetic extremophiles, unlocking the habitat command console.',
        recordingTitle: 'Dr. Lindqvist — Lab Voice Memo',
        speaker: 'Dr. Henrik Lindqvist, Astrobiologist',
        transcript:
          'Sample nine is unambiguous. We are sealing the canisters and authorizing the orbital relay inside Outpost 04.',
        audioMood: 'orbital-pulse',
        optional: false,
        cinematicShot: {
          id: 'space-shot-2',
          label: 'Seismic Tremor Shot',
          cameraPosition: [6, 3.2, 11],
          lookAt: [12, 2.2, 4],
          durationSec: 4.2,
          fov: 40,
          shakeIntensity: 0.04,
        },
      },
      {
        id: 'space-habitat',
        chapterNumber: 3,
        title: 'Habitat Comms Array',
        locationName: 'Outpost 04 Airlock',
        promptLabel: 'Transmit Archive',
        position: [0, 1.8, -12],
        interactionRadius: 4.8,
        requiredZoneId: 'habitat-airlock',
        clueTitle: 'Deep-Space Uplink Confirmed',
        clueSummary:
          'The high-gain dish locks onto the orbital relay, transmitting the first confirmed biosphere dataset from Kepler Basin.',
        recordingTitle: 'Outpost 04 — Uplink Telemetry',
        speaker: 'Telemetry System',
        transcript:
          'Signal locked. Packet transfer complete. Kepler Basin archive queued for Earth reception in 4.2 light-years.',
        audioMood: 'orbital-pulse',
        optional: false,
        cinematicShot: {
          id: 'space-shot-3',
          label: 'Habitat Orbital Crane',
          cameraPosition: [-16, 12, 6],
          lookAt: [0, 5, -14],
          durationSec: 5.0,
          fov: 46,
        },
      },
    ],
  },
  {
    id: 'haunted-estate',
    title: 'Blackwood Manor',
    subtitle: 'A moonlit Victorian stone estate where time stopped mid-autumn.',
    genre: 'Psychological Mystery',
    atmosphere: 'Moonlit Fog & Warm Hearth',
    durationMinutes: 17,
    difficulty: 'Guided',
    description:
      'Behind wrought-iron gates and mist-choked cypresses, an abandoned nineteenth-century stone estate preserves three connected chambers lit by a solitary upstairs reading lamp.',
    directorNote:
      'Suspense built purely through architectural proportion, contrast between cool exterior moonlight and warm interior candlelight, and spatial acoustic detail—zero cheap jump scares.',
    coverImage: '/src/assets/images/world_haunted_estate_1796374279591.jpg',
    accentColor: '#C78A52',
    fogColor: '#12161E',
    skyTopColor: '#0A0D14',
    skyBottomColor: '#232B38',
    weather: 'fog-embers',
    spawnPosition: [0, 1.8, 30],
    spawnYaw: 0,
    introShot: {
      id: 'estate-intro',
      label: 'Gate Approach Through Fog',
      cameraPosition: [0, 3.0, 35],
      lookAt: [0, 5.5, 0],
      durationSec: 4.8,
      fov: 42,
    },
    introNarration:
      'Blackwood Manor, 1924 Registry: Iron gates hang ajar in the autumn mist. One lamp burns steadily in the upper library.',
    published: true,
    featured: false,
    sortOrder: 5,
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    chapters: [
      {
        number: 1,
        title: 'The Courtyard Gate',
        synopsis: 'Approach the rusted iron gatepost to unlatch the manor courtyard.',
        objective: 'Ring the Courtyard Gate Bell to open the stone foyer entrance.',
      },
      {
        number: 2,
        title: 'The Stopped Pendulum',
        synopsis: 'Enter the Grand Foyer and examine the tall oak grandfather clock.',
        objective: 'Wind the Grand Foyer Pendulum Clock to unlock the upstairs wing.',
      },
      {
        number: 3,
        title: 'The Upper Library',
        synopsis: 'Ascend to the candlelit gallery overlooking the moonlit grounds.',
        objective: 'Open the Architect Folio on the Upper Library Desk.',
      },
    ],
    storyNodes: [
      {
        id: 'estate-gate',
        chapterNumber: 1,
        title: 'Courtyard Gate Bell',
        locationName: 'Wrought-Iron Threshold',
        promptLabel: 'Unlatch Iron Gate',
        position: [0, 1.3, 19],
        interactionRadius: 4.2,
        unlocksZoneId: 'grand-foyer',
        clueTitle: 'Caretaker Note (1924)',
        clueSummary:
          'A brass plaque beside the gate reads: "Wind the hall clock at dusk so the upper gallery stays lit."',
        recordingTitle: 'Archivist Audio — Courtyard Tape',
        speaker: 'Clara Blackwood (1924 Diary)',
        transcript:
          'Visitors always assumed the house was empty. In truth, every room was arranged so someone returning late from the coast could still find the stairwell.',
        audioMood: 'manor-tick',
        optional: false,
        cinematicShot: {
          id: 'estate-shot-1',
          label: 'Manor Facade Reveal',
          cameraPosition: [6, 3.2, 24],
          lookAt: [0, 6.5, -2],
          durationSec: 4.5,
          fov: 42,
        },
      },
      {
        id: 'estate-clock',
        chapterNumber: 2,
        title: 'Grand Foyer Pendulum Clock',
        locationName: 'Manor Grand Hall',
        promptLabel: 'Wind Pendulum',
        position: [-5, 1.5, 2],
        interactionRadius: 4.2,
        requiredZoneId: 'grand-foyer',
        unlocksZoneId: 'upper-library',
        clueTitle: 'Hidden Stairwell Latch',
        clueSummary:
          'As the brass pendulum swings once more, an internal counterweight unlocks the oak gallery doors upstairs.',
        recordingTitle: 'Clara Blackwood — Foyer Recording',
        speaker: 'Clara Blackwood (1924 Diary)',
        transcript:
          'Listen closely when the clock strikes—it is not haunting you, it is counting down the tide tables for the cove below.',
        audioMood: 'manor-tick',
        optional: false,
        cinematicShot: {
          id: 'estate-shot-2',
          label: 'Foyer Stairwell Shadow',
          cameraPosition: [5, 3.4, 7],
          lookAt: [-4, 3.2, 1],
          durationSec: 4.2,
          fov: 40,
        },
      },
      {
        id: 'estate-library',
        chapterNumber: 3,
        title: 'Architect Folio Desk',
        locationName: 'Upper Library Gallery',
        promptLabel: 'Read Folio Ledger',
        position: [0, 5.2, -7],
        interactionRadius: 4.4,
        requiredZoneId: 'upper-library',
        clueTitle: 'Coastal Lighthouse Blueprint',
        clueSummary:
          'The leather ledger reveals Blackwood Manor was constructed around an uncharted coastal beacon tower that saved forty ships in the winter of 1923.',
        recordingTitle: 'Clara Blackwood — Final Letter',
        speaker: 'Clara Blackwood (1924 Diary)',
        transcript:
          'That single lamp in the upper window was never an omen. It was our coastal bearing—still burning for anyone lost in the fog.',
        audioMood: 'manor-tick',
        optional: false,
        cinematicShot: {
          id: 'estate-shot-3',
          label: 'Window Mist Pullout',
          cameraPosition: [0, 7.2, -1],
          lookAt: [0, 6.0, -14],
          durationSec: 5.0,
          fov: 44,
        },
      },
    ],
  },
];

// Validate every built-in world against the strict Zod schema at module load
export const BUILTIN_WORLDS: WorldDefinition[] = INITIAL_WORLDS.map((w) => WorldDefinitionSchema.parse(w));

export class WorldRegistry {
  private worlds: Map<string, WorldDefinition> = new Map();

  constructor(seed: WorldDefinition[] = BUILTIN_WORLDS) {
    for (const world of seed) {
      this.worlds.set(world.id, world);
    }
  }

  public getAll(includeUnpublished = false): WorldDefinition[] {
    return Array.from(this.worlds.values())
      .filter((w) => includeUnpublished || w.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  public getById(id: string): WorldDefinition | undefined {
    return this.worlds.get(id);
  }

  public getGenres(): string[] {
    const genres = new Set<string>();
    for (const world of this.worlds.values()) {
      if (world.published) {
        genres.add(world.genre);
      }
    }
    return ['All', ...Array.from(genres)];
  }

  public registerWorld(candidate: WorldDefinition): WorldDefinition {
    const parsed = WorldDefinitionSchema.parse(candidate);
    this.worlds.set(parsed.id, parsed);
    return parsed;
  }

  public removeWorld(id: string): void {
    this.worlds.delete(id);
  }
}

export const worldRegistry = new WorldRegistry();
