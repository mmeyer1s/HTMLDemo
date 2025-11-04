# Firebase Setup Guide

## Overview
Your HTML Demo site has been configured to work with Firebase. This guide will help you get everything set up and deployed.

## What's Been Configured

### Files Added/Modified:
1. **js/firebase-config.js** - Firebase initialization and configuration
2. **firebase.json** - Firebase hosting configuration
3. **.firebaserc** - Firebase project configuration
4. **index.html** - Updated with Firebase scripts
5. **pong/pong.html** - Updated with Firebase scripts
6. **pages/about.html** - Updated with Firebase scripts
7. **pages/timeline-detail.html** - Updated with Firebase scripts

## Firebase Features Enabled
- Firebase Analytics (automatically tracks page views and user interactions)
- Ready for Firebase Hosting deployment

## Prerequisites

To deploy to Firebase, you need:
1. **Node.js and npm** installed on your system
   - Download from: https://nodejs.org/
   - This will install both Node.js and npm

2. **Firebase CLI** (Command Line Interface)
   ```powershell
   npm install -g firebase-tools
   ```

## Deployment Steps

### 1. Install Node.js (if not already installed)
- Download from https://nodejs.org/
- Install the LTS (Long Term Support) version
- Verify installation:
  ```powershell
  node --version
  npm --version
  ```

### 2. Install Firebase CLI
```powershell
npm install -g firebase-tools
```

### 3. Login to Firebase
```powershell
firebase login
```
This will open a browser window for you to authenticate with your Google account.

### 4. Verify Project Configuration
Your project is already configured for Firebase project: `htcsdemosite`

To verify:
```powershell
firebase projects:list
```

### 5. Deploy to Firebase Hosting
```powershell
firebase deploy
```

Or to deploy only hosting:
```powershell
firebase deploy --only hosting
```

### 6. View Your Live Site
After deployment, your site will be available at:
- **https://htcsdemosite.web.app**
- **https://htcsdemosite.firebaseapp.com**

## Local Testing

To test your site locally before deploying:
```powershell
firebase serve
```

Then visit: http://localhost:5000

## Firebase Analytics

Firebase Analytics is automatically initialized on all pages. It will track:
- Page views
- User engagement
- Session duration
- And more!

View analytics in the Firebase Console:
https://console.firebase.google.com/project/htcsdemosite/analytics

## Configuration Details

### Firebase Config (in js/firebase-config.js):
```javascript
{
  apiKey: "AIzaSyBfTj1iCxobKoNcnxqxBbNBbxgQXwLTCUw",
  authDomain: "htcsdemosite.firebaseapp.com",
  projectId: "htcsdemosite",
  storageBucket: "htcsdemosite.firebasestorage.app",
  messagingSenderId: "745298088367",
  appId: "1:745298088367:web:59271f8328e6240df71f5a",
  measurementId: "G-N046PYK7TS"
}
```

## Additional Firebase Services You Can Add

1. **Authentication** - Add user login
2. **Firestore** - Real-time database
3. **Cloud Storage** - File uploads
4. **Cloud Functions** - Backend logic
5. **Realtime Database** - Sync data

## Troubleshooting

### "npm is not recognized"
- Install Node.js from https://nodejs.org/
- Restart your PowerShell/terminal after installation

### "firebase is not recognized"
- Install Firebase CLI: `npm install -g firebase-tools`
- Make sure npm is in your system PATH

### Permission Errors
- Run PowerShell as Administrator
- Or use: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## Useful Commands

```powershell
# Check Firebase CLI version
firebase --version

# View project info
firebase projects:list

# Deploy
firebase deploy

# Deploy only hosting
firebase deploy --only hosting

# Test locally
firebase serve

# View deployment history
firebase hosting:list

# Rollback to previous version
firebase hosting:rollback

# View logs
firebase functions:log
```

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Hosting Guide](https://firebase.google.com/docs/hosting)
- [Firebase Analytics](https://firebase.google.com/docs/analytics)

## Support

For Firebase support:
- Stack Overflow: https://stackoverflow.com/questions/tagged/firebase
- Firebase Community Slack: https://firebase.community/

---

**Next Steps:**
1. Install Node.js if you haven't already
2. Install Firebase CLI: `npm install -g firebase-tools`
3. Login: `firebase login`
4. Deploy: `firebase deploy`

Your site is now ready for Firebase! 🚀

