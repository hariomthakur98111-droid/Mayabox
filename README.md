# Maya Box (Android 9+)

## 1. Firebase (free, once)
1. console.firebase.google.com > Add project.
2. Authentication > Sign-in method > enable Email/Password.
3. Authentication > Users > add two users (you and your partner). Copy both User UIDs.
4. Realtime Database > Create database > locked mode. Open Rules, paste database.rules.json,
   replace every UID_ONE and UID_TWO with the two UIDs, then Publish.
5. Project settings: copy the Web API Key. Copy the Database URL from the Realtime Database page.

## 2. Build the APK (GitHub)
1. Create a PRIVATE repository and upload everything in this folder, including .github.
   If .github does not upload from a phone, use Add file > Create new file, name it
   .github/workflows/build.yml and paste the contents.
2. Actions tab > Build APK > wait for the green tick > download MayaBox-apk and unzip it.

## 3. Each phone
1. Install app-debug.apk (allow "install unknown apps").
2. Open "Photo Widget", create an app password, fill Settings with your own email
   and your partner's UID.
3. Long-press the home screen > Widgets > Photo Widget.

## Notes
- No notifications: open the app to check for photos and letters.
- Screenshots are blocked in the app, but another camera can still photograph the screen.
- Installing a newer build may require uninstalling the old one first.
