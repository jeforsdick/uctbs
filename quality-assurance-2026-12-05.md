# UCBS quality assurance review | December 5, 2026

**Historical working record — not the current proposal.** Earlier cost, staffing, output and capacity examples below describe the version reviewed at the time. For the active December 2026 baseline ($640,640 FY2029; $6,409,574 over five nominal years), current faculty effort, workload and safeguards, use [The Investment](funding.html#hybrid-financial-plan), the [current detailed financial model](detail-funding.html#current-budget-reference), and the [financial workbook](https://drive.google.com/file/d/1evFg07sqFwoUfzehhaznFmHJBYcMXp2F/view). The active proposal and subsequent amendments govern current assumptions. Historical figures are intentionally preserved.


Review of the working founding proposal and unpublished GitHub review branch, following the scientific, financial, operational and legislative planning passes. This is a draft QA record, not external peer review, legal approval, complete WCAG conformance or authorization to publish.

## Proposal and files
- Exported the native Google Doc to PDF. Visually scanned all 122 original pages in contact sheets; inspected the two spillover sections and other selected pages. Condensed the practical funding pathway and annual-deliverables text, retaining detail in linked audit records. Re-exported to 120 letter-size pages; inspected the revised pages 63 and 67. All 196 existing heading anchors retained. Restored the supporting hyperlinks.
- Google Drive permission metadata reports the proposal is not shared. No access change, invitation or publication performed.
- Workbook summary totals reproduce $6,036,030 original constant-dollar comparator; $7,045,118 hybrid, $7,347,626 university staffing sensitivity and $8,356,923 recruitment pressure nominal totals. Corrected Year 1 capacity to zero routine bookable service hours in the QA workbook copy. Formula-error scan found no matching standard errors; reviewed rendered capacity sheet. Actual employer costs and funding remain unconfirmed.

## Website source and browser checks
- Source inventory covered 33 HTML files in three batches, including legacy redirect pages. Checked local file/asset references, duplicate static IDs, alt attributes, viewport, title and H1 count; no issues found in those checks. All 70 Google Docs heading links on ten main pitch/review pages matched document headings. Verified targeted cross-page anchors (122 additional references) and dynamic operations-demo hash routes. External links and all deep anchors have not undergone exhaustive runtime verification.
- Reconstructed an exact text-source snapshot of 12 pages and shared styles/scripts using the connected repository; original image bytes and remote fonts were unavailable. Rendered actual HTML/CSS/scripts in Chromium with dimension-matched placeholder images and fallback fonts, with no network requests to the live site. Temporary transfer document was moved to Trash.
- Tested 1440×900, 1280×720, 768×900, 390×844, and 320×740 (60 page/viewport cases). No document-level horizontal overflow, page errors or fatal rendering failures in the inlined-source pass. Reviewed screenshots of home and funding at narrow widths and desktop. Native live URL, exact images and font loading, Safari and real devices remain untested.
- Actual browser interactions: mobile navigation and Escape, homepage next-slide control, Other Models tabs and Home key, capacity rescope, original budget calculator and support journey (first batch journey assertion failed, targeted rerun confirmed steps 1→2→3). Executive summary print output fit one letter page with placeholder logo.
- Executed source JS with simulated DOM for legacy financial/capacity controls, carousel, and all 60 support journey step/role combinations. Confirmed baseline, legacy escalation+allowance, bounds on extra expense, 85% scheduling ceiling, travel and Academy overload/rescope, carousel wrap and reduced motion. Full dashboard end-to-end workflow is not included.
- At 768 px, a financial table overflowed its internal scroll area but lacked explicit keyboard focus. Patched shared mobile-navigation.js to detect overflow at all widths, add labeled keyboard focus and use general scroll instructions; added desktop focus/hint styling. Targeted local test confirmed tabindex=0 and accessible label. These are specific accessibility checks, not a full audit.

## Consistency defects fixed
1. Synchronized downloadable evidence-register.json and research-foundation.json to the corrected four research summaries and 36 targeted review dates. Preserve previously pending claims and limits; source inventory is not a comprehensive fresh source audit.
2. Aligned operations dashboard financial-capacity-planner.js with 85% role-specific scheduling ceilings, distinct from theoretical bookable hours. Additional-unit and extra-FTE estimates now use the provisional ceiling. Tested default warning, Year 2 rescope, travel sensitivity, Academy deficit/rescope, Year 1 and original budget. Labeled the dashboard calculator as the original comparator, not the hybrid funding model.
3. Corrected QA workbook Year 1 routine bookable hours and retained all budget totals.
4. Improved tablet/desktop keyboard access to scrollable tables.

## Reviewer perspective
- Legislator: clear Utah public benefit, first-year gross $693,142 reference, annual decision gates and alternative comparison. The decisive missing evidence is unmet Utah demand for new dedicated capacity rather than reallocation/expansion. Do not represent the $7.05m model as a submitted appropriation request.
- USBE administrator: state-led coordination, no compulsory school program or duplicated crisis response; need verified provider capacity, authorized institutional home, approved scope and fiscal classification, and appropriate Board/agency backing.
- University administrator: faculty scientific role and separate state implementation role are plausible; actual faculty effort, teaching release, appointments, sponsor costs, intellectual property, conflicts and selection procedures require approval. No named appointment is promised.

## Remaining before external publication / formal request
- Establish reviewer permissions and a usable review URL or preview; do not expose the private working proposal by default.
- Verify real imagery, intended Montserrat/Aptos font loading, live deployment, Safari/real devices, all external URLs and full operations dashboard workflows; consider optimizing multi-megabyte image assets. Complete a fuller keyboard/screen-reader/contrast audit.
- Resolve remaining scientific pending claims and provider current capacity, needs assessment, actual institutional costs and deadlines. Keep proposed metrics and safeguards conditional.
- Obtain Kathleen's agreement and founding-partner input before finalizing the institutional model. No publishing, sharing, funding or employment approval implied.
