# TrueMatch

TrueMatch matches dialysis patients to food resources that fit their kidney diet, treatment schedule and location, then confirms they got the food. The site mirrors the original TrueMatch demo, in the TrueMatch brand.

This is a demo. Use made-up patients only (see [Before you store real patient data](#before-you-store-real-patient-data)).

## Who sees what

| Account | Views | Sees |
|---|---|---|
| Care manager or dietitian | Plan or clinic, Organization results | Patients, matches, referrals, labs. Results as totals only |
| Admin | Everything above, plus Resource health and Access requests | Partner reliability scores, never shown to care managers |
| Food partner (pantry, mobile market, meal delivery) | Their partner app | Referral codes and days. A food list only if the patient shares it. Never names, conditions or labs |
| Patient | Their patient card | Their own pickup card, food list, recipes and Tell us |
| Full demo | Every view, with a demo guide and Reset demo | Food partner and patient screens in a phone frame, with "Viewing as (demo)" |

Three rules hold everywhere. Food partners see codes, not people. Pantry check-in data belongs to the pantry and never links to referrals, clinics, plans or health data (it lives in its own table). When a referral fails, TrueMatch rematches the patient on its own and tells the care manager.

## How it fits together

```
Browser (React app, hosted on AWS Amplify)
   │  1. Sign in ───────────────▶ Amazon Cognito (admin-approved accounts, MFA optional for the demo)
   │  2. Every request carries the sign-in token
   ▼
API Gateway (HTTP API) ── refuses any request without a valid token
   ▼
Lambda: backend/src/app.mjs ── matching, rematch, texts, input checks, audit log
   ▼
DynamoDB ── referral side: Patients, Sessions, Referrals, Partners (with settings)
            pantry side:   Pantry (visitors, check-ins, pounds), never joined with the referral side
            Access requests
```

| File | What it does |
|---|---|
| `frontend/src/App.jsx` | Staff header, "Signed in as" switch, Reset demo, demo guide, tabs, phone-frame pages |
| `frontend/src/Clinic.jsx` | Plan or clinic: needs attention, patient list, details, matches, referral box, food lists, labs |
| `frontend/src/Printout.jsx` | Paper copy for patients without a phone (US Letter) |
| `frontend/src/PartnerApp.jsx` | Food partner app: Check in, Referrals with QR scan, This week, Monthly report |
| `frontend/src/PatientCard.jsx` | Patient card: My card, What to pick, Recipes, Tell us (with the after-pickup survey) |
| `frontend/src/OrgResults.jsx` | Organization results and the savings estimate |
| `frontend/src/ResourceHealth.jsx` | Partner reliability scores, alerts, Verified today, the response-time setting |
| `frontend/src/recipes.js` | The ten kidney-friendly recipes |
| `frontend/src/xlsx.js` | Writes the monthly report spreadsheet |
| `frontend/src/styles.css` | All styling. Brand colors and fonts are the variables at the top |
| `backend/template.yaml` | Every AWS resource, in one file (AWS SAM) |
| `backend/src/app.mjs` | The API, matching rules and the sample data |

## Matching and automatic rematch

A partner matches only if it passes every check. Each failed check is shown under "Why other partners didn't match": couldn't fill this patient last time, open only on treatment days, too far (over 25 miles, pickup only), doesn't deliver to the ZIP, missing a diet tag the patient needs, pickup only when the patient needs delivery, needs a meal benefit the patient lacks, paused for a recheck, or set to Low or Closed this week. Matches are ranked: no meal benefit needed, reliable (50%+), more on this week's checklist, pickup or delivery preference, closest, soonest open day that isn't a treatment day, then higher score. When nothing passes, up to three closest options appear with what they miss, a workaround and Send anyway.

When a partner taps Couldn't fill, or a patient reports the place was closed, they didn't have what was needed, the food wasn't right for their diet, or they couldn't get there, the partner is ruled out for that patient and the next best match gets a new code right away. The care manager sees "Rematched automatically" with what happened. If nothing fits, the patient shows Couldn't fill with the closest options. A care manager's own send clears the Rematched label.

## Food partner app

Pantries and mobile markets get Check in (one check-in for every visitor, referred or not, with custom fields), Referrals (scan the patient's QR, Picked up, Couldn't fill), This week (Open, Low or Closed, the checklist that feeds matching, and pounds for the food bank) and a Monthly report with a spreadsheet download (counts only). Meal delivery services get Referrals and a status-only This week. Low or Closed pauses new referrals. An admin links each food partner account to its partner when approving access.

## Patient card, texts and survey

The patient card has My card (QR code, where and when, no name because the partner sees it), What to pick (Choose and Skip lists, and a switch to share them with the food partner), Recipes (only those that fit all of the patient's limits) and Tell us. After pickup, Tell us also asks a few optional questions: how manageable getting the food was, how easy it was to cook, whether it helped their diet, how it went, how they got there and whether they'll need a ride next time. Answers show on the referral for the care manager and as counts on Organization results.

With the patient's agreement, TrueMatch texts the place, day and code when food is set up or rematched, and after pickup. Care managers can send a reminder. Patients reply 1, 2 or STOP; TrueMatch isn't a chat. Texts never mention diagnoses or diet. In the demo, texts are recorded instead of sent, and the Patient card tab shows them with Reply buttons. Sending real texts needs a registered number in AWS End User Messaging SMS (`sendText` in `backend/src/app.mjs`).

## Diagnoses, sessions and results

Each patient's page also keeps three things from the earlier build. Diagnoses and health plan suggest diet limits (dialysis: low potassium, low phosphorus, low sodium and a fluid limit; diabetes: diabetes-friendly; high blood pressure: low sodium) and a meal benefit when the plan lists one. Treatment sessions log weights and blood pressure and flag readings worth a second look. Organization results combine the sample patients with illustrative figures for everyone else; the hospital and emergency numbers stay illustrative until a data source is agreed.

## Brand

The site follows the TrueMatch Resource Navigator brand guides. The logo is in `frontend/public`. Colors are Deep Navy `#011A3C` (primary, text, buttons), Teal `#0198B0` (accents, never body text), White, and Light Gray `#DDE3E8` (borders), set as variables at the top of `frontend/src/styles.css`. Type is Montserrat for titles and Inter for everything else, loaded from `@fontsource`.

## Sample data

Reset demo clears the referral side and the pantry side and loads the sample from the TrueMatch spec: 8 Edgecombe and Nash County food partners, 20 patients with labs, 35 pantry visitors, weekly checklists and pounds, and 60-day reliability counts. All names and figures are fictional; partner details are examples to confirm with each partner. Dates follow today's date instead of a fixed day, so pantry visits land in the current month and "today" is the real day.

## Changing the website

Amplify is connected to this repo's `main` branch. Commit a change to anything in `frontend/` and Amplify rebuilds and publishes the site in about 3 minutes. Watch progress in the AWS console under Amplify → TrueMatch → main.

To try changes on your computer first:

```bash
cd frontend
cp .env.example .env      # then paste in ApiUrl, UserPoolId and UserPoolClientId from the backend stack's Outputs
npm install
npm run dev               # then open http://localhost:5173
```

The website's three `VITE_` values are also saved as environment variables on the Amplify app, so the hosted site doesn't need a `.env` file.

## Changing the backend

Backend changes don't deploy on commit. From the `backend` folder (AWS CloudShell works well, since it has the SAM CLI built in):

```bash
sam deploy --stack-name truematch-backend --resolve-s3 --capabilities CAPABILITY_IAM
```

### Add a staff login

```bash
aws cognito-idp admin-create-user --user-pool-id YOUR_USER_POOL_ID --username person@example.com --user-attributes Name=email,Value=person@example.com Name=email_verified,Value=true --desired-delivery-mediums EMAIL
```

Cognito emails a temporary password. At first sign-in the person chooses a new password and scans a QR code with an authenticator app such as Google Authenticator or Authy.

### Lock the API to the website's address

While testing, the API accepts calls from any site (`SiteUrl=*`). Once the site has its final address, allow only that address:

```bash
sam deploy --stack-name truematch-backend --resolve-s3 --capabilities CAPABILITY_IAM --parameter-overrides SiteUrl=https://YOUR-SITE-ADDRESS
```

## Before you store real patient data

The defaults here are deliberately cautious: an admin approves every account before it can see anything, MFA is available (turn it back to required before real data), every table is encrypted with point-in-time backups, and the audit log records who did what without any medical details. The function can delete records only so Reset demo can reload the sample data; remove that permission and the `/demo/seed` route before real data.

A system holding real patient records (PHI) still needs more. Accept AWS's Business Associate Addendum (BAA) in AWS Artifact and use only HIPAA-eligible AWS services. Add roles, for example Cognito groups that separate nurses from admins. Turn on a CloudTrail trail and set how long logs are kept. Have the clinical team set the alert limits at the top of `backend/src/app.mjs`. Finally, complete a security review and a HIPAA risk assessment. Until then, use made-up test patients.

## Clean up

Run `sam delete --stack-name truematch-backend` in the `backend` folder to remove the AWS resources and their data, then delete the TrueMatch app in the Amplify console.
