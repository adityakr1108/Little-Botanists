export function resetPasswordScore(password) {
  const characters = Array.from(password);
  const length = characters.length;
  if (length < 8 || length > 16 || /\p{Cs}/u.test(password)) return 0;
  if (/password|passw0rd|qwerty|123456|letmein|changeme|welcome/i.test(password)) return 1;

  const groups = [/[\p{Ll}\p{Lo}]/u, /\p{Lu}/u, /\p{N}/u, /[\p{P}\p{S}]/u]
    .filter(group => group.test(password)).length;
  const distinct = new Set(characters).size;
  if (length >= 12 && distinct >= 8 && groups >= 3) return 3;
  if (distinct >= 6 && (groups >= 2 || length >= 12)) return 2;
  return 1;
}

export function passwordPolicyIssue(password) {
  const score = resetPasswordScore(password);
  if (!score) return "Use a password with 8 to 16 characters.";
  if (score === 1) return "Choose a moderate or strong password. Avoid common words and repeated characters.";
  return "";
}
