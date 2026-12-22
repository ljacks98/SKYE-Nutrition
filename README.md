# TrueMatch

TrueMatch matches dialysis patients to food resources that fit their kidney diet: pantries, meal delivery and mobile markets. This site is the live demo. It matches the "TrueMatch Revamped" prototype.

This is a demo. Everything runs in the browser with made-up patients and numbers. Nothing is saved, texted, emailed or sent to a server, and reloading the page starts over. The sign-in page is part of the demo: any email and password works, so **anyone with the link can open every view**.

## Views

| View | Who it's for |
|---|---|
| Plan or clinic | Social workers and dietitians: patients, matches, referrals, labs, printout |
| Food partner | Pantries and meal vendors: site code and PIN, check in, referrals, this week, monthly report |
| Patient card | Patients: sign-in link, pickup card, food list, recipes, Tell us |
| Organization results | Plan and clinic directors (illustrative numbers) |
| Resource health | Admin only: choose Admin · Pat Lee under "Signed in as" |

## Where things are

| File | What it does |
|---|---|
| `frontend/src/TrueMatchDemo.jsx` | The demo's state, matching rules and click handlers |
| `frontend/src/data.js` | Sample patients, food resources, foods and recipes |
| `frontend/src/marks.js` | Status badges, reliability scoring and the QR code |
| `frontend/src/screens/` | One file per screen. Edit wording and layout here |
| `frontend/src/styles.css` | Base styles, phone fixes and print styles |
| `backend/` | The earlier AWS backend (accounts, database). The site no longer uses it |

## On purpose, different from the prototype

- Phones: the sign-in card fits the screen, password dots use the system font, the survey tables stack, and the Resource health legend wraps.
- Printing a pickup card gives only the card, with no blank pages after it.

## Brand

The site follows the TrueMatch Resource Navigator brand guides. The logos are in `frontend/public`. Colors are Deep Navy `#011A3C` (primary, text, buttons), Teal `#0198B0` (accents, never body text), White, and Light Gray `#DDE3E8` (borders), set as variables at the top of `frontend/src/styles.css`. Type is Montserrat for titles and Inter for everything else, loaded from `@fontsource`.

## Changing the website

Amplify is connected to this repo's `main` branch. Merging a change to `frontend/` rebuilds and publishes the site. To try changes first:

```bash
cd frontend
npm install
npm run dev               # then open http://localhost:5173
```

# The earlier backend (not used by the site)

The version of the site before this one had real accounts and a database on AWS. Its website code is in the git history before the `match-revamped-prototype` branch. The notes below are kept for that version.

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
