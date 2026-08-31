import type { PackDefinition, EmergencyContact, Article } from "@/lib/types";
import { withUniversal } from "./contacts";

// Curated content for the Air Travel pack. General preparedness guidance for
// commercial flights and small-aircraft travel over remote areas. This is
// safety information, not a substitute for crew instructions or official
// aviation guidance. Always follow the cabin crew.

const inFlight: Article[] = [
  {
    id: "air-brace",
    title: "Brace position",
    summary: "How to protect yourself during an emergency landing.",
    priority: 95,
    keywords: ["brace", "landing", "crash", "impact", "position", "emergency landing"],
    sections: [
      {
        callout: "danger",
        body: ["If the crew calls 'brace, brace', adopt the brace position immediately and stay in it until the aircraft stops."],
      },
      {
        heading: "If your seat back is close",
        ordered: true,
        steps: [
          "Place your head against the seat in front of you.",
          "Put your hands on the back of your head, one over the other; tuck elbows in. Do not interlock fingers.",
          "Keep your feet flat on the floor, further back than your knees.",
        ],
      },
      {
        heading: "If there is no seat close in front",
        ordered: true,
        steps: [
          "Bend forward with your chest on your thighs.",
          "Put your head down and wrap your arms behind your legs or hold your ankles.",
          "Keep feet flat on the floor.",
        ],
      },
    ],
  },
  {
    id: "air-oxygen",
    title: "Oxygen masks and decompression",
    summary: "Put your own mask on first, then help others.",
    priority: 90,
    keywords: ["oxygen", "mask", "decompression", "cabin pressure", "altitude", "breathing"],
    sections: [
      {
        callout: "warning",
        body: ["You may have only seconds of useful consciousness at high altitude. Act fast and do not wait."],
      },
      {
        heading: "Steps",
        ordered: true,
        steps: [
          "Pull a mask toward you to start the oxygen flow.",
          "Place it over your nose and mouth and secure the elastic.",
          "Breathe normally even if the bag does not inflate; oxygen is still flowing.",
          "Fit your own mask fully before helping children or others.",
          "Keep the mask on until crew say it is safe to remove.",
        ],
      },
    ],
  },
  {
    id: "air-evacuation",
    title: "Emergency evacuation",
    summary: "Leave everything, move to the nearest usable exit fast.",
    priority: 92,
    keywords: ["evacuation", "exit", "slide", "escape", "fire", "smoke", "leave"],
    sections: [
      {
        callout: "danger",
        body: ["In an evacuation you may have under 90 seconds. Leave all bags behind."],
      },
      {
        heading: "Steps",
        ordered: true,
        steps: [
          "Leave all carry-on luggage. Bags block aisles and can puncture slides.",
          "Go to the nearest usable exit; count the seat rows to it in advance in case of smoke.",
          "If there is smoke, stay low where the air is clearer.",
          "At the slide, jump in, arms crossed, and slide; do not sit down first.",
          "Move away from the aircraft upwind and stay there.",
          "Remove high heels before using an evacuation slide.",
        ],
      },
    ],
  },
  {
    id: "air-water",
    title: "Water landing (ditching)",
    summary: "Life vest use and exit over water.",
    priority: 80,
    keywords: ["water", "ditching", "life vest", "sea", "ocean", "float", "landing on water"],
    sections: [
      {
        heading: "Steps",
        ordered: true,
        steps: [
          "Put on your life vest but do NOT inflate it inside the cabin; inflate only once at the exit.",
          "An inflated vest inside a flooding cabin can trap you against the ceiling.",
          "Take a brace position for the landing.",
          "At the exit, inflate the vest and get into the water or onto the slide/raft.",
          "Stay with the group and the raft if there is one.",
        ],
      },
    ],
  },
];

const health: Article[] = [
  {
    id: "air-dvt",
    title: "Blood clots on long flights (DVT)",
    summary: "Move and hydrate to reduce clot risk on long-haul flights.",
    priority: 60,
    keywords: ["dvt", "clot", "legs", "long flight", "circulation", "swelling"],
    sections: [
      {
        heading: "Reduce your risk",
        steps: [
          "Walk the aisle every 1-2 hours when the seatbelt sign is off.",
          "Flex and circle your ankles and feet regularly while seated.",
          "Drink water; limit alcohol and caffeine which dehydrate you.",
          "If a calf becomes painful, swollen, or red after a flight, seek medical care.",
        ],
      },
    ],
  },
  {
    id: "air-panic",
    title: "Panic attacks and flight anxiety",
    summary: "Slow your breathing and ground yourself.",
    priority: 55,
    keywords: ["panic", "anxiety", "fear of flying", "breathing", "calm", "turbulence"],
    sections: [
      {
        heading: "Calm your body",
        ordered: true,
        steps: [
          "Breathe in for 4 seconds, hold for 4, out for 6. Repeat.",
          "Name 5 things you can see, 4 you can hear, 3 you can touch.",
          "Remind yourself turbulence is uncomfortable but not dangerous to the aircraft.",
          "Tell a crew member if you feel unwell; they are trained to help.",
        ],
      },
    ],
  },
  {
    id: "air-ears",
    title: "Ear pain from pressure changes",
    summary: "Equalize your ears during climb and descent.",
    priority: 45,
    keywords: ["ears", "pressure", "pain", "descent", "popping", "blocked"],
    sections: [
      {
        heading: "What helps",
        steps: [
          "Swallow, yawn, or chew gum during climb and descent.",
          "Gently pinch your nose, close your mouth, and blow softly to equalize.",
          "For infants, feeding or a pacifier during descent helps.",
          "Avoid sleeping through descent if your ears block easily.",
        ],
      },
    ],
  },
];

export const airEmergencyContacts: EmergencyContact[] = withUniversal([
  {
    label: "Your airline (add before travel)",
    number: "112",
    note: "Save your airline's 24h emergency / reservations line and your booking reference.",
  },
  {
    label: "Airport authority (add before travel)",
    number: "112",
    note: "Look up the emergency contact for your departure and arrival airports.",
  },
  {
    label: "US: FAA / aviation safety",
    number: "18662546322",
    note: "Aviation safety hotline (1-866-TELL-FAA) for incidents and hazards.",
  },
  {
    label: "US: NTSB (accident reporting)",
    number: "18444373767",
    note: "Report aviation accidents to the National Transportation Safety Board.",
  },
]);

export const airPack: PackDefinition = {
  id: "air",
  name: "Air Travel",
  emoji: "✈️",
  tagline: "Brace · oxygen · evacuation · flight health",
  description: "Offline preparedness for commercial and small-aircraft travel.",
  enabled: true,
  emergencyContacts: airEmergencyContacts,
  categories: [
    { key: "inFlight", label: "In Flight", articles: inFlight },
    { key: "health", label: "Health", articles: health },
  ],
};
