# Adding a product: from requirement to live page

Follow the steps in order. Each one names the command that checks it, and every pull request runs those checks again.

| Step | What to do | Checked by |
|---|---|---|
| 1. Requirement | Write down the product, size, buyer and the one search phrase the page is for. No existing page may already target it. | Review |
| 2. Reserve | `node scripts/reserve-product.mjs next`, then `add <id> <SKU> <slug>` | The command refuses a taken id, SKU or slug |
| 3. Data and images | Create `content/<slug>` from the latest main. Add the records and WebP images. | `npm test` |
| 4. Price | The owner approves the price excluding GST and including 18% GST. | Owner, in writing |
| 5. Page | Build the content component and the page's own test. | `npm test`, `npm run typecheck`, `npm run lint:ratchet` |
| 6. Merchant readiness | `npm run merchant:readiness -- --sku <SKU>` lists what is missing. | See "Selling online" |
| 7. Pull request | Open one PR for the product and nothing else. | lint, typecheck, test, build |
| 8. Synchronise | Merge the latest main into the branch. Never force-push. | Checks must pass on the new commit |
| 9. Release | The owner approves the PR by number. One merge at a time. | Deploy workflow |
| 10. Verify | Check the live page, price, enquiry or cart, sitemap and feed. Then the next product may merge. | `scripts/deploy/verify-release.mjs`, `scripts/merchant-url-audit.mjs` |

## Reserving an id, SKU and page address

```
node scripts/reserve-product.mjs next
node scripts/reserve-product.mjs add 88 POC-ABC-2010 portable-abc-cabin
```

The reservation is three tags on GitHub, pushed together. If any one is taken, none is created, so two people cannot get the same number even if they ask at the same moment. Reservations are not files, so they cannot cause a merge conflict. `list` shows them, and `release <id> <SKU> <slug> --yes` gives an unused one back.

`check` compares every open `content/` branch and fails if two of them add the same id, SKU or slug. It runs on every pull request.

## Selling online

A new product is prepared for online sale where it can be. It stays enquiry-only while any blocker is open, and the blocker is named.

These must all be true before a product joins the Merchant feed:

- The owner has approved one fixed price, and the page, cart, checkout, structured data and feed all show it including GST.
- The images show the size and build that is sold.
- The specification table describes the finished product. Nothing is worded "proposed".
- The page states a confirmed dispatch time in working days.
- Delivery is confirmed for the unit's size. The zone rates are confirmed for units up to 20 × 10 ft.
- The page shows no second price.
- A guest can add it to the cart and reach an enabled Pay button.
- The owner has approved adding this SKU to the feed.

Changing a product from enquiry-only to online sale changes protected purchase rules. It needs the approval described in `.claude/CLAUDE.md` and a pull request of its own.

`npm run merchant:readiness` reports what the catalogue data can show. It cannot judge whether a picture is accurate or whether a transporter has confirmed a rate. A person checks those.

## Products already in the Merchant feed

`scripts/ci/baseline/merchant/` holds one file per fed product. Each records the feed entry, price, page text, a fingerprint of every image, and the amount charged in each delivery zone, with and without installation. `_shared.json` holds GST, delivery and installation charges.

If any of these change, `npm test` fails and names the product and the field. When the owner has approved the change:

```
npm run merchant:baseline -- --record POC-ABC-2010
```

Commit that one file. The pull request then shows the exact change for review. Record a newly approved product the same way.

## When a branch falls behind main

A branch that fell behind after another product merged shows "This branch has conflicts" if both added records at the same place. Do not use GitHub's "Accept both changes" button: it can drop lines that the two sides share.

```
git fetch origin
git merge --no-commit origin/main
node scripts/merge-main-append.mjs
```

The script keeps both products and marks anything it cannot resolve as MANUAL. Results from before the merge no longer count. Wait for the checks on the new commit.

## If a release goes wrong

1. Stop: no further merges.
2. Open a pull request that reverts the merge (`git revert -m 1 <merge commit>`), let the checks pass, and merge it with the owner's approval. The normal deployment then restores the previous version.
3. Confirm the live commit at `/api/build-info`, then repeat step 10 for the affected page and the feed.

Do not cancel a deployment that is running. An interrupted deployment has caused cached "not found" pages before.
