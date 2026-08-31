import type { PackDefinition, EmergencyContact, Article } from "@/lib/types";
import { withUniversal } from "./contacts";

// Curated content for the Car Breakdown (Remote) pack. Guidance for vehicle
// trouble in areas with little or no phone signal. General safety information,
// not professional mechanical or medical advice.

const breakdown: Article[] = [
  {
    id: "car-stranded",
    title: "Stranded in a remote area",
    summary: "Stay with your vehicle; it is shelter and easier to find.",
    priority: 95,
    keywords: ["stranded", "stuck", "remote", "no signal", "wait", "stay with car"],
    sections: [
      {
        callout: "warning",
        body: ["In most cases, staying with your vehicle is safer than walking off for help. A car is visible, gives shelter, and carries your supplies."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Get the vehicle fully off the road if you can, and turn on hazard lights.",
          "Make yourself visible: raise the hood, tie bright cloth to the antenna or door.",
          "Conserve phone battery; check for signal on high ground briefly, then power-save.",
          "Ration water and food. Note landmarks and the last road sign you passed.",
          "Only leave on foot if you are certain of a close, reachable destination and have water.",
        ],
      },
    ],
  },
  {
    id: "car-heat",
    title: "Stuck in extreme heat",
    summary: "Stay cool, hydrate, avoid midday exertion.",
    priority: 88,
    keywords: ["heat", "hot", "desert", "sun", "dehydration", "shade"],
    sections: [
      {
        callout: "danger",
        body: ["Heat is a fast killer in a stranded vehicle. Prioritize shade, water, and rest."],
      },
      {
        heading: "What to do",
        steps: [
          "Stay in shade; the car can be an oven, so use it for shade outside or open doors for airflow.",
          "Drink water steadily; do not wait until you feel thirsty.",
          "Avoid exertion during the hottest hours; rest and signal instead.",
          "Cover windows with sunshades or cloth to cut interior heat.",
        ],
      },
    ],
  },
  {
    id: "car-cold",
    title: "Stuck in snow or extreme cold",
    summary: "Stay warm, run the engine safely, keep the exhaust clear.",
    priority: 88,
    keywords: ["snow", "cold", "winter", "freezing", "stuck", "exhaust", "heater"],
    sections: [
      {
        callout: "danger",
        body: ["Keep the exhaust pipe clear of snow. A blocked pipe can push deadly carbon monoxide into the car."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Stay in the car. Bundle up with all available clothing and blankets.",
          "Run the engine and heater for about 10 minutes per hour to save fuel.",
          "Before running the engine, clear snow from around the exhaust pipe.",
          "Crack a downwind window slightly for ventilation while the engine runs.",
          "Move arms and legs periodically to keep circulation and stay awake.",
        ],
      },
    ],
  },
  {
    id: "car-signal",
    title: "Finding signal and calling for help",
    summary: "Improve your chance of reaching help with a weak signal.",
    priority: 80,
    keywords: ["signal", "phone", "call", "help", "sms", "reception", "sos"],
    sections: [
      {
        heading: "What to try",
        ordered: true,
        steps: [
          "Move to higher ground or a clearing; even a small rise can help.",
          "A text (SMS) often sends on a weaker signal than a voice call. Send your location.",
          "Dial the local emergency number; emergency calls can use any available network.",
          "If your phone supports satellite SOS, use it. Keep the phone still with a clear sky view.",
          "Conserve battery between attempts; turn on low-power mode.",
        ],
      },
    ],
  },
];

const repairs: Article[] = [
  {
    id: "car-flat",
    title: "Changing a flat tire",
    summary: "Safely swap to the spare on stable ground.",
    priority: 65,
    keywords: ["flat", "tire", "tyre", "spare", "jack", "wheel", "puncture"],
    sections: [
      {
        heading: "Steps",
        ordered: true,
        steps: [
          "Park on firm, level ground away from traffic. Apply the handbrake and hazard lights.",
          "Loosen the wheel nuts slightly before jacking the car up.",
          "Jack the car at the manufacturer's jacking point until the tire is off the ground.",
          "Remove nuts, swap the wheel, then hand-tighten the nuts.",
          "Lower the car, then fully tighten the nuts in a crossing (star) pattern.",
          "Check the spare's pressure and drive gently; many spares are temporary only.",
        ],
      },
    ],
  },
  {
    id: "car-overheat",
    title: "Overheating engine",
    summary: "Stop, cool down, and never open a hot radiator.",
    priority: 70,
    keywords: ["overheat", "engine", "temperature", "radiator", "coolant", "steam"],
    sections: [
      {
        callout: "warning",
        body: ["Never open the radiator or coolant cap while the engine is hot; escaping steam can cause serious burns."],
      },
      {
        heading: "What to do",
        ordered: true,
        steps: [
          "Turn off the air conditioning and turn the cabin heater to full; this pulls heat from the engine.",
          "Pull over safely and switch off the engine. Let it cool for at least 30 minutes.",
          "Check coolant level only once fully cool. Top up if low and you have coolant or water.",
          "If it overheats again quickly, stop driving and seek help.",
        ],
      },
    ],
  },
  {
    id: "car-battery",
    title: "Dead battery / jump start",
    summary: "Connect jumper cables in the correct order.",
    priority: 60,
    keywords: ["battery", "dead", "jump", "start", "cables", "boost"],
    sections: [
      {
        heading: "Connection order",
        ordered: true,
        steps: [
          "Red clamp to the dead battery's positive (+) terminal.",
          "Red clamp to the good battery's positive (+) terminal.",
          "Black clamp to the good battery's negative (-) terminal.",
          "Black clamp to a bare metal part of the dead car's engine block (not the battery).",
          "Start the working car, then the dead car. Remove cables in reverse order.",
        ],
      },
    ],
  },
  {
    id: "car-kit",
    title: "Emergency car kit",
    summary: "What to carry before heading somewhere remote.",
    priority: 50,
    keywords: ["kit", "supplies", "prepare", "checklist", "water", "gear"],
    sections: [
      {
        heading: "Recommended items",
        steps: [
          "Water (several liters) and non-perishable food.",
          "Warm blankets or sleeping bag; extra warm clothing.",
          "Torch with spare batteries; power bank for your phone.",
          "First-aid kit, jumper cables, tow strap, and a basic tool kit.",
          "Reflective triangle or flares, and bright cloth for signaling.",
          "Full tank or spare fuel before long remote stretches.",
        ],
      },
    ],
  },
];

export const carEmergencyContacts: EmergencyContact[] = withUniversal([
  {
    label: "Roadside assistance (add before travel)",
    number: "112",
    note: "Save your insurer's or manufacturer's 24h roadside/towing number and your policy number.",
  },
  {
    label: "US: AAA roadside",
    number: "18002224357",
    note: "American Automobile Association roadside help (1-800-AAA-HELP).",
  },
  {
    label: "UK: highway / breakdown",
    number: "999",
    note: "For breakdowns on a motorway, get behind the barrier. Save AA/RAC as well.",
  },
  {
    label: "Non-emergency police (add local)",
    number: "112",
    note: "For a breakdown that is not life-threatening but blocks traffic.",
  },
]);

export const carPack: PackDefinition = {
  id: "car",
  name: "Car Breakdown",
  emoji: "🚗",
  tagline: "Stranded · weather · signal · repairs",
  description: "Offline help for vehicle trouble in remote, low-signal areas.",
  enabled: true,
  emergencyContacts: carEmergencyContacts,
  categories: [
    { key: "breakdown", label: "If Stranded", articles: breakdown },
    { key: "repairs", label: "Repairs", articles: repairs },
  ],
};
