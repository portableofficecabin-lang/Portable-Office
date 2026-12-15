# City-page release checklist

This applies to every PR that adds or edits a city page: `src/data/cityPages.ts`, the city template, `cityMainProductLinks.ts`, or city images.

**Merging = a production deploy.** Each PR needs the owner's explicit approval by number.

## Before merging
1. **Approval.** The owner has approved this PR by number.
2. **Refresh.** Bring the branch up to date with `origin/main`. After resolving conflicts, check for **0 conflict markers** before committing.
3. **Local gates.** Run:
   - the tsc and eslint ratchets (`node scripts/ci/ratchet.mjs tsc|eslint`);
   - `npm test`;
   - `npm run seo:audit`;
   - `next build`, then `npx tsx scripts/city-page-ssr-audit.ts <local origin>` (**every** city page must pass).
4. **CI.** All four checks (lint, typecheck, test, build) must be green **on the exact head** you will merge.
5. **Merge notice.** Announce the PR to every active session and wait for their acknowledgements (or about 2 minutes with no "hold"). Then merge **pinned to the head SHA and the expected `main` SHA**, and check that the merge commit's parents are exactly (that `main`, that head).

## During the deploy
6. **No site requests.** Make no requests to `portableofficecabin.com` from the merge until the **Deploy run has completed** *and* `/api/build-info` reports the merge SHA. Use the GitHub API only.

## After the deploy
7. **The page.** It returns `200`, has a canonical pointing to itself, is `index, follow`, and its title, H1 and links are as intended. Every page it links answers `200` without a redirect.
8. **The whole site.** Every sitemap URL returns `200`, and only the intended pages changed (diff the full inventory against a snapshot taken before the merge). The Merchant feed is byte-identical unless the PR was meant to change it.
9. **Sitemap dates (`<lastmod>`).** These are automatic since issue #471: there is no follow-up PR to open.

   `next build` dates every city page from git history: the merge into main that last changed the page's own copy (`scripts/seo/sitemap-lastmod.ts --build`, run by `next.config.ts`). A release that edits or adds city pages is therefore dated by its own build. The deploy log shows one line, `city lastmod: 179/179 city pages dated from git history at <sha> …`.

   After the deploy, the **City lastmod check** workflow reads the live `/sitemaps/cities.xml`:
   - If a live city page has no `<lastmod>`, it opens or updates the issue "City pages missing sitemap lastmod".
   - Once every page is dated, it closes that issue.

   Check that run. `npm run seo:lastmod:live` runs the same check, but only once no deploy is in progress.

   **Only if it reports undated pages:** the build had no usable git history and fell back to the committed `src/data/sitemapLastmod.json`. The causes are a shallow clone, no release repo clone, or git missing; the deploy line `city lastmod: git history not used (…)` names the one that applied. The sitemap **withholds** a page's date once that page's content no longer matches that file. That is deliberate (no stale dates), but such a build ships every edited or new page without a date. Fix the cause and redeploy, or refresh the fallback:

   1. On a new branch from the updated `origin/main` (a full clone, not shallow), run `npm run seo:lastmod`.
   2. If `src/data/sitemapLastmod.json` changed, open a small PR containing only that file. In its description, show:
      - city pages dated, before and after. After must equal the number of city pages: none undated;
      - **existing dates unchanged**. Only the edited or new pages gain or move a date;
      - each new or moved date equals the GitHub `merged_at` of the release that last changed that page's own copy. Its Deploy run finished a few minutes later.
   3. After that PR deploys, check the live `/sitemaps/cities.xml`: every `<url>` has a `<lastmod>`, the URL list is unchanged, and the dates match the PR.
10. **Announce and follow up.** Send "deploy done `<sha>`" to the other sessions, and list the new or changed URLs that need **Request indexing** in Search Console (owner).
