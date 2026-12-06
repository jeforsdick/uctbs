# Permanent website feedback

The floating **Leave feedback** button is now a permanent UCTBS feature. It opens an embedded Google Apps Script form on the current page, identifies the current heading (and optional highlighted text), and sends each confirmed submission to the owner's private Google Sheet. Reviewers do not need a GitHub account or access to the sheet. The form never publishes feedback as GitHub issues.

## One-time owner setup (pending)

1. In the private UCTBS Website Feedback Google Sheet, open Extensions > Apps Script. Paste the ready-to-use Code.gs supplied privately to the owner and save it.
2. Deploy > New deployment > Web app. Choose **Execute as: Me** and **Who has access: Anyone** (anonymous access, if the account permits). Authorize the script. Copy the deployed /exec URL.
3. Set the endpoint property of website-feedback-config.json to that /exec URL. Commit the configuration on proposal-link-review.
4. Verify with a signed-out browser: submit a harmless test comment, confirm exactly one correct row appears, retry failure cases, and verify mobile and keyboard use before declaring the form live.

The configuration intentionally contains an empty endpoint until the owner deploys the web app. The widget reports unavailability rather than claiming a submission succeeded. The private sheet ID is in the owner-only script and is not committed here.

## Operations

The log has date/time, page, section, feedback, page link, optional name, selected text, status, and an idempotency ID. Submissions use the server timestamp, signed short-lived context, basic spam controls, literal-text storage, a lock, and duplicate retry protection. The endpoint writes only to the configured Feedback tab; there is no response-list endpoint. No Google OAuth token or service account secret belongs in the browser.

For public launch, monitor spam and quotas; a public anonymous write endpoint is not bot-proof. Do not collect student, family, or staff identifying information. If the website moves to a new custom domain, add the allowed base URL to the Apps Script configuration and redeploy it. If anonymous access is restricted by the owner's Workspace policies, use an authorized alternative hosting arrangement rather than exposing the spreadsheet or pretending unauthenticated access works.

The older founding-review GitHub issue approach is superseded by this feature. Keep the existing draft review branch separate from the production release until the write test passes.
