"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Indicators move on every arrow key, so they settle fast with barely any overshoot.
const INDICATOR_SPRING = {
  type: "spring",
  duration: 0.3,
  bounce: 0.1,
} as const;

export type MorphingNavItem = {
  value: string;
  label: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  /** When set, the item renders as a link instead of a button. */
  href?: string;
  disabled?: boolean;
};

export type MorphingNavProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  items: MorphingNavItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Element used for items with an `href`, e.g. Next.js `Link`. */
  linkAs?: React.ElementType<React.ComponentProps<"a">>;
  itemClassName?: string;
  indicatorClassName?: string;
  /** Label shown on the overflow dropdown trigger button. */
  moreLabel?: React.ReactNode;
  /** Group items from the start instead of spreading them edge-to-edge. */
  compact?: boolean;
};

export function MorphingNav({
  items,
  value,
  defaultValue,
  onValueChange,
  linkAs: LinkComponent = "a",
  className,
  itemClassName,
  indicatorClassName,
  moreLabel = "More",
  compact = false,
  ...props
}: MorphingNavProps) {
  const indicatorId = useId();
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureItemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const measureMoreRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue ?? items[0]?.value,
  );
  const [visibleCount, setVisibleCount] = useState(items.length);
  const activeValue = value ?? uncontrolledValue;
  // Links navigate with Tab; buttons behave as a single-choice group with arrow keys.
  const isLinkGroup = items.some((item) => item.href);
  // A nav landmark only makes sense when the items are links.
  const Root = (isLinkGroup ? "nav" : "div") as "div";

  const calculateOverflow = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const styles = getComputedStyle(container);
    const paddingX =
      (parseFloat(styles.paddingLeft) || 0) +
      (parseFloat(styles.paddingRight) || 0);
    const gap = parseFloat(styles.columnGap) || 0;
    const availableWidth = Math.max(0, container.clientWidth - paddingX);

    const widths = items.map((_, index) => {
      const el = measureItemRefs.current[index];
      return el ? Math.ceil(el.getBoundingClientRect().width) : 0;
    });
    const moreWidth = measureMoreRef.current
      ? Math.ceil(measureMoreRef.current.getBoundingClientRect().width)
      : 0;

    const totalAll =
      widths.reduce((sum, width) => sum + width, 0) +
      Math.max(0, items.length - 1) * gap;

    if (totalAll <= availableWidth) {
      setVisibleCount((prev) => (prev === items.length ? prev : items.length));
      return;
    }

    let used = 0;
    let count = 0;
    for (let i = 0; i < widths.length; i++) {
      const nextUsed = used + (i > 0 ? gap : 0) + widths[i];
      const neededWithMore = nextUsed + gap + moreWidth;
      if (neededWithMore <= availableWidth) {
        used = nextUsed;
        count = i + 1;
      } else {
        break;
      }
    }

    setVisibleCount((prev) => (prev === count ? prev : count));
  }, [items]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    calculateOverflow();

    const observer = new ResizeObserver(calculateOverflow);
    observer.observe(container);

    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) calculateOverflow();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [calculateOverflow]);

  const visibleItems = items.slice(0, visibleCount);
  const overflowItems = items.slice(visibleCount);
  const isMoreActive = overflowItems.some((item) => item.value === activeValue);

  const select = (next: string) => {
    if (value === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (isLinkGroup || visibleItems.length === 0) return;
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();

    for (let offset = 1; offset <= visibleItems.length; offset++) {
      const nextIndex =
        (index + step * offset + visibleItems.length) % visibleItems.length;
      if (!visibleItems[nextIndex].disabled) {
        select(visibleItems[nextIndex].value);
        itemRefs.current[nextIndex]?.focus();
        return;
      }
    }
  };

  const itemBaseClasses = cn(
    "relative shrink-0 px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
    itemClassName,
  );

  return (
    <Root
      data-slot="morphing-nav"
      className={cn("relative flex w-full", className)}
      {...props}
    >
      {/* Hidden measurement row so widths stay accurate across resizes */}
      <div
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 flex w-max items-center"
      >
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <span
              key={`measure-${item.value}-${index}`}
              ref={(node) => {
                measureItemRefs.current[index] = node;
              }}
              className={itemBaseClasses}
            >
              <span className="flex items-center gap-2">
                {Icon && <Icon className="size-4 shrink-0" />}
                {item.label}
              </span>
            </span>
          );
        })}
        <span ref={measureMoreRef} className={itemBaseClasses}>
          <span className="flex items-center gap-1.5">
            {moreLabel}
            <ChevronDown className="size-4 shrink-0" />
          </span>
        </span>
      </div>

      <div
        ref={containerRef}
        role={isLinkGroup ? undefined : "radiogroup"}
        className={cn(
          "flex w-full items-center gap-2 overflow-hidden bg-background p-2",
          compact ? "justify-start" : "justify-between",
        )}
      >
        {visibleItems.map((item, index) => {
          const isActive = item.value === activeValue;
          const Icon = item.icon;
          const content = (
            <>
              {isActive && (
                <motion.span
                  layoutId={indicatorId}
                  aria-hidden
                  className={cn(
                    "absolute inset-0  bg-primary",
                    indicatorClassName,
                  )}
                  transition={reduceMotion ? { duration: 0 } : INDICATOR_SPRING}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {Icon && <Icon className="size-4 shrink-0" />}
                {item.label}
              </span>
            </>
          );
          const itemClasses = cn(
            itemBaseClasses,
            isActive
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          );

          if (item.href) {
            return (
              <LinkComponent
                key={`${item.value}-${index}`}
                ref={(node: HTMLAnchorElement | null) => {
                  itemRefs.current[index] = node;
                }}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-disabled={item.disabled || undefined}
                onClick={() => select(item.value)}
                className={itemClasses}
              >
                {content}
              </LinkComponent>
            );
          }

          return (
            <button
              key={`${item.value}-${index}`}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={isActive}
              tabIndex={isActive || (!visibleItems.some((v) => v.value === activeValue) && index === 0) ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={itemClasses}
            >
              {content}
            </button>
          );
        })}

        {overflowItems.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              type="button"
              className={cn(
                itemBaseClasses,
                "cursor-pointer",
                isMoreActive
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isMoreActive && (
                <motion.span
                  layoutId={indicatorId}
                  aria-hidden
                  className={cn(
                    "absolute inset-0 bg-primary",
                    indicatorClassName,
                  )}
                  transition={reduceMotion ? { duration: 0 } : INDICATOR_SPRING}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {moreLabel}
                <ChevronDown className="size-4 shrink-0" />
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto min-w-44">
              {overflowItems.map((item, index) => {
                const isActive = item.value === activeValue;
                const Icon = item.icon;
                const itemContent = (
                  <>
                    {Icon && <Icon className="size-4 shrink-0" />}
                    <span className="flex-1 truncate">{item.label}</span>
                    {isActive && (
                      <Check className="ml-2 size-4 shrink-0 text-primary" />
                    )}
                  </>
                );

                if (item.href) {
                  return (
                    <DropdownMenuItem
                      key={`overflow-${item.value}-${index}`}
                      disabled={item.disabled}
                      render={<LinkComponent href={item.href} />}
                      onClick={() => select(item.value)}
                    >
                      {itemContent}
                    </DropdownMenuItem>
                  );
                }

                return (
                  <DropdownMenuItem
                    key={`overflow-${item.value}-${index}`}
                    disabled={item.disabled}
                    onClick={() => select(item.value)}
                  >
                    {itemContent}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Root>
  );
}
