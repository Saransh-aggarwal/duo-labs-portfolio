import assert from "node:assert/strict";
import { DEFAULT_PORTFOLIO_DATA } from "../src/data/default-portfolio";
import { computeVisibility } from "../src/lib/visibility";
import type { PortfolioData } from "../src/lib/types";

function clone(): PortfolioData {
  return JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_DATA)) as PortfolioData;
}

// 1. Default seeded portfolio has all sections visible
const full = computeVisibility(clone());
assert.equal(full.sections.party, true, "Party should be visible");
assert.equal(full.sections.projects, true, "Projects should be visible");
assert.equal(full.sections.experience, true, "Experience should be visible");
assert.equal(full.sections.collaborators, true, "Collaborators should be visible");
assert.equal(full.sections.contact, true, "Contact should be visible");
assert.equal(full.navItems.length, 5, "All 5 nav tabs should be visible");
assert.equal(
  full.navItems.find((n) => n.key === "party")?.label,
  "Team",
  "2 members should label nav tab as Team"
);

// 2. Draft-only experience entries must hide Experience tab & section
const noExp = clone();
noExp.experiences = noExp.experiences.map((e) => ({ ...e, published: false }));
const noExpVis = computeVisibility(noExp);
assert.equal(noExpVis.sections.experience, false, "Experience must hide when 0 published");
assert.equal(
  noExpVis.navItems.some((n) => n.key === "experience"),
  false,
  "Experience nav link must not exist when 0 published"
);
assert.equal(noExpVis.counts.experience.published, 0);
assert.equal(noExpVis.counts.experience.total, 2, "Draft count should still be tracked");

// 3. Single published member switches nav label to Builder (Solo mode)
const solo = clone();
solo.members = [solo.members[0]];
const soloVis = computeVisibility(solo);
assert.equal(soloVis.sections.party, true);
assert.equal(
  soloVis.navItems.find((n) => n.key === "party")?.label,
  "Builder",
  "1 member should label nav tab as Builder"
);

// 4. Zero published members hides Party section completely
const zeroMembers = clone();
zeroMembers.members = [];
const zeroMembersVis = computeVisibility(zeroMembers);
assert.equal(zeroMembersVis.sections.party, false);
assert.equal(
  zeroMembersVis.navItems.some((n) => n.key === "party"),
  false
);

// 5. Empty contact settings hides Contact tab & section
const noContact = clone();
noContact.settings.contactEmail = "";
noContact.settings.contactPhone = "";
noContact.settings.bookingUrl = "";
noContact.settings.contactFormEnabled = false;
const noContactVis = computeVisibility(noContact);
assert.equal(noContactVis.sections.contact, false);
assert.equal(
  noContactVis.navItems.some((n) => n.key === "contact"),
  false
);

// 6. Master section toggle OFF hides Projects & Allies even when published items exist
const toggledOff = clone();
toggledOff.settings.sectionToggles.projects = false;
toggledOff.settings.sectionToggles.collaborators = false;
const toggledVis = computeVisibility(toggledOff);
assert.equal(toggledVis.sections.projects, false, "Toggled-off Projects must hide");
assert.equal(toggledVis.sections.collaborators, false, "Toggled-off Allies must hide");
assert.equal(toggledVis.toggles.projects, false);
assert.equal(toggledVis.counts.projects.published, 3, "Published count stays intact");

console.log("PASS: All 6 visibility, hide-if-empty & master-toggle assertions succeeded.");
