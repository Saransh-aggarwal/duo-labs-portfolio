import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3000";

async function main() {
  // 1. Public Light default HTML & all 5 nav links
  const homeRes = await fetch(`${BASE}/`);
  assert.equal(homeRes.status, 200, "GET / should return 200");
  const homeHtml = await homeRes.text();
  assert.ok(homeHtml.includes('data-theme="light"'), "Default theme must be light");
  assert.ok(homeHtml.includes('id="experience"'), "Experience section should render by default");
  assert.ok(homeHtml.includes('data-nav-key="experience"'), "Experience nav tab should render");
  assert.ok(homeHtml.includes("SynthFlow Studio"), "Project 1 should render");
  assert.ok(homeHtml.includes("Telemetry Whiteboard"), "Project 3 should render");

  // 2. Compiled CSS includes Tailwind utilities
  const cssMatch = homeHtml.match(/\/_next\/static\/chunks\/[^"]+\.css/);
  assert.ok(cssMatch, "HTML must reference compiled CSS chunk");
  const cssRes = await fetch(`${BASE}${cssMatch[0]}`);
  assert.equal(cssRes.status, 200, "CSS chunk must return 200");
  const cssText = await cssRes.text();
  assert.ok(cssText.includes(".grid{"), "Compiled CSS must contain .grid");
  assert.ok(cssText.includes(".flex{"), "Compiled CSS must contain .flex");
  assert.ok(cssText.includes(".hidden{"), "Compiled CSS must contain .hidden");

  // 3. Optimized image endpoint works
  const imgRes = await fetch(
    `${BASE}/_next/image?url=%2Fimages%2Fproject-synth.jpg&w=640&q=75`
  );
  assert.equal(imgRes.status, 200, "Image optimizer should return 200");

  // 4. Contact form POST stores inquiry
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      senderName: "E2E Verifier",
      senderEmail: "e2e@example.com",
      budgetRange: "$4k MVP",
      brief: "Automated E2E verification message for DUO // LABS inbox.",
    }),
  });
  assert.equal(contactRes.status, 200, "POST /api/contact should return 200");

  // 5. Unauthenticated /admin redirects to /admin/login
  const unauthAdmin = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert.equal(unauthAdmin.status, 307, "Unauthenticated /admin must redirect 307");
  assert.ok(
    (unauthAdmin.headers.get("location") || "").includes("/admin/login"),
    "Redirect must target /admin/login"
  );

  // 6. Demo passcode login sets cookie
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode: "coop-admin-2026" }),
  });
  assert.equal(loginRes.status, 200, "POST /api/auth/login should return 200");
  const setCookie = loginRes.headers.get("set-cookie") || "";
  assert.ok(setCookie.includes("duo_admin_session="), "Login must set session cookie");
  const cookieHeader = setCookie.split(";")[0];

  // 7. Authenticated /admin & /admin/messages show Visibility Bar + submitted inquiry
  const adminRes = await fetch(`${BASE}/admin`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(adminRes.status, 200, "Authenticated /admin should return 200");
  const adminHtml = await adminRes.text();
  assert.ok(adminHtml.includes("admin-visibility-bar"), "Admin must show VisibilityBar");
  assert.ok(
    adminHtml.includes('data-visibility-pill="experience"'),
    "VisibilityBar must show experience pill"
  );

  const msgsRes = await fetch(`${BASE}/admin/messages`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(msgsRes.status, 200, "Authenticated /admin/messages should return 200");
  const msgsHtml = await msgsRes.text();
  assert.ok(msgsHtml.includes("E2E Verifier"), "Inbox must contain submitted message");

  // 8. Verify hide-if-empty reflects in /admin immediately when experience is unpublished
  const dataPath = path.join(process.cwd(), ".data", "portfolio.json");
  const originalRaw = await fs.readFile(dataPath, "utf8");
  const mutated = JSON.parse(originalRaw);
  mutated.experiences = mutated.experiences.map((e: Record<string, unknown>) => ({
    ...e,
    published: false,
  }));
  await fs.writeFile(dataPath, JSON.stringify(mutated, null, 2), "utf8");

  const adminHiddenRes = await fetch(`${BASE}/admin`, {
    headers: { Cookie: cookieHeader },
  });
  const adminHiddenHtml = await adminHiddenRes.text();
  assert.ok(
    adminHiddenHtml.includes('data-visibility-pill="experience" data-visibility-state="hidden"'),
    "Admin VisibilityBar must show Experience as HIDDEN when 0 published"
  );

  // Restore clean default data file (remove test message)
  await fs.rm(dataPath, { force: true });

  console.log("PASS: All 8 live HTTP E2E checks succeeded.");
}

main().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
