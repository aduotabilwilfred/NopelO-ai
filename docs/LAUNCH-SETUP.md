# Going live: the accounts and settings only you can create

The code for the grader, email and checkout is in the repo and tested against fakes.
These steps connect it to the real services. Do them in order.

## 1. Database (Render)
Run `pnpm --filter ./apps/web db:migrate` against the production database. Run every migration up to 0020 (study lists, mock credit,
discuss, issue reports, payments, trial and promo codes, editorial peeks, hint charges, renewal notices, student
verifications, saved tutor chats).

## 2. Grader (Modal)
1. Create a Modal account, then `pip install modal && modal setup`.
2. `modal secret create nopelo-grader GRADER_TOKEN=<a long random string>`
3. `modal deploy services/grader/modal_app.py` — it prints a URL ending `-web.modal.run`.
4. On Render set `GRADER_URL=<that URL>/` (keep the trailing slash) and `GRADER_TOKEN=<the same string>`.
5. Submit a solution on a free track and check it is graded. Not yet run on real Modal: expect to adjust.

## 3. Email (Resend)
1. Create a Resend account and verify the sending domain (nopelo.ai) with the DNS records Resend shows.
2. On Render set `RESEND_API_KEY` and `EMAIL_FROM` (for example `NopelO <hello@nopelo.ai>`).
3. Try "Forgot password". Pro receipts use the same sender.

## 4. Checkout (Paystack)
1. Create a Paystack business account and complete verification. Ask Paystack to enable **USD** charges on the account:
   prices are in US dollars, and without that the checkout will fail.
2. On Render set `PAYSTACK_SECRET_KEY` (start with the `sk_test_…` key, switch to `sk_live_…` when ready).
3. In the Paystack dashboard (Settings > API Keys & Webhooks) set the webhook URL to
   `https://nopelo.ai/api/paystack/webhook`.
4. Test with a Paystack test card, then check that Pro turns on and the receipt arrives.
5. `AUTH_URL` must be the real site URL (`https://nopelo.ai`), since Paystack sends learners back to it.

## 5. Moderation
Set `ADMIN_EMAILS=you@example.com` on Render, then open `/admin/discuss`.

## 6. Renewal reminders (Render Cron Job)
Set `CRON_SECRET` on Render (a long random string), then add a daily Cron Job running:
`curl -fsS -X POST -H "authorization: Bearer $CRON_SECRET" https://nopelo.ai/api/cron/renewals`

## 7. Tutor (optional)
Set `TUTOR_API_URL`, `TUTOR_API_KEY`, `TUTOR_MODEL` to switch the AI tutor on.

After this, work through `docs/LAUNCH-CHECKLIST.md` and the **/admin/health** page, which test each service for real.

## How Pro works today
- Tracks 4 to 15 and the capstone are Pro. Their explainers are free; by-hand, shapes, derivation, code and quiz need Pro.
- Each payment buys a fixed period: monthly 31 days, annual 366 days, lifetime forever. It does not renew by
  itself (no Paystack subscription plans yet). Paying early adds time.
- Certificates: each has a Download PDF button (A4, names with accents print correctly) and a share image that shows when a public link is posted. Private certificates never produce a named share image. The visual redesign is still to come. Issued when every concept in a Pro track is mastered while you have Pro; private until the learner makes the link public.
- Free trial: one 7-day Pro trial per account, no card (started from a paywall or Settings). Promo codes: a moderator (an email in `ADMIN_EMAILS`) makes percentage-off codes at `/admin/promos` (max 90%, once per learner, optional use limit and end date). For a student discount, make a code such as STUDENT40 and give it out yourself.
- Renewals: Pro does not charge again by itself (learners are never billed without choosing to pay). Instead a daily job emails anyone whose Pro ends within 3 days, once per end date. Set `CRON_SECRET` on Render, then add a Render Cron Job that runs daily: `curl -fsS -X POST -H "authorization: Bearer $CRON_SECRET" https://nopelo.ai/api/cron/renewals`. A checkout that fails or is abandoned is marked failed and the learner sees a "try again" note in Settings.
- Refunds: Pro payments are final and non-refundable. There is no refund screen. If you ever choose to refund someone as a goodwill gesture, do it in the Paystack dashboard and tell the learner; their Pro time stays until you change it by hand.
- Student discount: a learner confirms a school email in Settings > Plan and billing (a link is emailed to that address). Addresses ending in `.edu`, `.edu.xx` or `.ac.xx` are accepted, plus any domain you list in `STUDENT_EMAIL_DOMAINS` (comma separated, for schools that use something else). Verified students pay 40% less on monthly and annual Pro (not lifetime) for 365 days, applied automatically at checkout; a promo code, if entered, replaces it. One school address works for one account.
- A free trial is never offered to anyone who has paid (including lifetime owners) or has had one.
- Run migrations 0015 (hint charges), 0016 (renewal notices), 0017 (student verifications) and 0018 (saved tutor chats) as well.
- Tutor chats are saved per learner per concept (newest 60 kept), shown again when the tutor drawer opens, included in Settings > Your data, deleted with the account, and cleared by the learner with Clear chat.
- Run migrations 0019 (spaced review state) and 0020 (interviews) as well. Review: a solved concept comes back for a one-question review after 1, 3, 7, 21 then 60 days (a wrong answer restarts it); the dashboard shows how many are due and `/review` runs a session of up to 8. It gives no XP and has no timer. Pro-track concepts are skipped while Pro is lapsed.
- Run migrations 0013 (trial and promo codes) and 0014 (editorial peeks) as well.
