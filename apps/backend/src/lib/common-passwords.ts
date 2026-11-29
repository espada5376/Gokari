/**
 * Liste réduite de mots de passe courants ou compromis d'au moins 12 caractères
 * (les plus courts sont déjà refusés par la longueur minimale).
 *
 * LIMITE CONNUE : cette liste embarquée est volontairement courte. Pour une
 * protection complète (3.4.1), la remplacer par une liste de référence plus
 * large (ex. extrait des 100 000 mots de passe les plus compromis) ou par une
 * vérification k-anonyme de type « Pwned Passwords ». Décision à arbitrer.
 */
export const COMMON_PASSWORDS = new Set<string>([
  '123456789012',
  '1234567890123',
  '12345678901234',
  '123456789123',
  '111111111111',
  '000000000000',
  '123123123123',
  '121212121212',
  '987654321098',
  '147258369147',
  'password1234',
  'password12345',
  'password123456',
  'passwordpassword',
  'password1234567',
  'qwertyuiop12',
  'qwertyuiopas',
  'qwerty123456',
  'qwertyqwerty',
  '1q2w3e4r5t6y',
  'azertyuiop12',
  'azerty123456',
  'azertyazerty',
  'azertyuiopqs',
  'a1z2e3r4t5y6',
  'motdepasse12',
  'motdepasse123',
  'motdepasse1234',
  'monmotdepasse',
  'monmotdepasse1',
  'iloveyou1234',
  'jetaime123456',
  'jetaimejetaime',
  'bonjour12345',
  'bonjourbonjour',
  'welcome12345',
  'welcome123456',
  'letmein12345',
  'administrator',
  'administrateur',
  'admin1234567',
  'adminadmin123',
  'changeme1234',
  'changemenow1',
  'abcdefghijkl',
  'abcdef123456',
  'abc123456789',
  'football1234',
  'baseball1234',
  'superman1234',
  'trustno1trustno1',
  'sunshine1234',
  'princess1234',
  'starwars1234',
  'whatever1234',
  'gokari123456',
  'gokaripassword',
  'gokari2026!!',
  'togo12345678',
  'lome12345678',
  'aaaaaaaaaaaa',
  'zzzzzzzzzzzz',
  'passw0rd1234',
  'p@ssw0rd1234',
  'p@ssword1234',
]);

export function isCommonPassword(password: string): boolean {
  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return true;
  // Un seul caractère répété : refusé quel que soit sa longueur.
  return /^(.)\1+$/.test(password);
}
