import path from "node:path";
import process from "node:process";
import puppeteer from "puppeteer-core";

const EDGE_PATH_DEFAULT =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const url = process.env.URL ?? "http://localhost:3000/";
const out =
  process.env.OUT ?? path.resolve(process.cwd(), "industrial-lms-ui-demo.png");
const executablePath = process.env.EDGE_PATH ?? EDGE_PATH_DEFAULT;

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--disable-gpu"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  // Don't wait for network idle: Next dev uses websockets for HMR.
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: out, fullPage: true });
  // eslint-disable-next-line no-console
  console.log(`Saved screenshot: ${out}`);
} finally {
  await browser.close();
}


