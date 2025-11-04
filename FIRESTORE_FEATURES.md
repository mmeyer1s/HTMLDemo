# Firestore Database Features Guide

## Overview

This website now includes Firebase Firestore integration for cloud-based features including a global leaderboard, visitor tracking, and real-time statistics.

## 🔧 Initial Setup Required

### Step 1: Enable Firestore in Firebase Console

**IMPORTANT:** Before the Firestore features will work, you need to enable Firestore in your Firebase project:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **htcsdemosite**
3. Click on **"Firestore Database"** in the left sidebar
4. Click **"Create database"**
5. Choose **"Start in test mode"** for development (or production mode for live site)
   - Test mode allows read/write access for testing
   - Production mode requires authentication rules
6. Select a location (choose closest to your users, e.g., `us-central` or `us-east1`)
7. Click **"Enable"**

### Step 2: Configure Security Rules

After enabling Firestore, set up security rules:

1. Go to the **"Rules"** tab in Firestore Database
2. Use these rules for testing:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read access to all documents
    match /{document=**} {
      allow read: if true;
    }
    
    // Allow writes to specific collections
    match /leaderboard/{score} {
      allow write: if request.resource.data.score is number
                   && request.resource.data.playerName is string
                   && request.resource.data.playerName.size() <= 20;
    }
    
    match /visits/{visit} {
      allow write: if true;
    }
    
    match /siteStats/{stat} {
      allow write: if true;
    }
    
    match /feedback/{entry} {
      allow write: if request.resource.data.name is string
                   && request.resource.data.message is string;
    }
  }
}
```

3. Click **"Publish"**

### Step 3: Create Initial Collections

Firestore will automatically create collections when the first document is added, but you can create them manually:

1. In Firestore Database, click **"Start collection"**
2. Create these collections:
   - `leaderboard` - for game scores
   - `visits` - for visitor tracking
   - `siteStats` - for global statistics
   - `feedback` - for user feedback

## 📊 Features Implemented

### 1. Global Leaderboard

**What it does:**
- Stores top game scores from all players
- Displays top 10 players on the statistics page
- Real-time updates when new scores are submitted

**Data Structure:**
```javascript
{
  playerName: "string (max 20 chars)",
  score: number,
  cropsDestroyed: number,
  timePlayed: number (seconds),
  timestamp: serverTimestamp(),
  date: "ISO string"
}
```

**How to use:**
- Players enter their name before playing
- When they win, their score is automatically submitted
- Scores appear on the Leaderboard tab

### 2. Visitor Counter

**What it does:**
- Tracks total visitors to the site
- Updates in real-time
- Displays prominently on the statistics page

**Data Structure:**
```javascript
// Document: siteStats/global
{
  totalVisits: number,
  totalGamesPlayed: number,
  lastVisit: timestamp,
  lastGamePlayed: timestamp,
  createdAt: timestamp
}
```

**How it works:**
- Automatically increments on page load
- Logs individual visits with metadata
- Real-time counter updates for all users

### 3. Personal Statistics (localStorage)

**What it does:**
- Tracks individual player stats locally
- Persists across sessions
- Private to each device/browser

**Data stored:**
- Games played
- Games won/lost
- High score
- Total score
- Total crops destroyed
- Total time played
- Last played date

**Benefits:**
- No database writes required
- Instant access
- Privacy-friendly
- Works offline

### 4. Real-time Updates

All Firestore data updates in real-time:
- Leaderboard refreshes when new scores are added
- Visitor count updates live
- Global stats update automatically

## 🎮 User Flow

### Playing the Game

1. User opens the website
   - ✅ Visitor count increments
   - ✅ Visit logged in Firestore

2. User navigates to game section
   - ✅ Personal stats loaded from localStorage
   - ✅ Username populated if previously saved

3. User enters name and starts game
   - ✅ Username saved to localStorage and cookies

4. User plays and completes game
   - ✅ Stats saved to localStorage
   - ✅ If won: Score submitted to Firestore leaderboard
   - ✅ Global game count increments

5. User views statistics
   - ✅ Personal stats shown from localStorage
   - ✅ Global leaderboard loaded from Firestore
   - ✅ Real-time updates enabled

## 🔍 Testing the Features

### Test Personal Stats

1. Play a few games
2. Go to Statistics Dashboard → Personal Stats
3. Verify your stats are tracked correctly
4. Refresh the page - stats should persist
5. Try "Export" button to download your stats
6. Try "Reset" button to clear stats

### Test Leaderboard

1. Enter a username before playing
2. Win a game (destroy all 20 crops)
3. Go to Statistics Dashboard → Global Leaderboard
4. Your score should appear in the leaderboard
5. Open the site in another browser/device
6. Verify the score appears there too

### Test Visitor Counter

1. Open the website
2. Check the visitor counter on the Statistics Dashboard
3. Open in another browser/incognito mode
4. Watch the counter increment in real-time

## 🛠️ Troubleshooting

### Firestore Not Working

**Issue:** "FirestoreError: Missing or insufficient permissions"

**Solution:**
1. Check that Firestore is enabled in Firebase Console
2. Verify security rules allow the operations
3. Check browser console for detailed error messages

**Issue:** Leaderboard shows "Loading..." forever

**Solution:**
1. Open browser console (F12)
2. Check for JavaScript errors
3. Verify Firestore is enabled
4. Check network tab for failed requests

### LocalStorage Not Working

**Issue:** Stats don't persist after page refresh

**Solution:**
1. Check if localStorage is enabled in browser
2. Check if you're in private/incognito mode (localStorage may be disabled)
3. Check browser console for errors
4. Try different browser

### Cookies Not Working

**Issue:** Preferences not saving

**Solution:**
1. Check if cookies are enabled in browser
2. Check browser console for cookie errors
3. Verify cookies in browser DevTools (Application tab)

## 📝 Data Privacy

### What Data is Collected

**Local (Private):**
- Game statistics (localStorage)
- User preferences (localStorage & cookies)
- Username (localStorage & cookies)

**Cloud (Firestore):**
- Leaderboard scores (username, score, time)
- Visitor count (anonymous)
- Visit logs (timestamp, user agent, referrer)
- Feedback (if submitted)

### User Privacy

- No personal identifying information is required
- Usernames are optional and user-chosen
- localStorage data never leaves the user's device
- Firestore data is minimal and game-related only
- No tracking cookies or analytics beyond Firebase

### GDPR Compliance

For production use, consider:
- Adding cookie consent banner
- Providing data deletion option
- Privacy policy page
- Terms of service

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Firestore is enabled in Firebase Console
- [ ] Security rules are configured properly
- [ ] Test mode is disabled (use production rules)
- [ ] All features tested locally
- [ ] Browser console shows no errors
- [ ] Leaderboard displays correctly
- [ ] Personal stats persist across sessions
- [ ] Real-time updates working
- [ ] Mobile responsive design verified
- [ ] Privacy policy added (if required)

## 📚 API Reference

### StorageManager

```javascript
// Save player stats
StorageManager.savePlayerStats({
  gamesPlayed: 1,
  gamesWon: 1,
  score: 200
});

// Get player stats
const stats = StorageManager.getPlayerStats();

// Save preferences
StorageManager.savePreferences({
  username: 'Player1',
  theme: 'dark'
});

// Get preferences
const prefs = StorageManager.getPreferences();

// Cookies
StorageManager.setCookie('key', 'value', 365); // 365 days
const value = StorageManager.getCookie('key');
```

### FirestoreManager

```javascript
// Submit score
await FirestoreManager.submitScore({
  playerName: 'Player1',
  score: 200,
  cropsDestroyed: 20,
  timePlayed: 120
});

// Get top scores
const scores = await FirestoreManager.getTopScores(10);

// Get visitor count
const count = await FirestoreManager.getVisitorCount();

// Real-time listeners
const unsubscribe = FirestoreManager.listenToLeaderboard((scores) => {
  console.log('Updated scores:', scores);
});

// Clean up listeners
unsubscribe();
```

## 🎯 Next Steps

### Recommended Enhancements

1. **Authentication**
   - Add Firebase Authentication
   - User accounts with profiles
   - Secure personal data sync

2. **Enhanced Features**
   - Achievement system
   - Weekly/monthly leaderboards
   - Player profiles with avatars
   - Game replay system

3. **Analytics**
   - Track most popular features
   - Monitor game completion rates
   - Analyze user engagement

4. **Social Features**
   - Share scores on social media
   - Challenge friends
   - Comments on leaderboard

## 📞 Support

If you encounter any issues:

1. Check browser console for errors
2. Verify Firestore is enabled in Firebase Console
3. Review security rules
4. Check network tab for failed requests
5. Ensure you're using a modern browser (Chrome 90+, Firefox 88+, Safari 14+)

---

**Enjoy your upgraded Great Emu War experience with cloud-powered features!** 🦆🔥

