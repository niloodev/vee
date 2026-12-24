"use client";

import { Container, Grid, Stack, StatTile } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { FeaturedRow } from "@/shared/components/organisms/FeaturedRow";

import { useDashboardView } from "./DashboardView.hook";
import type { DashboardViewProps } from "./DashboardView.types";

export function DashboardView({
  toolbar,
  eyebrow,
  heading,
  subtitle,
  scrollKey,
  stats,
  featured,
  onOpen,
  onAction,
  menuOf,
  children,
}: DashboardViewProps) {
  const { scrollRef } = useDashboardView(scrollKey);

  return (
    <main
      ref={scrollRef}
      tabIndex={-1}
      className="relative flex flex-1 flex-col overflow-y-auto outline-none [scrollbar-gutter:stable]"
    >
      {toolbar}
      <Container size="lg" className="flex flex-col py-12">
        <div className="mb-8 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-accent-text">
            <span aria-hidden className="h-1.5 w-1.5 bg-accent" />
            {eyebrow}
          </div>
          <h1
            data-page-title
            tabIndex={-1}
            className="font-pixel truncate text-[52px] leading-none text-text-strong outline-none"
          >
            {heading}
          </h1>
          <p role="status" className="text-[12.5px] text-text-dim">
            {subtitle}
          </p>
        </div>

        {stats && (
          <div className="mb-[30px]">
            <Grid min="13rem" columns={4} gap={4}>
              {stats.map((stat) => (
                <StatTile
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  unit={stat.value === "-" ? undefined : stat.unit}
                  icon={<Icon name={stat.icon} size={13} />}
                  tone={stat.tone}
                />
              ))}
            </Grid>
          </div>
        )}

        {featured && featured.items.length > 0 && (
          <FeaturedRow
            featured={featured}
            onOpen={onOpen}
            onAction={onAction}
            menuOf={menuOf}
          />
        )}

        <Stack gap={4}>{children}</Stack>
      </Container>
    </main>
  );
}
