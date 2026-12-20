const COMPLIMENTARY: Record<string, string> = {
  "toumoh94@gmail.com": "d4884871-1366-49c9-bd15-e18934aaebff",
  "touslim40@gmail.com": "496e4410-e875-455f-a6fe-d797adf41b85",
  "tounassi40@gmail.com": "3060c897-cba7-4e96-933b-9def6600fa1f",
};

export function isComplimentaryAccount(email: string, userId: string): boolean {
  return COMPLIMENTARY[email.toLowerCase()] === userId;
}