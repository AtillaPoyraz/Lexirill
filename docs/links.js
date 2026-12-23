// Add public, verified URLs only when the corresponding listing is live.
const listings = {
  apple: "https://apps.apple.com/tr/app/lexirill/id6850663601?l=tr",
  google: "",
};
for (const [key, label, allowed] of [
  [
    "apple",
    "Download on the App Store",
    /^https:\/\/apps\.apple\.com\/(?:[a-z]{2}\/)?app\/(?:[^/?]+\/)?id\d+(?:[/?].*)?$/,
  ],
  [
    "google",
    "Google Play",
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.atillapoyraz\.lexirill(?:&.*)?$/,
  ],
]) {
  if (!allowed.test(listings[key])) continue;
  const link = document.getElementById(key);
  link.href = listings[key];
  link.textContent = label;
  link.hidden = false;
}
