# Lean Again: setup

## 1. Put it online (free, once)
A computer is easiest.
1. Unzip the file.
2. On github.com create a new **public** repository, for example `lean-again`.
3. Choose **Add file > Upload files** and drag in everything inside the unzipped folder. Commit.
4. Open **Settings > Pages**. Source: **Deploy from a branch**, branch **main**, folder **/ (root)**. Save.
5. After a few minutes the page shows your link.

The repository holds only the app code. Your entries are never uploaded.

## 2. Install on your iPhone
1. Open the link in Safari.
2. Tap **Share > Add to Home Screen**.
3. Open it from the new icon and only then start entering data.

## 3. Apple Watch Shortcut
In the Shortcuts app tap **+** and add these actions. Names can differ slightly between iOS versions.
1. **Find Health Samples**: type *Steps*, Start Date *is today*. Add a filter Source *is* your Apple Watch.
2. **Calculate Statistics**: *Sum* of the health samples.
3. Repeat 1 and 2 for *Active Energy* and *Exercise Time*.
4. **Find Health Samples**: *Resting Heart Rate*, latest first, limit 1.
5. **Text**, inserting each result after its label:
   `steps=[Steps sum]; active=[Energy sum]; exercise=[Exercise sum]; hr=[Heart rate]`
6. **Copy to Clipboard**.

Name it "Watch numbers". Run it, open the app, tap **Paste from Shortcut** and allow the paste.
Check the first result against the Fitness app. If exercise minutes look wrong, type them in instead.

## Keeping your data safe
- Data lives on your phone. Deleting the app or clearing website data removes it.
- Use **Settings > Save backup file** every week or two and keep it in Files.
- Progress photos are not in the backup.
