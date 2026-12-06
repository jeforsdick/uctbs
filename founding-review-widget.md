# Temporary founding-partner review widget

The existing static GitHub Pages site can display this panel without Vercel, Supabase, or secret credentials. The feedback log is the repository's public [Issues filtered to Founding review](https://github.com/jeforsdick/uctbs/issues?q=is%3Aissue+in%3Atitle+%22Founding+review%22).

**Reviewer workflow:** read a page, optionally highlight text, click Leave feedback, write a comment, adjust the section if needed, and Continue to GitHub. GitHub opens a prefilled issue; the reviewer must sign in and click Create issue to post. The widget never claims to have submitted an issue. For reviewers without GitHub, Open email draft includes the same context; address it to Jess and send through the mail app. Copy feedback is a fallback. The local draft is retained until cleared, not shared across devices. Long encoded submissions may require copying into a blank issue. No personal email address or credential is embedded. All issues are public; do not post student or confidential data.

**Maintainer workflow:** use the filtered Issues link to reply, organize, and close feedback after changes. Email feedback is separate and must be reviewed in the email inbox. This is a temporary annotation aid, not a secure authenticated review application.

**Remove at public launch:** remove the marked temporary loader block from external-links.js and delete review-widget.js and review-widget.css (and this note if desired). Bump the external-links.js version on HTML pages to invalidate cached copies. Closing/deleting issues does not guarantee removal from public caches or copies. Do not use the widget for confidential information. The GitHub repository and Pages visibility are unchanged by the widget.
