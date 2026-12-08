// Stand-in for a shadcn project's lib/utils, so the registry source type-checks here.
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}
