# TrueMatch

TrueMatch matches dialysis patients to food resources that fit their kidney diet: pantries, meal delivery and mobile markets. This site is the live demo. It matches the "TrueMatch Revamped" prototype.

This is a demo with made-up patients and numbers. **The accounts are real:** people sign in through Amazon Cognito, and an admin approves each account before it can open anything. What people do in the screens is saved to the database and shared with everyone allowed to see it, usually within 10 seconds. No real texts or emails are sent.

| Account | Opens |
|---|---|
| Not approved yet | Only the request access page |
| Care manager or dietitian | Plan or clinic, Organization results |
| Food partner | Their partner app |
| Patient | Their patient app |
| Full demo | Every view |
| Admin | Every view, plus Access requests |

## Views

| View | Who it's for |
|---|---|
| Plan or clinic | Social workers and dietitians: patients, matches, referrals, labs, printout |
| Food partner | Pantries and meal vendors: site code and PIN, check in, referrals, this week, monthly report |
| Patient card | Patients: sign-in link, pickup card, food list, recipes, Tell us |
| Organization results | Plan and clinic directors (illustrative numbers) |
| Resource health | Full demo and admin accounts: choose Admin · Pat Lee under "Signed in as" |

## Where things are

| File | What it does |
|---|---|
| `frontend/src/main.jsx` | The sign-in page and the Cognito connection |
| `frontend/src/Gate.jsx` | Decides which views each account type can open |
| `frontend/src/Access.jsx` | Request access, Account, and Access requests pages |
| `frontend/src/TrueMatchDemo.jsx` | The demo's state, matching rules and click handlers |
| `frontend/src/data.js` | Sample patients, food resources, foods and recipes |
| `frontend/src/sync.js` | Saves changes to the database and picks up other people's |
| `frontend/src/marks.js` | Status badges, reliability scoring and the QR code |
| `frontend/src/screens/` | One file per screen. Edit wording and layout here |
| `frontend/src/styles.css` | Base styles, phone fixes and print styles |
| `backend/` | The AWS backend. `src/screens.mjs` saves the screens and decides who may read and change what; `src/app.mjs` handles accounts and access requests (its older routes served the previous website) |

## On purpose, different from the prototype

- The sign-in page is the real one, so it has Create Account and doesn't have "Sign in with your clinic account".
- 80 patients are picked up, 23 sent and 22 need a match, as the written spec asks (see the end of `data.js`).
- Phones: password dots use the system font, the survey tables stack, and the Resource health legend wraps.
- Printing a pickup card gives only the card, with no blank pages after it.

## Brand

The site follows the TrueMatch Resource Navigator brand guides. The logos are in `frontend/public`. Colors are Deep Navy `#011A3C` (primary, text, buttons), Teal `#0198B0` (accents, never body text), White, and Light Gray `#DDE3E8` (borders), set as variables at the top of `frontend/src/styles.css`. Type is Montserrat for titles and Inter for everything else, loaded from `@fontsource`.

## What is saved

The sample patients and food resources ship with the website (`data.js`). The database holds only what people changed, in two tables that are never joined: `ScreensTable` (matches, referrals, contacts, food lists, surveys, suggestions, partner status) and `ScreensPantryTable` (visitors, check-ins, pounds). Food partners get codes, never names or contact details. Care managers can't read pantry visitors. Patients get only their own details.

**Reset demo** is for Full demo and admin accounts. It clears both tables for everyone and doesn't touch accounts.

If the backend hasn't been deployed with these tables yet, the screens still work and say "Changes aren't being saved yet".

Before real patient data: the matching and automatic rematch run in the browser, so move them into the backend, and take the sample data out of the website.

## Changing the website

Amplify is connected to this repo's `main` branch. Merging a change to `frontend/` rebuilds and publishes the site. To try changes first:

```bash
cd frontend
cp .env.example .env      # then paste in ApiUrl, UserPoolId and UserPoolClientId from the backend stack's Outputs
npm install
npm run dev               # then open http://localhost:5173
```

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
