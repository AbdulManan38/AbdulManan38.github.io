# Abdul Manan | Shopify Theme Developer

Live portfolio at https://abdulmanan38.github.io/.

The main branch serves the compiled site from the repository root. The homepage and four articles include static HTML. The portfolio features Doonails, Velaan, Alara Jewelry, Chagit, Based Trading Cards, and Sven’s Island.

## Update the site

Extract portfolio-source.zip into a separate folder. Run npm ci, then npm run build. Publish the contents of dist to the root of this branch. The source includes the project photos, font licenses, components, build scripts and browser tests.

The commerce lab runs locally in the visitor’s browser.

## Contact form

The live homepage sends inquiries to the portfolio email via FormSubmit (AJAX), displays success only when the service confirms acceptance, and displays an activation or connection error without clearing the form on failure. The first live submission requires a one-time activation email confirmation by the recipient. The service may retain submissions for up to 30 days. The email links open Gmail Compose. No private API credentials are required.

The deployed homepage and its compiled bundle were patched after the original source archive was produced. `contact-submit.js` contains the reusable form delivery logic. If you rebuild from `portfolio-source.zip`, port the updated contact component, link attributes, form styles and metadata to the source before deploying so the fix is not overwritten.
