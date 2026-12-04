# Google Sheet Setup Guide — Student Assignment Submissions

Connect your Goa X Adobe Express portal to a live Google Sheet in **2 minutes**:

## 1. Create the Google Sheet
1. Go to [sheets.new](https://sheets.new) and name it **Goa X Adobe Express — Student Submissions**.
2. In the top menu, click **Extensions → Apps Script**.

## 2. Paste the Script
1. Delete any default `myFunction` code in `Code.gs`.
2. Copy the full contents of [StudentSubmissions.gs](./StudentSubmissions.gs) and paste it into the editor.
3. Press **Ctrl + S** to save.
4. Select `setupSheet` in the top toolbar dropdown and click **Run** (approve permissions once).
   - This automatically creates the formatted **Student Submissions** tab with all 10 columns:
     - `Timestamp`
     - `Name of the Student`
     - `Name of the School`
     - `Grade / Class`
     - `Section`
     - `Activity 1: Comic Strip Link`
     - `Activity 2: Generated Image Link`
     - `Activity 3: Animated Character Link`
     - `Agreed for Certificate`
     - `Certificate Downloaded` (`No` initially → turns green **`Yes`** automatically when the student clicks **Download Certificate (PNG)**)

## 3. Deploy (or Redeploy) as Web App
1. For a first-time setup, click **Deploy → New deployment** → gear icon → **Web app**.
   For updating an existing deployment, click **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.
2. Set:
   - **Description**: `Goa Student Submissions`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
3. Click **Deploy** and copy the **Web app URL** (ends with `/exec`).

## 4. Connect to the Portal
1. Open `js/config.js`.
2. Paste your `/exec` URL into `CONFIG.submissions.webAppUrl`:
   ```js
   submissions: {
     webAppUrl: 'https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec',
     minVerifyDurationMs: 2400,
     timeoutMs: 12000,
   },
   ```
3. Save and test on `http://localhost:8000/#/student`!
