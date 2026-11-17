/** Pin categories & demo pin assignment for STM32L431CBT6 (LQFP-48). */

export type PinCategory =
  | "power"
  | "ground"
  | "reset"
  | "debug"
  | "idle"
  | "gpio"
  | "analog"
  | "comm"
  | "timer"
  | "clock";

export interface PinDef {
  num: number;
  name: string;
  category: PinCategory;
  signal?: string; // e.g. "USART2_TX"
  label?: string; // user label, e.g. "SOIL_MOIST"
  conflict?: string; // conflict description
  alt?: string[]; // available alternate functions
}

export const pinCategoryMeta: Record<PinCategory, { label: string; color: string }> = {
  gpio: { label: "GPIO", color: "var(--pin-gpio)" },
  comm: { label: "通信", color: "var(--pin-comm)" },
  analog: { label: "模拟", color: "var(--pin-analog)" },
  timer: { label: "定时器", color: "var(--pin-timer)" },
  debug: { label: "调试", color: "var(--pin-debug)" },
  clock: { label: "时钟", color: "var(--pin-clock)" },
  power: { label: "电源", color: "var(--pin-power)" },
  ground: { label: "地", color: "var(--pin-ground)" },
  reset: { label: "复位/启动", color: "var(--pin-reset)" },
  idle: { label: "未分配", color: "var(--pin-idle)" },
};

export const CONFLICT_COLOR = "var(--warning)";

export function pinColor(p: PinDef) {
  return p.conflict ? CONFLICT_COLOR : pinCategoryMeta[p.category].color;
}

const idle = (num: number, name: string, alt: string[] = []): PinDef => ({ num, name, category: "idle", alt });

export const L431_LQFP48: PinDef[] = [
  { num: 1, name: "VBAT", category: "power" },
  { num: 2, name: "PC13", category: "gpio", signal: "GPIO_Output", label: "RELAY_1", alt: ["RTC_TAMP1", "WKUP2"] },
  { num: 3, name: "PC14", category: "clock", signal: "RCC_OSC32_IN" },
  { num: 4, name: "PC15", category: "clock", signal: "RCC_OSC32_OUT" },
  idle(5, "PH0", ["RCC_OSC_IN"]),
  idle(6, "PH1", ["RCC_OSC_OUT"]),
  { num: 7, name: "NRST", category: "reset" },
  { num: 8, name: "VSSA", category: "ground" },
  { num: 9, name: "VDDA", category: "power" },
  { num: 10, name: "PA0", category: "analog", signal: "ADC1_IN5", label: "SOIL_MOIST", alt: ["TIM2_CH1", "USART2_CTS", "COMP1_INP"] },
  { num: 11, name: "PA1", category: "analog", signal: "ADC1_IN6", label: "VBAT_SENSE", alt: ["TIM2_CH2", "I2C1_SMBA", "SPI1_SCK"] },
  {
    num: 12,
    name: "PA2",
    category: "comm",
    signal: "USART2_TX",
    label: "LORA_TX",
    conflict: "USART2_TX 与 ADC1_IN7 (光照传感器) 同时占用",
    alt: ["ADC1_IN7", "TIM2_CH3", "LPUART1_TX", "COMP2_INM"],
  },
  { num: 13, name: "PA3", category: "comm", signal: "USART2_RX", label: "LORA_RX", alt: ["ADC1_IN8", "TIM2_CH4", "LPUART1_RX"] },
  idle(14, "PA4", ["ADC1_IN9", "DAC1_OUT1", "SPI1_NSS"]),
  { num: 15, name: "PA5", category: "gpio", signal: "GPIO_Output", label: "LED_STATUS", alt: ["ADC1_IN10", "TIM2_CH1", "SPI1_SCK"] },
  idle(16, "PA6", ["ADC1_IN11", "TIM1_BKIN", "SPI1_MISO"]),
  idle(17, "PA7", ["ADC1_IN12", "TIM1_CH1N", "SPI1_MOSI"]),
  { num: 18, name: "PB0", category: "gpio", signal: "GPIO_Input", label: "SOLAR_PG", alt: ["ADC1_IN15", "TIM1_CH2N"] },
  idle(19, "PB1", ["ADC1_IN16", "TIM1_CH3N"]),
  idle(20, "PB2", ["LPTIM1_OUT", "I2C3_SMBA"]),
  idle(21, "PB10", ["USART3_TX", "I2C2_SCL", "SPI2_SCK"]),
  idle(22, "PB11", ["USART3_RX", "I2C2_SDA"]),
  { num: 23, name: "VSS", category: "ground" },
  { num: 24, name: "VDD", category: "power" },
  idle(25, "PB12", ["SPI2_NSS", "TIM1_BKIN"]),
  idle(26, "PB13", ["SPI2_SCK", "I2C2_SCL"]),
  idle(27, "PB14", ["SPI2_MISO", "I2C2_SDA"]),
  idle(28, "PB15", ["SPI2_MOSI", "TIM1_CH3N"]),
  { num: 29, name: "PA8", category: "timer", signal: "TIM1_CH1", label: "PUMP_PWM", alt: ["LPTIM2_OUT", "RCC_MCO"] },
  idle(30, "PA9", ["USART1_TX", "TIM1_CH2", "I2C1_SCL"]),
  idle(31, "PA10", ["USART1_RX", "TIM1_CH3", "I2C1_SDA"]),
  idle(32, "PA11", ["TIM1_CH4", "CAN1_RX", "SPI1_MISO"]),
  idle(33, "PA12", ["TIM1_ETR", "CAN1_TX", "SPI1_MOSI"]),
  { num: 34, name: "PA13", category: "debug", signal: "SYS_SWDIO" },
  { num: 35, name: "VSS", category: "ground" },
  { num: 36, name: "VDD", category: "power" },
  { num: 37, name: "PA14", category: "debug", signal: "SYS_SWCLK" },
  idle(38, "PA15", ["SPI1_NSS", "TIM2_CH1", "USART2_RX"]),
  idle(39, "PB3", ["SYS_SWO", "SPI1_SCK"]),
  idle(40, "PB4", ["SPI1_MISO", "I2C3_SDA"]),
  idle(41, "PB5", ["SPI1_MOSI", "LPTIM1_IN1"]),
  { num: 42, name: "PB6", category: "comm", signal: "I2C1_SCL", label: "SHT30_SCL", alt: ["USART1_TX", "TIM16_CH1N"] },
  { num: 43, name: "PB7", category: "comm", signal: "I2C1_SDA", label: "SHT30_SDA", alt: ["USART1_RX", "TIM17_CH1N"] },
  { num: 44, name: "PH3", category: "reset", signal: "BOOT0" },
  idle(45, "PB8", ["I2C1_SCL", "CAN1_RX"]),
  idle(46, "PB9", ["I2C1_SDA", "CAN1_TX"]),
  { num: 47, name: "VSS", category: "ground" },
  { num: 48, name: "VDD", category: "power" },
];

/** Applies the AI proposal: move the LoRa UART from USART2 (PA2/PA3) to USART1 (PA9/PA10). */
export function applyUartProposal(pins: PinDef[]): PinDef[] {
  return pins.map((p) => {
    if (p.name === "PA2")
      return { ...p, category: "analog", signal: "ADC1_IN7", label: "LIGHT_SENSE", conflict: undefined };
    if (p.name === "PA3") return { num: p.num, name: p.name, category: "idle", alt: p.alt };
    if (p.name === "PA9") return { ...p, category: "comm", signal: "USART1_TX", label: "LORA_TX" };
    if (p.name === "PA10") return { ...p, category: "comm", signal: "USART1_RX", label: "LORA_RX" };
    return p;
  });
}

export function pinStats(pins: PinDef[]) {
  const io = pins.filter((p) => /^P[A-H]\d+$/.test(p.name));
  const used = io.filter((p) => p.category !== "idle");
  const conflicts = pins.filter((p) => p.conflict).length;
  return { io: io.length, used: used.length, conflicts };
}
