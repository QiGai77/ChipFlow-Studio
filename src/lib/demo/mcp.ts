export type McpServer = {
  name: string;
  transport: "stdio" | "http";
  ms: number | null;
  on: boolean;
  error?: string;
  tools: string[];
  isNew?: boolean;
};

export const MCP_SERVERS: McpServer[] = [
  {
    name: "stm32-cubemx",
    transport: "stdio",
    ms: 38,
    on: true,
    tools: ["get_pinout", "set_pin_mode", "solve_clock", "generate_code", "list_mcus", "list_peripherals", "enable_peripheral", "set_dma", "set_nvic", "check_conflicts", "estimate_power", "export_ioc"],
  },
  { name: "datasheet-rag", transport: "http", ms: 120, on: true, tools: ["search_datasheets", "get_section", "find_register", "get_timing", "compare_parts", "cite_page"] },
  {
    name: "kicad-bridge",
    transport: "stdio",
    ms: 54,
    on: true,
    tools: ["open_project", "list_symbols", "place_component", "route_net", "get_netlist", "run_erc", "run_drc", "export_bom", "export_gerbers"],
  },
  { name: "jlink-flash", transport: "stdio", ms: 22, on: true, tools: ["list_probes", "flash_firmware", "erase_chip", "read_memory", "reset_target"] },
  {
    name: "octopart",
    transport: "http",
    ms: null,
    on: false,
    error: "auth expired",
    tools: ["search_parts", "get_pricing", "get_stock", "find_alternates", "get_lifecycle"],
  },
];

export const DEFAULT_MCP_COMMAND = "npx -y @chipflow/mcp-stm32";
