"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";

const skills = [
  { category: "方案与选型", items: [
    { name: "/req", desc: "需求分析", icon: "📋" },
    { name: "/chip-select", desc: "芯片选型", icon: "🔍" },
    { name: "/arch", desc: "架构设计", icon: "🏗️" },
    { name: "/compare", desc: "方案对比", icon: "⚖️" },
    { name: "/research", desc: "技术调研", icon: "📚" },
    { name: "/risk", desc: "风险分析", icon: "⚠️" },
  ]},
  { category: "硬件设计", items: [
    { name: "/schematic", desc: "原理图设计", icon: "📐" },
    { name: "/pinmap", desc: "管脚分配", icon: "📌" },
    { name: "/clock", desc: "时钟树配置", icon: "🕐" },
    { name: "/power", desc: "电源设计", icon: "⚡" },
    { name: "/pcb", desc: "PCB 布局", icon: "🟩" },
    { name: "/si", desc: "信号完整性", icon: "〰️" },
    { name: "/emc", desc: "EMC/EMI", icon: "🛡️" },
    { name: "/thermal", desc: "热分析", icon: "🌡️" },
  ]},
  { category: "生产与验证", items: [
    { name: "/bom", desc: "BOM 生成", icon: "📊" },
    { name: "/cost", desc: "成本估算", icon: "💰" },
    { name: "/procure", desc: "元件采购", icon: "🛒" },
    { name: "/gerber", desc: "Gerber 审查", icon: "📄" },
    { name: "/dfm", desc: "DFM 检查", icon: "✅" },
    { name: "/testpoint", desc: "测试点规划", icon: "🔬" },
  ]},
  { category: "固件与软件", items: [
    { name: "/driver", desc: "外设驱动生成", icon: "💻" },
    { name: "/rtos", desc: "RTOS 配置", icon: "⏱️" },
    { name: "/bootloader", desc: "Bootloader 设计", icon: "🚀" },
  ]},
];

export default function MarketPage() {
  return (
    <AppShell>
      <div className="pt-10">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/skills" aria-label="Back to Skills" className="glass grid size-11 place-items-center rounded-full">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-serif text-[40px] leading-tight font-semibold">Skill 中心</h1>
            <p className="text-[15px] text-foreground/70">23 个内置 Skill，覆盖硬件开发全流程</p>
          </div>
        </div>

        <input placeholder="搜索 Skill…" aria-label="搜索 Skill" className="glass mb-8 h-11 w-full max-w-[400px] px-4 text-[14px] text-foreground placeholder:text-foreground/55 outline-none" />

        <div className="space-y-8">
          {skills.map((group) => (
            <div key={group.category}>
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-foreground/65 mb-3">{group.category}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.items.map((skill) => (
                  <div
                    key={skill.name}
                    className="glass flex items-center gap-3 p-4 cursor-pointer transition-transform hover:-translate-y-0.5"
                  >
                    <span className="text-2xl">{skill.icon}</span>
                    <div>
                      <div className="font-mono text-[14px] font-medium text-foreground">{skill.name}</div>
                      <div className="text-[12px] text-foreground/65">{skill.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
