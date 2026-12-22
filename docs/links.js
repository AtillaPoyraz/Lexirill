// Add public, verified URLs only when the corresponding listing is live.
const listings = {
  apple: "",
  google: "",
  coffee: "",
};
for (const [key, label, allowed] of [
  [
    "apple",
    "App Store",
    /^https:\/\/apps\.apple\.com\/(?:[a-z]{2}\/)?app\/(?:[^/?]+\/)?id\d+(?:[/?].*)?$/,
  ],
  [
    "google",
    "Google Play",
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.atillapoyraz\.lexirill(?:&.*)?$/,
  ],
  [
    "coffee",
    "Buy me a coffee",
    /^https:\/\/(?:www\.)?buymeacoffee\.com\/[a-zA-Z0-9_-]+\/?$/,
  ],
]) {
  if (!allowed.test(listings[key])) continue;
  const link = document.getElementById(key);
  link.href = listings[key];
  link.textContent = label;
  link.hidden = false;
}
