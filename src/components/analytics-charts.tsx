"use client";

import { Bar, BarChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

const salesData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const viewsData = [
    { name: 'Jan', "Gala 2024": 4000, "Wedding Fest": 2400 },
    { name: 'Feb', "Gala 2024": 3000, "Wedding Fest": 1398 },
    { name: 'Mar', "Gala 2024": 2000, "Wedding Fest": 9800 },
    { name: 'Apr', "Gala 2024": 2780, "Wedding Fest": 3908 },
    { name: 'May', "Gala 2024": 1890, "Wedding Fest": 4800 },
    { name: 'Jun', "Gala 2024": 2390, "Wedding Fest": 3800 },
    { name: 'Jul', "Gala 2024": 3490, "Wedding Fest": 4300 },
];

const chartConfigSales = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--primary))",
  },
  mobile: {
    label: "Mobile",
    color: "hsl(var(--accent))",
  },
};

const chartConfigViews = {
  "Gala 2024": {
    label: "Gala 2024",
    color: "hsl(var(--primary))",
  },
  "Wedding Fest": {
    label: "Wedding Fest",
    color: "hsl(var(--accent))",
  },
}

export function SalesChart() {
  return (
    <ChartContainer config={chartConfigSales} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={salesData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <YAxis />
        <Tooltip content={<ChartTooltipContent />} />
        <Legend content={<ChartLegend content={<ChartLegendContent />} />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}

export function ViewsChart() {
    return (
        <ChartContainer config={chartConfigViews} className="min-h-[200px] w-full">
            <LineChart
                data={viewsData}
            >
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend content={<ChartLegend content={<ChartLegendContent />} />} />
                <Line type="monotone" dataKey="Gala 2024" stroke="var(--color-Gala 2024)" />
                <Line type="monotone" dataKey="Wedding Fest" stroke="var(--color-Wedding Fest)" />
            </LineChart>
        </ChartContainer>
    );
}
