export type FolderProject = {
  id: string;
  name: string;
  mcu: string;
  progress: number;
  tone: "coral" | "sage" | "sand";
  code: { include: string; init: string; loop: string[] };
};

/** Recent projects shown as folders on Home. */
export const RECENT_PROJECTS: FolderProject[] = [
  {
    id: "smart-irrigation",
    name: "Smart Irrigation",
    mcu: "STM32WL55",
    progress: 72,
    tone: "coral",
    code: { include: "lora.h", init: "SubGHz_Init();", loop: ["read_soil();", "lora_tx();", "sleep_stop2();"] },
  },
  {
    id: "drone-fc",
    name: "Drone FC",
    mcu: "STM32H743",
    progress: 45,
    tone: "sage",
    code: { include: "imu.h", init: "MX_TIM1_Init();", loop: ["imu_read();", "pid_update();", "esc_write();"] },
  },
  {
    id: "ble-tracker",
    name: "BLE Tracker",
    mcu: "STM32WB55",
    progress: 88,
    tone: "sand",
    code: { include: "ble.h", init: "APPE_Init();", loop: ["gps_fix();", "ble_adv();", "UTIL_SEQ_Run();"] },
  },
];

export const STARTER_CHIPS = [
  { label: "🌱 LoRa soil sensor", fill: "Design a LoRa soil sensor" },
  { label: "🔵 BLE wearable", fill: "Design a BLE wearable" },
  { label: "⚙️ FOC motor driver", fill: "Design an FOC motor driver" },
  { label: "🎵 USB audio DAC", fill: "Design a USB audio DAC" },
];

export const TYPEWRITER_DEMO = "Design a LoRa soil sensor with STM32WL and a 2-year battery life";

export function greeting(d: Date) {
  const h = d.getHours();
  if (h < 5) return "Good evening";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
