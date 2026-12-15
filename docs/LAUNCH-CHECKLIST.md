# Launch checklist: proving the real services work

Do `docs/LAUNCH-SETUP.md` first. Then open **/admin/health** while signed in as an address in `ADMIN_EMAILS`.
The top half lists what is configured (no secrets shown). **Run live checks** calls the real services.
Anything marked Broken or Check this tells you what to fix. Then do the manual steps below, in order.

## 1. Email (Resend), 10 minutes
- [ ] `/admin/health`: Email shows Working, and the Resend check says your sending domain is verified.
- [ ] Press **Email me a test message**. It arrives in the inbox (not spam) from the name you set.
- [ ] Sign out, use Forgot password with a real address, open the link, set a new password, sign in.
- [ ] The link works once only, and a second use says it has expired.

## 2. Payments (Paystack), test mode first
Use `sk_test_` keys and Paystack's test cards. Set the webhook shown on `/admin/health`.
- [ ] Run live checks: Payments key is accepted.
- [ ] Buy Pro monthly as a new learner. You return to the site, Pro is on, and a receipt email arrives.
- [ ] A checkout in USD succeeds. If it fails with a currency error, ask Paystack to enable USD.
- [ ] Pay with a card that fails, and cancel at the Paystack page. Pro stays off both times.
- [ ] In the Paystack dashboard, resend the same webhook event. Time added does not double.
- [ ] Pay again before the first period ends. The new time is added on top.
- [ ] Buy lifetime. Pro has no end date.
- [ ] Apply a promo code. The price drops by the right percentage, and the same learner cannot use it twice.
- [ ] Run the renewal job by hand with `CRON_SECRET` for a learner whose Pro ends in 2 days. One email arrives, and running it again sends nothing.
- [ ] Confirm a school email from Settings. The link arrives at that address, and checkout then shows the student price on monthly and annual but not lifetime.
- [ ] Only now: swap in `sk_live_`, buy the cheapest plan yourself, then refund it in the Paystack dashboard.

## 3. Grader (Modal)
Run live checks, then confirm all five grader rows say Working:
correct code accepted, wrong code rejected, endless loop stopped, memory hog stopped, **network closed**.
If "network closed" is Broken, learner code can reach the internet: stop and fix the Modal image before launch.
- [ ] Submit the real reference solution on one problem from every track. Every one is accepted.
- [ ] Time a first submission after the grader has been idle (cold start). Over 15 seconds needs a warm instance.
- [ ] Ten people submitting at once all get answers.
- [ ] Look at Modal's usage page after a day of testing to see the cost per submission.

## 4. AI tutor
- [ ] Run live checks: the model answers.
- [ ] On three problems, ask for a hint. It guides without handing over the whole solution.
- [ ] Ask it something off topic. It steers back.
- [ ] Check the model provider's usage page for the cost per conversation.

## 5. On a real phone (iPhone Safari, Android Chrome)
- [ ] Landing page: no horizontal scroll, the backdrop is calm, buttons are tappable.
- [ ] Sign up, finish onboarding, open a concept.
- [ ] By-hand grid: the number keypad appears, Check works, the explanation panel is readable.
- [ ] Code editor: you can type, run and submit.
- [ ] Pay with a test card in the phone's browser and return to the site.

## 6. Before you tell anyone
- [ ] `AUTH_URL` is `https://nopelo.ai`. Migrations 0001 to 0018 have run on the production database.
- [ ] Landing page images: licensing confirmed.
- [ ] The daily renewals Cron Job exists on Render and `CRON_SECRET` is set.
- [ ] Back up the database once, then restore the backup somewhere to prove it works.
- [ ] Make a certificate public, paste its link into WhatsApp or X: a card with the name and track appears. Download the PDF and open it in a phone PDF viewer and on a computer.
