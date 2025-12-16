"use client";

import { Bar, BarChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

const salesData = [
  { month: "Janvier", desktop: 186, mobile: 80 },
  { month: "Février", desktop: 305, mobile: 200 },
  { month: "Mars", desktop: 237, mobile: 120 },
  { month: "Avril", desktop: 73, mobile: 190 },
  { month: "Mai", desktop: 209, mobile: 130 },
  { month: "Juin", desktop: 214, mobile: 140 },
];

const viewsData = [
    { name: 'Jan', "Gala 2024": 4000, "Festival Mariage": 2400 },
    { name: 'Fév', "Gala 2024": 3000, "Festival Mariage": 1398 },
    { name: 'Mar', "Gala 2024": 2000, "Festival Mariage": 9800 },
    { name: 'Avr', "Gala 2024": 2780, "Festival Mariage": 3908 },
    { name: 'Mai', "Gala 2024": 1890, "Festival Mariage": 4800 },
    { name: 'Jui', "Gala 2024": 2390, "Festival Mariage": 3800 },
    { name: 'Juil', "Gala 2024": 3490, "Festival Mariage": 4300 },
];

const chartConfigSales = {
  desktop: {
    label: "Bureau",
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
  "Festival Mariage": {
    label: "Festival Mariage",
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
                <Line type="monotone" dataKey="Festival Mariage" stroke="var(--color-Festival Mariage)" />
            </LineChart>
        </ChartContainer>
    );
}
