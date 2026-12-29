/** Days are counted where the company works, not where the server runs. Baku has no daylight saving time. */
export const TZ = 'Asia/Baku', DAY = 86_400_000;
export const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
