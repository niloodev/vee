import { SectionHead, Stack } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { FeaturedCard } from "@/shared/components/molecules";

import type { FeaturedRowProps } from "./FeaturedRow.types";

export function FeaturedRow({
  featured,
  onOpen,
  onAction,
  menuOf,
}: FeaturedRowProps) {
  return (
    <Stack
      as="section"
      gap={3}
      aria-label={featured.title}
      className="mb-[34px]"
    >
      <SectionHead
        level={2}
        icon={<Icon name={featured.icon} size={16} />}
        title={featured.title}
        count={featured.items.length}
      />
      <div className="grid grid-flow-col [grid-auto-columns:minmax(320px,1fr)] gap-4 overflow-x-auto px-0.5 pb-3.5 pt-1.5">
        {featured.items.map((item) => (
          <FeaturedCard
            key={item.id}
            model={item}
            onOpen={() => onOpen(item.id)}
            onAction={() => onAction(item.id)}
            menu={() => menuOf(item.id)}
          />
        ))}
      </div>
    </Stack>
  );
}
