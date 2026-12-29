// Replaces the stand-in landing images with the original Stitch artwork.
// Run once from the project folder: npm run assets:stitch
import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");

const IMAGES = [
  {
    file: "hero_statue.png",
    size: "s1280",
    type: "png",
    url: "https://lh3.googleusercontent.com/aida/ALJJyrCGF3kIkFUQ8hw9jxX54q96CAMGE5IQ-6kYD3wHTfMX2zM8fIt0TnJF1mf5ayBeOZJbeGuPYF97TKnrTknPnanjRJRkVyMJXyJnUWs-SkEWdYQc9YqKlVfB9ffr0n39KuknRtBCPeitXvl-wW8IeEL_b2CVRfBP3FRMQLa6iE4E88n91WeJ7GJBPLMo-nON7YKta6-5CxUb73OCKx8QJDoGO8v7316RxEaYZHVPxnULYAauPSgZGuIEYDheLtdybWwy3Q",
  },
  {
    file: "hero_title_desktop.png",
    size: "s2048",
    type: "png",
    url: "https://lh3.googleusercontent.com/aida/ALJJyrB0OuwtkzcOU_q3mK6jGnAAfwkRqOGJV_PljaAH7rTMwiv9cstxpTJ0st08CEFBuIlrUSAy8qYhtjxuxUZEFcCneQAQQCD96keZ06HVBsLTQSgRNbZGwVKQKWDC3YyGHd_AGUi-nxwCjYGXWbkrX4bL_OuPXpPcXBZ7DuRMVm-iD9TWYOMxxVtrn1ay6Wvj429RfP56L5v9oQdUVM2cYc-5Nu0K_4EJxsZ0RoMvc8rR_mK4u7rPDNd51c_jOK3xZcZPeQ",
  },
  {
    file: "hero_title_mobile.png",
    size: "s1024",
    type: "png",
    url: "https://lh3.googleusercontent.com/aida/ALJJyrDgccgOVYVPY6h5vldGzNMecqcP2wvFZ9Yq84NqphBgyZYDy5qu3RFWtGkh7r07IGZBiORbkV_P_v09LIiVFT43aITEi658veooTCClF0Z9lCt6zkT-l32xh_g_jeiBKGPiFJc350E3gy5_6WLUWxcTSb7lB_ze0aojIqdsWsLRNcHjzG0fOFv2bGd4ZNkfAtx6hP9S-B4yfPHH5TeSc32FWqS6zpdYHtsYhGlcW3k9QkRnRfKmhqFf97k",
  },
  {
    file: "pricing_pond.jpg",
    size: "s1920-rj",
    type: "jpg",
    url: "https://lh3.googleusercontent.com/aida/ALJJyrC-zr0NNKj1wpyOUumROicyqGwdnrrK5UwOm0MnGcRgSERZdyERYg8uZefTdM82kL0nQ0apmIiycp_ZsYxaqW7DWs48VXWWFQ3Z4WsXuzl5HkK0Nyf54Wxe6yX2bKQYJno5VB50SL2ts_WeZ7Nk6OTAW3PczsuV6sNlcd5C50Ti6h4MeI-dPK81fMLvy9KbrEdxAjZcZ6Zv8fVxz3cKtkguM2lb1jVxSPezWr-ZtEXa2pyamQjOstrxFQ",
  },
  {
    file: "footer_hills.jpg",
    size: "s1920-rj",
    type: "jpg",
    url: "https://lh3.googleusercontent.com/aida/ALJJyrDNyxOS_0_4sUamoOD8HlaTy53Mp3VbU1-o3RypDxAYDawh4gnha3VwQInpGQYScaxzkBDiQ8YgL00aZDNN6nwwDFn1VlvqzH7QSJoPfUKbwuZhnAbK6nDIFz1PWUfxbvWTA6ziwSEFhEf2_9iJxU-_M7qWyVplox0zCMvABdMT2ykqQNMIZpA-W1F8c6Lo5gaRL_1Op5rSDTRGZoqbEV2coPo0VvrQ7gN8sBtzgikOnUIy6VcuZ_NxsVJ2r2-DPg1H",
  },
];

const isType = (buf, type) =>
  type === "png"
    ? buf.subarray(0, 4).toString("latin1") === "\x89PNG"
    : buf[0] === 0xff && buf[1] === 0xd8;

let failed = 0;
for (const { file, size, type, url } of IMAGES) {
  try {
    // Without a size suffix Google only returns a blurry 512px copy.
    const res = await fetch(`${url}=${size}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (!isType(buf, type)) throw new Error(`the response is not a ${type.toUpperCase()} image`);
    await writeFile(join(OUT_DIR, file), buf);
    console.log(`OK    ${file} (${Math.round(buf.length / 1024)} KB)`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL  ${file}: ${err.message}. The current image was kept.`);
  }
}
process.exitCode = failed ? 1 : 0;
