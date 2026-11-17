export type Skill = {
  id: string;
  icon: string;
  name: string;
  desc: string;
  tags: string[];
  on: boolean;
  inst: boolean;
  v: string;
  uses: number;
};

export const SKILLS: Skill[] = [
  { id: "pin", icon: "📌", name: "Pin Planner", desc: "Assigns pins and resolves conflicts.", tags: ["GPIO", "ADC"], on: true, inst: true, v: "2.3.0", uses: 1240 },
  { id: "clk", icon: "⏱️", name: "Clock Tree Solver", desc: "Finds PLL settings for a target SYSCLK.", tags: ["RCC", "PLL"], on: true, inst: true, v: "1.8.2", uses: 860 },
  { id: "lp", icon: "🔋", name: "Low-Power Advisor", desc: "Estimates battery life from Stop modes.", tags: ["PWR", "Stop"], on: true, inst: true, v: "1.4.1", uses: 512 },
  { id: "hal", icon: "⚙️", name: "HAL Code Gen", desc: "Writes init code from your pinout.", tags: ["HAL", "C"], on: true, inst: true, v: "3.0.4", uses: 2105 },
  { id: "ds", icon: "📖", name: "Datasheet Q&A", desc: "Answers from RM and datasheets.", tags: ["RM", "Docs"], on: true, inst: true, v: "2.1.0", uses: 1678 },
  { id: "bom", icon: "🧾", name: "BOM Checker", desc: "Checks parts against stock.", tags: ["BOM", "Community"], on: false, inst: false, v: "0.9.3", uses: 230 },
  { id: "lora", icon: "📡", name: "LoRaWAN Setup", desc: "Configures SUBGHZ and keys.", tags: ["SUBGHZ", "Community"], on: false, inst: false, v: "0.6.1", uses: 147 },
];

export function skillMd(s: Skill) {
  return ["---", `name: ${s.name}`, `version: ${s.v}`, `tags: [${s.tags.join(", ")}]`, "---", `# ${s.desc}`].join("\n");
}
