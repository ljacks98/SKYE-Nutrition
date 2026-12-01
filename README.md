# TrueMatch

A care navigator for dialysis clinics. Staff sign in, add patients, and log each treatment. The API works out how much fluid was removed and flags readings worth a second look: high blood pressure before treatment, low blood pressure after, or finishing more than 1 kg above dry weight.

This is a demo. Use made-up patients only (see [Before you store real patient data](#before-you-store-real-patient-data)).

## How it fits together

```
Browser (React app, hosted on AWS Amplify)
   │  1. Staff sign in ──────────▶ Amazon Cognito (admin-approved accounts, MFA optional for the demo)
   │  2. Every request carries the sign-in token
   ▼
API Gateway (HTTP API) ── refuses any request without a valid token
   ▼
Lambda: backend/src/app.mjs ── 4 routes, input checks, alerts, audit log
   ▼
DynamoDB ── Patients and Sessions tables (encrypted, point-in-time backups)
```

| File | What it does |
|---|---|
| `frontend/src/App.jsx` | The clinic screen: patient list, session form, treatment history |
| `frontend/src/main.jsx` | Connects to Cognito and shows the sign-in screen |
| `frontend/src/styles.css` | All styling: colors and fonts are the variables at the top |
| `frontend/src/api.js` | Calls the API with the signed-in user's token |
| `frontend/index.html` | Page title and icon |
| `backend/template.yaml` | Every AWS resource, in one file (AWS SAM) |
| `backend/src/app.mjs` | The API: list and add patients, list and add treatment sessions |
| `amplify.yml` | How Amplify builds and publishes the website |

## Medically tailored food

On each patient's page, the care manager records diagnoses (kidney failure on dialysis, diabetes, high blood pressure, high cholesterol), the health plan and the food benefits it offers, and whether the patient wants food tailored to their health. The API (`foodPlanFor` in `backend/src/app.mjs`) turns that into diet labels, a choose more list and a limit list. Where conditions disagree, the stricter advice wins. It also lists the plan's food options. Each new referral carries the diet needs to the food partner, never the diagnoses or plan details. The patient sees the same guidance on their card. This is general guidance for the demo; a registered dietitian sets real limits.

## Brand

The site follows the TrueMatch Resource Navigator brand guides. The logo is in `frontend/public` (`truematch-logo.png` with a transparent background, plus `favicon.png`, `apple-touch-icon.png` and `truematch-mark.png`, the rings on their own). Colors are Deep Navy `#011A3C` (primary, body text, buttons), Teal `#0198B0` (accents, never body text), White, and Light Gray `#DDE3E8` (borders and dividers), set as variables at the top of `frontend/src/styles.css`. Type is Montserrat 600 to 800 for page titles and headers and Inter 400 to 600 for everything else, both loaded from `@fontsource` so no font requests go to Google.

## Food partners

Care managers choose a food partner from a list of cards, each showing the type (food pantry, food hub, mobile pantry, grocery store, farm stand, meal delivery), the town, what it offers and how food changes hands. Each patient is marked City or Rural, and rural patients see rural partners first. The handoff decides the pickup place: hubs that drop off at the clinic use the patient's clinic, pantries and stores use their own address, and meal programs deliver to the home, so no ride is needed. The demo list (`FOOD_PARTNERS` in `backend/src/app.mjs`) is made up; replace it with the real partners before a pilot.

## The care manager's page

Everything on a patient's page sits in sections that open and close, each with a one line summary when closed, and the page remembers which sections were open. Each referral is a row showing where it stands, with filters for needs attention, in progress and done. A referral needs attention when a problem was reported, a ride was declined, or the food was picked up three or more days ago without the patient confirming. Those come first on the overview, where count tiles filter the list and a search box narrows it to one patient. Press / to jump to the patient search.

## Getting the food home

Each referral says how the food gets home: during the patient's dialysis visit (the default, since they're already at the clinic), a ride to the pickup, or home delivery. Rides and deliveries go to a transportation partner (a fifth account type, `transport-partner`), who schedules the trip, declines it with a reason, marks a ride done, or confirms a home delivery by entering the patient's pickup code at the door, which marks the food picked up. Patients with texts on get a text when a trip is scheduled. Transportation partners see only the patient's first name, home address, phone, and the place and time; never diagnoses, diet, health plan, messages, or the pickup code. Food partners only see that a driver is coming. Care managers record who pays (health plan benefit, program or grant, or volunteer), and Results for partners counts trips, completions and cost per trip.

## Patient survey

When a patient confirms they got their food, they answer a few quick tap questions, all optional:
- How manageable getting the food was.
- How easy it was to cook or prepare.
- Whether it helped them eat for their health.
- How the pickup went overall.
- How they got there.
- Whether they'll need a ride next time.

Delivered food skips the two getting-there questions. Care managers see the answers on the referral, with hard answers marked in red. "Needs a ride next time" puts the patient in the overview's ride group, which is how ride requests get gathered. Results for partners shows the answers as percentages and counts, and the CSV includes them. Comments stay out of results.

## Pickup texts

Care managers record a patient's mobile number and whether they agreed to pickup texts. TrueMatch texts the patient when a referral is sent, when the food is packed (with the pickup code), and after pickup. Care managers can also send a reminder. Replying 1 or 2 updates the referral (coming or not before pickup, got it or something was wrong after) and STOP turns texts off. Anything else gets an automatic answer to call their clinic, since care teams already have their own way to reach patients; TrueMatch has no chat. Care managers see each pickup's texts and replies, read only. Texts never mention diagnoses or diet, and they say "your clinic" instead of the clinic's name. Food partners never see texts or phone numbers.

In the demo, texts are recorded and shown on the patient's card instead of going to a real phone, and the Reply 1 and Reply 2 buttons stand in for texting back. Sending real texts needs a registered number in AWS End User Messaging SMS (`sendText` in `backend/src/app.mjs` is where it plugs in), plus a review of the wording and consent process before real patients.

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

The defaults here are deliberately cautious: an admin approves every account before it can see anything, MFA is available (turn it back to required before real data), both tables are encrypted with point-in-time backups, the Lambda function can read and add records but never delete them, and the audit log records who did what without any medical details.

A system holding real patient records (PHI) still needs more. Accept AWS's Business Associate Addendum (BAA) in AWS Artifact and use only HIPAA-eligible AWS services. Add roles, for example Cognito groups that separate nurses from admins. Turn on a CloudTrail trail and set how long logs are kept. Have the clinical team set the alert limits at the top of `backend/src/app.mjs`. Finally, complete a security review and a HIPAA risk assessment. Until then, use made-up test patients.

## Clean up

Run `sam delete --stack-name truematch-backend` in the `backend` folder to remove the AWS resources and their data, then delete the TrueMatch app in the Amplify console.
