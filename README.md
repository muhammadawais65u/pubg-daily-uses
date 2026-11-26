# PUBG ID Tracker

PUBG IDs ke missions aur stats ka tracker — Next.js + PWA. Offline bhi chalta hai, Firebase optional hai.

## Pages

- `/` — Home: progress, 2 cards (Mission Tracker, ID Stats), aj ki activity
- `/tracker` — Aj ka plan / Sab IDs / Missions + Add ID
- `/stats` — Har ID ka card: Level, Popularity, Diamonds, Cards, Heli, Vote, Total Pop

## Deploy (Netlify — free, kuch install nahi)

**Option A — Netlify Drop (sabse easy):**

1. Is folder mein `npm run build` chalao → `out` folder banega (already bana hua hai)
2. Browser mein https://app.netlify.com/drop kholo
3. `out` folder drag & drop karo → free link mil jayega (jaise `xyz.netlify.app`)

**Option B — GitHub se auto-deploy:**

1. Ye project GitHub pe push karo
2. Netlify → "Add new site" → repo select karo (netlify.toml already set hai)

## APK banana (online — kuch install nahi)

1. Upar wala Netlify link copy karo
2. https://www.pwabuilder.com kholo → link paste karo → "Package for stores"
3. **Android** package download karo → APK phone pe install karo
4. App offline chalega — saara data phone ke localStorage mein save hota hai

Phone pe direct install ke liye Netlify link browser mein kholo → menu → "Add to Home Screen".

## Firebase sync (optional — multi-device)

Abhi ke baghair bhi app poori tarah chalta hai (data device pe save hota hai).
Doosre devices pe same data chahiye to:

1. https://console.firebase.google.com → free project banao
2. **Firestore Database** → "Create database" → production mode
3. Firestore → Rules mein ye daalo:
   ```
   allow read, write: if true;
   ```
4. Project settings → "Your apps" → Web app add karo → config copy karo
5. `src/lib/firebase-config.ts` mein PASTE_ wali values replace karo
6. `npm run build` → dobara deploy

Iske baad sab devices pe data auto-sync hoga (homepage pe "Cloud sync on" dikhega).

## Development

```
npm run dev     # local test: http://localhost:3000
npm run build   # out/ folder banata hai (deploy isi ko karna hai)
```

## Data

- Purane HTML wale tracker ka data is app mein automatically nahi aata (alag site = alag storage)
- Data key: `pubg-tracker-v1` localStorage mein
