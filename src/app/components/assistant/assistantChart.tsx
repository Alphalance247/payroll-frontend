"use client";
import { useId } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { ChatBlock } from "@/types/assistant";
import { formatCurrencyShort } from "@/app/utils/formatCurrency";
import TeamAxisTick from "@/app/components/analytics/teamAxisTick";

type ChartBlock = Extract<ChatBlock, { type: "chart" }>;

// Same colours the analytics charts use (salaryByTeamChart, payrollTrendChart,
// payroll.tsx donuts), so assistant charts match the rest of the app.
const BAR_COLORS = ["#54BCD5", "#EA7B17", "#3B82F6", "#8B5CF6"];
const LINE_COLORS = ["#6366F1", "#EA7B17", "#54BCD5", "#8B5CF6"];
const PIE_COLORS = [
  "#F5B971",
  "#78D6E0",
  "#2E6171",
  "#009BC0",
  "#EA7B17",
  "#8B5CF6",
];

// Width reserved per category so crowded charts scroll sideways instead of
// squashing their labels together.
const MIN_PX_PER_CATEGORY = 72;

const AssistantChart = ({ block }: { block: ChartBlock }) => {
  const { chartType, title, subtitle, summary, tags, xKey, series, data } =
    block;
  const currency = block.currency ?? "";
  const gradientId = `assistant-area-${useId().replace(/:/g, "")}`;

  // Nothing to plot: render nothing rather than an empty frame.
  if (data.length === 0 || series.length === 0) return null;

  const money = (value: number) => `${currency}${value.toLocaleString()}`;
  const tooltipFormatter = (
    value: unknown,
    name: unknown,
  ): [string, string] => [money(Number(value)), String(name)];

  // Series/category keys come from the backend and may contain spaces or
  // symbols, which break the `--color-*` CSS variables shadcn generates. Use
  // safe internal keys (s0, s1, ...) and keep the real names as labels.
  const seriesIds = series.map((_, i) => `s${i}`);
  const chartData = data.map((row) => {
    const out: Record<string, string | number> = { x: String(row[xKey] ?? "") };
    series.forEach((s, i) => {
      out[seriesIds[i]] = row[s.key] ?? 0;
    });
    return out;
  });

  const renderCartesian = () => {
    const isLine = chartType === "line";
    const palette = isLine ? LINE_COLORS : BAR_COLORS;
    const config = series.reduce<ChartConfig>((acc, s, i) => {
      acc[seriesIds[i]] = {
        label: s.label,
        color: palette[i % palette.length],
      };
      return acc;
    }, {});

    const maxWords = Math.max(
      ...chartData.map((row) => String(row.x).split(" ").length),
    );
    const xAxisHeight = 16 + maxWords * 14;
    const minWidth = chartData.length * MIN_PX_PER_CATEGORY;

    // Must be a plain array of keyed elements, NOT a <Fragment>: Recharts finds
    // its axes/grid/tooltip by scanning direct children, and its bundled
    // react-is can't recognise Fragments created by the React that Next.js
    // uses for the App Router, so everything inside a Fragment is silently
    // ignored (no axes, no grid labels).
    const axes = [
      <CartesianGrid key="grid" vertical={false} stroke="#E3E3E5" />,
      <XAxis
        key="x-axis"
        dataKey="x"
        tickLine={false}
        axisLine={false}
        interval={0}
        height={xAxisHeight}
        tick={<TeamAxisTick />}
      />,
      <YAxis
        key="y-axis"
        tickLine={false}
        axisLine={false}
        tick={{ fontSize: 12, fill: "#71717A" }}
        tickFormatter={(v: number) => `${currency}${formatCurrencyShort(v)}`}
        width={currency ? 56 : 44}
      />,
      <ChartTooltip
        key="tooltip"
        cursor={false}
        content={<ChartTooltipContent formatter={tooltipFormatter} />}
      />,
      ...(series.length > 1
        ? [<ChartLegend key="legend" content={<ChartLegendContent />} />]
        : []),
    ];

    return (
      <div className="overflow-x-auto">
        <ChartContainer
          config={config}
          className="h-64 w-full"
          style={{ minWidth }}
        >
          {isLine ? (
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                {seriesIds.map((id) => (
                  <linearGradient
                    key={id}
                    id={`${gradientId}-${id}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={`var(--color-${id})`}
                      stopOpacity={0.15}
                    />
                    <stop
                      offset="95%"
                      stopColor={`var(--color-${id})`}
                      stopOpacity={0}
                    />
                  </linearGradient>
                ))}
              </defs>
              {axes}
              {seriesIds.map((id) => (
                <Area
                  key={id}
                  dataKey={id}
                  type="monotone"
                  stroke={`var(--color-${id})`}
                  strokeWidth={1.5}
                  fill={`url(#${gradientId}-${id})`}
                  dot={false}
                />
              ))}
            </AreaChart>
          ) : (
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            >
              {axes}
              {seriesIds.map((id) => (
                <Bar
                  key={id}
                  dataKey={id}
                  fill={`var(--color-${id})`}
                  radius={4}
                  maxBarSize={48}
                />
              ))}
            </BarChart>
          )}
        </ChartContainer>
      </div>
    );
  };

  const renderPie = () => {
    // Pie charts plot a single series: the first one.
    const valueId = seriesIds[0];
    const slices = chartData.map((row, i) => ({
      id: `slice${i}`,
      label: String(row.x),
      value: Number(row[valueId]) || 0,
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));
    const total = slices.reduce((sum, s) => sum + s.value, 0);
    const config = slices.reduce<ChartConfig>((acc, s) => {
      acc[s.id] = { label: s.label, color: s.color };
      return acc;
    }, {});

    return (
      <div className="flex flex-col items-center gap-6">
        <ChartContainer
          config={config}
          className="w-full aspect-square max-h-[240px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name) => [
                    money(Number(value)),
                    String(config[name as string]?.label ?? name),
                  ]}
                />
              }
            />
            <Pie
              data={slices.map((s) => ({
                id: s.id,
                value: s.value,
                fill: `var(--color-${s.id})`,
              }))}
              dataKey="value"
              nameKey="id"
              innerRadius={70}
              outerRadius={100}
              strokeWidth={0}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy ?? 0) - 10}
                          className="fill-[#71717A] text-sm"
                        >
                          {series[0].label}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy ?? 0) + 14}
                          className="fill-[#2F2F33] text-xl font-semibold"
                        >
                          {currency}
                          {formatCurrencyShort(total)}
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>

        <ul className="w-full flex flex-col gap-3">
          {slices.map((s) => (
            <li key={s.id} className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-sm leading-5 text-[#2F2F33]">
                  {s.label}
                </span>
              </span>
              <span className="text-sm leading-5 text-[#2F2F33]">
                {currency}
                {formatCurrencyShort(s.value)}
                {total > 0 ? ` (${Math.round((s.value / total) * 100)}%)` : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <figure className="m-0 flex flex-col gap-4 rounded-lg border border-[#E3E3E5] bg-white p-4">
      {(title || subtitle) && (
        <figcaption className="flex flex-col gap-1">
          {title && (
            <span className="text-sm font-semibold leading-5 text-[#2F2F33]">
              {title}
            </span>
          )}
          {subtitle && (
            <span className="text-sm leading-5 text-[#71717A]">{subtitle}</span>
          )}
        </figcaption>
      )}

      {chartType === "pie" ? renderPie() : renderCartesian()}

      {summary && <p className="text-sm leading-5 text-[#3F3F46]">{summary}</p>}

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#F0F0F3] px-3 py-1 text-xs font-medium leading-5 text-[#52525B]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </figure>
  );
};

export default AssistantChart;
