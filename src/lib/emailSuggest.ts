export const EMAIL_DOMAINS = [
  "gmail.com",
  "icloud.com",
  "outlook.com",
  "hotmail.com",
  "yahoo.com",
];

const KNOWN = new Set([
  ...EMAIL_DOMAINS,
  "live.com",
  "me.com",
  "mac.com",
  "msn.com",
  "mail.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "outlook.sa",
  "hotmail.co.uk",
  "yahoo.co.uk",
]);

function splitEmail(value: string) {
  const at = value.indexOf("@");

  return at === -1
    ? { local: value, domain: null }
    : { local: value.slice(0, at), domain: value.slice(at + 1) };
}

export function domainOptions(value: string) {
  const { local, domain } = splitEmail(value.trim().toLowerCase());

  if (!local || /\s/.test(local)) {
    return [];
  }

  if (domain === null || domain === "") {
    return EMAIL_DOMAINS;
  }

  if (EMAIL_DOMAINS.includes(domain)) {
    return [];
  }

  return EMAIL_DOMAINS.filter((option) => option.startsWith(domain));
}

export function withDomain(value: string, domain: string) {
  return `${splitEmail(value.trim()).local}@${domain}`;
}

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;

    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      previous = current;
    }
  }

  return row[b.length];
}

export function domainTypoFix(value: string) {
  const { local, domain } = splitEmail(value.trim().toLowerCase());

  if (!local || !domain || KNOWN.has(domain) || domain.length < 5) {
    return null;
  }

  let best: string | null = null;
  let bestDistance = 3;

  for (const option of EMAIL_DOMAINS) {
    const gap = distance(domain, option);

    if (gap > 0 && gap < bestDistance) {
      best = option;
      bestDistance = gap;
    }
  }

  return best;
}
