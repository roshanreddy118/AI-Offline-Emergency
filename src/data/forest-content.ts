import type { PackDefinition, EmergencyContact, Article } from "@/lib/types";
import { withUniversal } from "./contacts";

// Curated, authored content for the Forest Trip pack.
// This is shipped with the app so it is always available offline and never
// depends on a third-party API. It is general safety guidance, not a
// substitute for professional medical care or local emergency services.

const firstAid: Article[] = [
  {
    id: "fa-bleeding",
    title: "Severe bleeding",
    summary: "Stop heavy bleeding with direct pressure.",
    priority: 100,
    keywords: ["bleeding", "blood", "cut", "wound", "hemorrhage", "pressure"],
    sections: [
      {
        callout: "danger" as const,
        body: ["Severe bleeding can be life-threatening within minutes. Act immediately."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Apply firm, direct pressure on the wound with a clean cloth or your hand.",
          "Keep pressing continuously. Do not lift the cloth to check; add more layers on top if it soaks through.",
          "If possible, raise the injured area above the level of the heart.",
          "Keep pressure until bleeding stops or help arrives.",
          "If bleeding is from a limb and will not stop, apply a tourniquet 5-7 cm above the wound (not on a joint) and note the time.",
        ],
      },
      {
        heading: "Do not",
        callout: "warning" as const,
        steps: [
          "Do not remove an embedded object. Pad around it and apply pressure to the sides.",
          "Do not wash a deep wound repeatedly; controlling bleeding comes first.",
        ],
      },
    ],
  },
  {
    id: "fa-cpr",
    title: "CPR (unresponsive, not breathing)",
    summary: "Chest compressions for someone who is not breathing normally.",
    priority: 99,
    keywords: ["cpr", "not breathing", "unresponsive", "cardiac", "heart", "compressions", "resuscitation"],
    sections: [
      {
        callout: "danger" as const,
        body: ["If someone is unresponsive and not breathing normally, start CPR and send for help."],
      },
      {
        heading: "Steps",
        ordered: true,
        steps: [
          "Check response: tap and shout. If no response, and breathing is absent or gasping, begin CPR.",
          "Place the heel of one hand in the center of the chest, other hand on top, fingers interlocked.",
          "Push hard and fast: about 5-6 cm deep, 100-120 compressions per minute.",
          "Allow the chest to fully recoil between compressions.",
          "If trained and willing, give 2 rescue breaths after every 30 compressions.",
          "Continue until the person recovers, help arrives, or you are physically unable to continue.",
        ],
      },
    ],
  },
  {
    id: "fa-fracture",
    title: "Broken bones and sprains",
    summary: "Immobilize and support suspected fractures.",
    priority: 80,
    keywords: ["fracture", "broken", "bone", "sprain", "splint", "ankle", "arm", "leg"],
    sections: [
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Keep the injured area still. Do not try to straighten it.",
          "Support the limb in the position found using a splint (a straight stick, trekking pole) padded with cloth.",
          "Immobilize the joints above and below the injury.",
          "Apply a cold pack (or cold water cloth) to reduce swelling.",
          "Check that fingers/toes stay warm and pink; loosen bindings if they turn pale or numb.",
        ],
      },
    ],
  },
  {
    id: "fa-hypothermia",
    title: "Hypothermia",
    summary: "Warm a person who is dangerously cold.",
    priority: 85,
    keywords: ["hypothermia", "cold", "shivering", "freezing", "warm", "exposure"],
    sections: [
      {
        heading: "Signs",
        body: ["Intense shivering, slurred speech, confusion, drowsiness, cold pale skin."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Move the person out of the cold and wind. Remove wet clothing.",
          "Wrap them in dry blankets or a sleeping bag; cover the head.",
          "Give warm sweet drinks if fully conscious. No alcohol.",
          "Share body heat if needed. Warm the core (chest, neck) first.",
          "Handle gently; rough movement can be dangerous when severely cold.",
        ],
      },
    ],
  },
  {
    id: "fa-heatstroke",
    title: "Heat exhaustion and heatstroke",
    summary: "Cool an overheated person fast.",
    priority: 85,
    keywords: ["heat", "heatstroke", "heat exhaustion", "hot", "dehydration", "cooling"],
    sections: [
      {
        callout: "danger" as const,
        body: ["Heatstroke (hot skin, confusion, collapse) is a medical emergency. Cool aggressively and get help."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Move to shade. Remove excess clothing.",
          "Cool the body: wet the skin, fan, apply cool packs to neck, armpits, groin.",
          "If conscious and alert, give water in small sips.",
          "Do not give fluids to someone who is confused or vomiting.",
        ],
      },
    ],
  },
  {
    id: "fa-burns",
    title: "Burns",
    summary: "Cool burns with running water; do not use ice.",
    priority: 70,
    keywords: ["burn", "fire", "scald", "heat", "blister"],
    sections: [
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Cool the burn under cool (not ice-cold) running water for at least 20 minutes.",
          "Remove jewelry or tight items near the area before swelling starts.",
          "Cover loosely with clean, non-stick material or cling film.",
          "Do not apply butter, oil, or toothpaste. Do not burst blisters.",
        ],
      },
    ],
  },
];

const wildlife: Article[] = [
  {
    id: "wl-snakebite",
    title: "Snake bite",
    summary: "Keep still, keep the limb low, get help. Do not cut or suck.",
    priority: 95,
    keywords: ["snake", "bite", "venom", "serpent", "reptile", "antivenom"],
    sections: [
      {
        callout: "danger" as const,
        body: ["Treat every snake bite as potentially venomous. Get to medical care as fast as safely possible."],
      },
      {
        heading: "Do",
        ordered: true,
        steps: [
          "Move away from the snake. Do not try to catch or kill it.",
          "Keep the person calm and as still as possible to slow venom spread.",
          "Keep the bitten limb at or below heart level and immobilized like a fracture.",
          "Remove rings, watches, and tight clothing near the bite before swelling.",
          "Note the time of the bite and any changes in symptoms.",
          "Get to a hospital with antivenom capability urgently.",
        ],
      },
      {
        heading: "Do not",
        callout: "warning" as const,
        steps: [
          "Do not cut the wound or try to suck out venom.",
          "Do not apply a tight tourniquet.",
          "Do not apply ice or give alcohol/caffeine.",
        ],
      },
    ],
  },
  {
    id: "wl-bear",
    title: "Bear encounter",
    summary: "Stay calm, do not run. Response depends on the bear type.",
    priority: 80,
    keywords: ["bear", "grizzly", "black bear", "attack", "wildlife"],
    sections: [
      {
        heading: "If you see a bear",
        ordered: true,
        steps: [
          "Stay calm. Do not run; running can trigger a chase.",
          "Speak in a low, calm voice and back away slowly, giving the bear space.",
          "Make yourself look large. Pick up small children.",
          "If a black bear attacks, fight back aggressively, targeting the face and muzzle.",
          "If a brown/grizzly bear attacks, play dead: lie face down, hands behind neck. Fight back only if the attack continues.",
        ],
      },
    ],
  },
  {
    id: "wl-insects",
    title: "Insect stings and ticks",
    summary: "Remove stingers/ticks and watch for allergic reactions.",
    priority: 65,
    keywords: ["insect", "bee", "wasp", "sting", "tick", "allergy", "anaphylaxis", "lyme"],
    sections: [
      {
        heading: "Stings",
        steps: [
          "Scrape a stinger out sideways; do not pinch it (that pushes in more venom).",
          "Apply a cold pack to reduce swelling.",
        ],
      },
      {
        heading: "Ticks",
        steps: [
          "Grasp the tick close to the skin with tweezers and pull straight out steadily.",
          "Clean the bite. Watch for a spreading rash or fever over the next weeks.",
        ],
      },
      {
        callout: "danger" as const,
        heading: "Severe allergic reaction",
        body: ["Trouble breathing, swelling of face/throat, or collapse is an emergency. Use an epinephrine auto-injector if available and seek help immediately."],
      },
    ],
  },
];

const survival: Article[] = [
  {
    id: "sv-lost",
    title: "If you are lost",
    summary: "Stop, think, stay put if possible, make yourself findable.",
    priority: 90,
    keywords: ["lost", "navigation", "signal", "rescue", "stay put", "stop"],
    sections: [
      {
        heading: "STOP",
        body: ["Stop, Think, Observe, Plan. Panic wastes energy and causes bad decisions."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "If you told someone your route, staying put makes you easier to find.",
          "Make yourself visible: bright clothing, open ground, signal fire (3 fires = distress).",
          "Conserve energy and warmth. Prioritize shelter before nightfall.",
          "Use a whistle: 3 blasts is a recognized distress signal.",
          "Ration water sensibly but do not avoid drinking; dehydration impairs judgment.",
        ],
      },
    ],
  },
  {
    id: "sv-water",
    title: "Finding and treating water",
    summary: "Locate water and make it safer to drink.",
    priority: 80,
    keywords: ["water", "drink", "purify", "boil", "filter", "dehydration", "thirst"],
    sections: [
      {
        heading: "Finding water",
        steps: [
          "Follow valleys downhill; look for green vegetation and animal tracks.",
          "Collect rainwater or morning dew with cloth.",
        ],
      },
      {
        heading: "Making it safer",
        ordered: true,
        steps: [
          "Boil for at least 1 minute (3 minutes at high altitude) when possible.",
          "If you cannot boil, use purification tablets or a filter if you have them.",
          "Let sediment settle and filter through cloth before treating.",
        ],
      },
    ],
  },
  {
    id: "sv-shelter",
    title: "Building emergency shelter",
    summary: "Stay dry and insulated from the ground.",
    priority: 75,
    keywords: ["shelter", "warmth", "cold", "rain", "wind", "insulation"],
    sections: [
      {
        heading: "Principles",
        steps: [
          "Get off the wind and out of rain. Choose ground that is not a low point where water collects.",
          "Insulate from the ground with leaves, branches, or a pack; the ground steals heat fast.",
          "Keep the shelter small so your body heat can warm it.",
          "Avoid dead trees or branches overhead.",
        ],
      },
    ],
  },
  {
    id: "sv-fire",
    title: "Starting a fire",
    summary: "Fire for warmth, signaling, and water treatment.",
    priority: 70,
    keywords: ["fire", "warmth", "signal", "tinder", "kindling", "matches"],
    sections: [
      {
        heading: "Steps",
        ordered: true,
        steps: [
          "Gather tinder (dry grass, bark), kindling (pencil-sized sticks), and fuel (larger wood) before lighting.",
          "Build a small teepee or lean-to of kindling over the tinder.",
          "Shelter the flame from wind; light the tinder and feed gradually.",
          "Clear a ring of bare earth around the fire to prevent it spreading.",
          "Never leave a fire unattended; extinguish fully with water.",
        ],
      },
    ],
  },
];

// Forest-specific services first, then the shared universal numbers.
export const forestEmergencyContacts: EmergencyContact[] = withUniversal([
  {
    label: "Search & Rescue (via emergency line)",
    number: "112",
    note: "Ask to be connected to Search & Rescue / mountain rescue. Give your coordinates.",
  },
  {
    label: "Poison Control (US)",
    number: "18002221222",
    note: "Snake bites, toxic plants, mushrooms. Save your region's poison line before the trip.",
  },
  {
    label: "US Forest Service dispatch",
    number: "18008322473",
    note: "Wildfires and forest emergencies on federal land (1-800-TELL-USFS).",
  },
  {
    label: "Park ranger / wildlife (local)",
    number: "112",
    note: "Add the number for your specific park or reserve before you leave.",
  },
]);

export const forestPack: PackDefinition = {
  id: "forest",
  name: "Forest Trip",
  emoji: "🏕️",
  tagline: "First aid · wildlife · survival · weather",
  description: "Offline safety pack for remote forest and wilderness trips.",
  enabled: true,
  emergencyContacts: forestEmergencyContacts,
  categories: [
    { key: "firstAid", label: "First Aid", articles: firstAid },
    { key: "wildlife", label: "Wildlife", articles: wildlife },
    { key: "survival", label: "Survival", articles: survival },
  ],
};
