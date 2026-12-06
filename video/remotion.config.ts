/**
 * Note: When using the Node.JS APIs (scripts/render-*.mjs), this file doesn't
 * apply; the scripts pass the same options directly.
 */
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Reuse the site's assets (fonts, photos, roundel) instead of copying them.
Config.setPublicDir("../public");
// Use an existing Chrome/Chromium instead of downloading one, where needed
// (e.g. a sandbox without access to Remotion's download host).
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
