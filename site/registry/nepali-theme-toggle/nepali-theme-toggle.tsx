"use client";
// The light and dark toggle drawn from the sun and moon of Nepal's flag, for React with Tailwind CSS
// and next-themes (the shadcn/ui setup). Four variants, four sizes, five page transitions.
// From nepali-theme-toggle (https://nepali-theme-toggle.sanam.me), MIT.

import { useTheme } from "next-themes";
import * as React from "react";
import { flushSync } from "react-dom";
import { runThemeTransition, type ThemeTransition } from "@/lib/theme-transition";
import { cn } from "@/lib/utils";

// The emblems, drawn to Schedule 1 of the Constitution of Nepal, in the flag's own units.
const SUN_RAYS =
  "M2.108 7.866L0 12.84L-2.108 7.866ZM-2.108 7.866L-6.42 11.12L-5.758 5.758ZM-5.758 5.758L-11.12 6.42L-7.866 2.108ZM-7.866 2.108L-12.84 0L-7.866-2.108ZM-7.866-2.108L-11.12-6.42L-5.758-5.758ZM-5.758-5.758L-6.42-11.12L-2.108-7.866ZM-2.108-7.866L0-12.84L2.108-7.866ZM2.108-7.866L6.42-11.12L5.758-5.758ZM5.758-5.758L11.12-6.42L7.866-2.108ZM7.866-2.108L12.84 0L7.866 2.108ZM7.866 2.108L11.12 6.42L5.758 5.758ZM5.758 5.758L6.42 11.12L2.108 7.866Z";
const MOON_CRESCENT = "M-11.95 23.483A12.84 12.84 0 0 0 11.95 23.483A11.95 11.95 0 0 1-11.95 23.483Z";
const MOON_RAYS =
  "M2.128 23.907L1.507 21.47L0 23.484ZM3.932 25.113L4.291 22.623L2.128 23.907ZM5.138 26.917L6.422 24.754L3.932 25.113ZM5.561 29.045L7.575 27.538L5.138 26.917ZM5.138 31.173L7.575 30.552L5.561 29.045ZM3.932 32.977L6.422 33.336L5.138 31.173ZM0 23.484L-1.507 21.47L-2.128 23.907ZM-2.128 23.907L-4.291 22.623L-3.932 25.113ZM-3.932 25.113L-6.422 24.754L-5.138 26.917ZM-5.138 26.917L-7.575 27.538L-5.561 29.045ZM-5.561 29.045L-7.575 30.552L-5.138 31.173ZM-5.138 31.173L-6.422 33.336L-3.932 32.977Z";
const FLAG_POINTS = "0,1.3333 1,1.3333 0.2929,0.6262 1,0.6262 0,0";

function SunGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-13 -13 26 26" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <circle r="8.143" />
      <path d={SUN_RAYS} />
    </svg>
  );
}

function MoonGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-12.5 15.95 25 25" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d={MOON_CRESCENT} />
      <circle cy="29.045" r="5.561" />
      <path d={MOON_RAYS} />
    </svg>
  );
}

function SystemGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-13 -13 26 26" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M0-11A11 11 0 0 1 0 11Z" />
      <circle r="9.6" fill="none" stroke="currentColor" strokeWidth="2.8" />
    </svg>
  );
}

const SIZES = { sm: "text-[1.5rem]", md: "text-[2rem]", lg: "text-[2.5rem]", xl: "text-[3.5rem]" } as const;
const EASE = "duration-[450ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none";
const CRIMSON = "bg-[var(--ntt-crimson,#dc143c)] text-[var(--ntt-emblem,#fff)]";
// night="dim": a deep crimson knob and a softer emblem while the theme is dark.
const CRIMSON_NIGHT = "bg-[var(--ntt-crimson-night,#7a1129)] text-[var(--ntt-emblem-night,#f3e4e7)]";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const TRACK = "border border-current/20 bg-current/8 hover:border-current/45";

export interface NepaliThemeToggleProps {
  variant?: "switch" | "button" | "segmented" | "flag";
  size?: keyof typeof SIZES;
  transition?: ThemeTransition;
  /** The page transition's length in milliseconds. Default per transition, or --ntt-page-duration. */
  duration?: number;
  /** The page transition's easing, any CSS easing function. Default per transition, or --ntt-page-ease. */
  easing?: string;
  /** "dim" draws the knob in a deep crimson while the theme is dark. */
  night?: "dim";
  /** The accessible name. Default "Dark theme" ("Theme" for the segmented variant). */
  label?: string;
  className?: string;
}

export function NepaliThemeToggle({
  variant = "switch",
  size = "md",
  transition = "fade",
  duration,
  easing,
  night,
  label,
  className,
}: NepaliThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  // Before hydration the theme is unknown on the server: draw light, then settle.
  const dark = mounted && resolvedTheme === "dark";
  const knob = night === "dim" && dark ? CRIMSON_NIGHT : CRIMSON;
  const preference = mounted ? (theme ?? "system") : "system";

  const pick = (next: "light" | "dark" | "system", from: HTMLElement) => {
    const to =
      next === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : next;
    // next-themes applies the class in an effect, so flush it inside the transition's update.
    const update = () => flushSync(() => setTheme(next));
    if (to === resolvedTheme) return update();
    void runThemeTransition(transition, update, { from, to, duration, easing });
  };
  const flip = (event: React.MouseEvent<HTMLElement>) => pick(dark ? "light" : "dark", event.currentTarget);

  const sun = cn(
    "col-start-1 row-start-1 transition-[opacity,transform]",
    EASE,
    dark && "rotate-90 scale-60 opacity-0",
  );
  const moon = cn(
    "col-start-1 row-start-1 transition-[opacity,transform]",
    EASE,
    !dark && "-rotate-90 scale-60 opacity-0",
  );

  if (variant === "segmented") {
    const options = [
      { value: "light", name: "Light", Glyph: SunGlyph },
      { value: "system", name: "System", Glyph: SystemGlyph },
      { value: "dark", name: "Dark", Glyph: MoonGlyph },
    ] as const;
    const index = options.findIndex((option) => option.value === preference);
    return (
      <div
        role="radiogroup"
        aria-label={label ?? "Theme"}
        className={cn(
          "relative inline-flex h-[1em] w-[3em] items-center rounded-full p-[0.0833em] align-middle leading-none",
          TRACK,
          SIZES[size],
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-[0.125em] size-[0.8333em] translate-x-[calc(var(--pick)*0.9167em)] rounded-full shadow-sm transition-transform rtl:right-[0.125em] rtl:left-auto rtl:translate-x-[calc(var(--pick)*-0.9167em)]",
            knob,
            EASE,
          )}
          style={{ "--pick": Math.max(index, 0) } as React.CSSProperties}
        />
        {options.map(({ value, name, Glyph }) => (
          // biome-ignore lint/a11y/useSemanticElements: a segmented control; buttons with the radio role and roving focus, as in the ARIA radio group pattern
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={preference === value}
            aria-label={name}
            tabIndex={preference === value ? 0 : -1}
            onClick={(event) => pick(value, event.currentTarget)}
            onKeyDown={(event) => {
              const rtl = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
              const buttons = Array.from(
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [],
              );
              const at = buttons.indexOf(event.currentTarget);
              const target = {
                ArrowRight: at + rtl,
                ArrowLeft: at - rtl,
                ArrowDown: at + 1,
                ArrowUp: at - 1,
                Home: 0,
                End: buttons.length - 1,
              }[event.key];
              if (target === undefined) return;
              event.preventDefault();
              const next = buttons[(target + buttons.length) % buttons.length];
              next?.focus();
              next?.click();
            }}
            className={cn(
              "relative grid h-full flex-1 cursor-pointer place-items-center rounded-full text-current/60 transition-colors hover:text-current aria-checked:text-[var(--ntt-emblem,#fff)]",
              FOCUS,
            )}
          >
            <Glyph className="size-[0.48em]" />
          </button>
        ))}
      </div>
    );
  }

  if (variant === "flag") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label={label ?? "Dark theme"}
        onClick={flip}
        className={cn(
          "inline-grid h-[1.3em] w-[0.99em] cursor-pointer place-items-center align-middle leading-none transition-transform hover:-rotate-3 active:scale-95",
          FOCUS,
          SIZES[size],
          className,
        )}
      >
        <svg viewBox="-.04 -.04 1.08 1.4133" aria-hidden="true" className="size-full overflow-visible">
          <polygon
            points={FLAG_POINTS}
            fill="var(--ntt-crimson,#dc143c)"
            stroke="var(--ntt-blue,#003893)"
            strokeWidth=".07"
          />
          <g
            className={cn(
              "origin-center transition-[opacity,transform] [transform-box:fill-box]",
              EASE,
              !dark && "-rotate-[25deg] scale-[.82] opacity-35",
            )}
            fill="var(--ntt-emblem,#fff)"
          >
            <g transform="translate(.25 .42) scale(.0125) translate(0 -28.2)">
              <path d={MOON_CRESCENT} />
              <circle cy="29.045" r="5.561" />
              <path d={MOON_RAYS} />
            </g>
          </g>
          <g
            className={cn(
              "origin-center transition-[opacity,transform] [transform-box:fill-box]",
              EASE,
              dark && "rotate-60 scale-[.82] opacity-35",
            )}
            fill="var(--ntt-emblem,#fff)"
          >
            <g transform="translate(.25 1.005) scale(.0135)">
              <circle r="8.143" />
              <path d={SUN_RAYS} />
            </g>
          </g>
        </svg>
      </button>
    );
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label={label ?? "Dark theme"}
        onClick={flip}
        className={cn(
          "inline-grid size-[1em] cursor-pointer place-items-center rounded-full align-middle leading-none shadow-[inset_0_0_0_0.07em_var(--ntt-blue,#003893)] transition-transform hover:scale-105 active:scale-95",
          knob,
          FOCUS,
          SIZES[size],
          className,
        )}
      >
        <SunGlyph className={cn("size-[0.62em]", sun)} />
        <MoonGlyph className={cn("size-[0.62em]", moon)} />
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label ?? "Dark theme"}
      onClick={flip}
      className={cn(
        "relative inline-block h-[1em] w-[1.8333em] shrink-0 cursor-pointer rounded-full align-middle leading-none transition-colors",
        TRACK,
        FOCUS,
        SIZES[size],
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 left-[0.0833em] grid size-[0.75em] -translate-y-1/2 place-items-center rounded-full shadow-sm transition-transform rtl:right-[0.0833em] rtl:left-auto",
          knob,
          EASE,
          dark && "translate-x-[0.8333em] rtl:-translate-x-[0.8333em]",
        )}
      >
        <SunGlyph className={cn("size-[0.58em]", sun)} />
        <MoonGlyph className={cn("size-[0.58em]", moon)} />
      </span>
    </button>
  );
}
