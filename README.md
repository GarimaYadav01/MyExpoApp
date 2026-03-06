# CourseHub 📚

A full-featured Expo React Native course catalog application with authentication, WebView integration, local notifications, and offline support.

## Screenshots

> Run the app and scan the QR code with Expo Go to see it in action.

## Setup Instructions

### Prerequisites

- Node.js >= 18
- npm >= 9
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your iOS/Android device OR an Android/iOS Simulator

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd coursehub

# 2. Install dependencies
npm install

# 3. Start the development server
npx expo start
```

### Running on a Device

- **Expo Go (physical device):** Scan the QR code shown in terminal with the Expo Go app
- **Android Emulator:** Press `a` in the terminal
- **iOS Simulator:** Press `i` in the terminal

### Demo Credentials

The app uses [dummyjson.com](https://dummyjson.com) as a realistic mock backend.

> **Username:** `emilys`  
> **Password:** `emilyspass`

Or create a new account via the Register screen.

---

## Environment Variables

No `.env` file is required. The app uses `https://dummyjson.com` as its API base URL, which is hardcoded in `services/api.ts`. To point to a different backend, update `BASE_URL` in that file.

---

## Key Architectural Decisions

### 1. Mock API via DummyJSON
Since no backend URL was specified, the app uses `dummyjson.com` to fill in `/api/v1/public/randomusers` (→ `/users`) and `/api/v1/public/randomproducts` (→ `/products`) semantics. Users (instructors) and products (courses) are combined client-side to form Course objects.

### 2. State Management
| Need | Solution |
|---|---|
| Auth token & user | `expo-secure-store` via Zustand (`useAuthStore`) |
| Bookmarks, enrollments, prefs | `@react-native-async-storage/async-storage` via Zustand (`useAppStore`) |
| Course cache | `AsyncStorage` key `courses_cache` |

### 3. Navigation (Expo Router)
- `(auth)/login` and `(auth)/register` — unauthenticated stack
- `(tabs)/index`, `(tabs)/bookmarks`, `(tabs)/profile` — authenticated tab navigator
- `course/[id]` — course detail (dynamic route)
- `course/webview/[id]` — embedded WebView content viewer

### 4. High-Performance Lists
Uses `@legendapp/list`'s `LegendList` component with:
- `estimatedItemSize` hint for smooth virtualization
- `keyExtractor` for stable keys
- `memo`-wrapped `CourseCard` items
- `RefreshControl` for pull-to-refresh without jank

### 5. WebView Integration
- `course/webview/[id]` loads a fully self-contained HTML string built from the course data
- The WebView posts a JSON message (`{ action: 'enroll', courseId }`) to native via `window.ReactNativeWebView.postMessage`
- Native catches this with `onMessage` and calls `enrollCourse` in the Zustand store

### 6. Local Notifications
- On first launch, `expo-notifications` permission is requested
- **Bookmark Milestone:** A notification fires immediately when the user's 5th bookmark is added
- **Inactivity Reminder:** A 24-hour scheduled notification is set whenever the app goes to background; it is cancelled the moment the app becomes active again

### 7. Offline Support
- `@react-native-community/netinfo` monitors connectivity in `_layout.tsx`
- An `OfflineBanner` component is shown at the top of the screen when no connection is detected
- Axios request timeout (10s) and a 2-retry interceptor handle network failures gracefully

---

## Project Structure

```
├── app/
│   ├── _layout.tsx           # Root layout: auth routing, notifications, NetInfo
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Bottom tab navigator
│   │   ├── index.tsx         # Course catalog with LegendList
│   │   ├── bookmarks.tsx     # Saved bookmarks
│   │   └── profile.tsx       # User profile & stats
│   └── course/
│       ├── [id].tsx          # Course detail screen
│       └── webview/[id].tsx  # WebView content viewer
├── components/
│   ├── CourseCard.tsx        # Memoized course list card
│   └── OfflineBanner.tsx     # Offline status indicator
├── services/
│   ├── api.ts                # Axios client + retry + API methods
│   └── notifications.ts      # Expo Notifications helper
└── store/
    ├── useAuthStore.ts       # Auth state (SecureStore)
    └── useAppStore.ts        # Bookmarks, enrollments, prefs (AsyncStorage)
```

---

## Known Issues / Limitations

- **Course cache is not invalidated on logout** — newly logged-in users will see the same cached courses until they pull-to-refresh.
- **Register flow** uses dummyjson's `/users/add` which creates a mock user without a real token; the mock token `mock-token-{id}` is used, so token validation will fail on re-launch for registered (non-demo) users.
- **WebView on iOS** requires the app to be run via a development build (not Expo Go) if `react-native-webview` is used.
- **Push notifications** are not supported in Expo Go on iOS; test on Android Expo Go or a development build.

---

## Build Instructions (APK)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure (first time)
eas build:configure

# Build Android APK (development)
eas build --platform android --profile development
```

Alternatively, for a local build:

```bash
npx expo run:android
```
