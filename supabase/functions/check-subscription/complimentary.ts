const COMPLIMENTARY = ["toumoh94@gmail.com", "touslim40@gmail.com", "tounassi40@gmail.com"];

export function isComplimentaryAccount(email: string): boolean {
  return COMPLIMENTARY.includes(email.toLowerCase());
}