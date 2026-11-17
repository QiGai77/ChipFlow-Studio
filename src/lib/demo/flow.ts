/** Canned Flow content (the prototype has no model behind it). */

export const FIRST_ANSWER =
  "I picked the STM32WL55JC: LoRa radio on-chip, 1.6 µA in Stop2. PA0 reads the soil probe via ADC, PB5 drives the sensor power switch, and USART2 is free for debug. Estimated battery life: 2.4 years on 2× AA.";

export const REASONING =
  "Needs sub-GHz LoRa, deep sleep under 2 µA, one ADC channel and a switched sensor rail. STM32WL55JC covers all four on one die.";

export const FOLLOW_UPS = [
  "Done. I added a 100 nF filter on PA0 and kept the probe off between reads, so average draw stays near 4 µA.",
  "Good call. Switching to LoRa SF9 adds roughly 30% airtime but still keeps you above 2 years on 2× AA.",
  "I can export this pinmap to CubeMX or open it in Studio for layout. Battery estimate is unchanged.",
];

/** Words rendered as inline code while streaming. */
export const MONO_WORD = /^(PA0|PB5|USART2|ADC|Stop2)[.,:]?$/;

export const SOURCES = ["RM0453", "DS13293"];

export const PINMAP_ROWS = [
  { pin: "PA0", fn: "ADC_IN0", note: "Soil probe" },
  { pin: "PB5", fn: "GPIO", note: "Sensor power" },
  { pin: "PA2-PA3", fn: "USART2", note: "Debug" },
];

export const SEED_PROMPTS: { id: string; title: string; prompt: string; group: "Today" | "Yesterday" }[] = [
  {
    id: "lora-soil-sensor",
    title: "LoRa soil sensor",
    prompt: "Design a LoRa soil sensor with STM32WL and a 2-year battery life",
    group: "Today",
  },
  { id: "ble-wearable", title: "BLE wearable", prompt: "Design a BLE wearable", group: "Today" },
  { id: "foc-motor-driver", title: "FOC motor driver", prompt: "Design an FOC motor driver", group: "Yesterday" },
];

/** Short sidebar title from a free-form prompt. */
export function titleFromPrompt(prompt: string) {
  const t = prompt
    .trim()
    .replace(/^(please\s+)?(design|build|make|create)\s+(me\s+)?(an?\s+)?/i, "")
    .replace(/\s+with\s+.*$/i, "");
  const short = t.length > 32 ? `${t.slice(0, 31)}…` : t;
  return short.charAt(0).toUpperCase() + short.slice(1) || "New chat";
}
