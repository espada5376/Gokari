/** Lecture minimale d'arguments --cle valeur. */
export function readArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg.startsWith('--')) {
      const [key, inline] = arg.slice(2).split('=', 2) as [string, string | undefined];
      if (inline !== undefined) out[key] = inline;
      else if (argv[i + 1] && !argv[i + 1]!.startsWith('--')) out[key] = argv[++i]!;
      else out[key] = 'true';
    }
  }
  return out;
}
