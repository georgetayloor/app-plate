# AppPlate

Expo starter template with RevenueCat payments and Cloudflare R2 image uploads out of the box.

Built with Expo SDK 55, Expo Router, TypeScript, RevenueCat, and Cloudflare R2.

## What's included

- **Paywall screen** — fetches your offering from RevenueCat, shows the price, handles purchase and restore
- **Settings screen** — shows pro status, restore purchases button
- **Purchase provider** — React context that tracks entitlement status app-wide via `usePurchases()` hook
- **Image uploads** — pick images from the library and upload to Cloudflare R2 via `useImageUpload()` hook
- **R2 client** — upload, read, delete, and list images via a Cloudflare Worker
- **Cloudflare Worker** — included in `/worker`, ready to deploy with Wrangler
- **Modal navigation** — paywall and settings slide up as modals

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/yourusername/app-plate.git
cd app-plate
npm install
```

### 2. Configure your app identity

Edit `app.json`:

```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug",
    "scheme": "yourapp",
    "ios": {
      "bundleIdentifier": "com.yourcompany.yourapp"
    },
    "android": {
      "package": "com.yourcompany.yourapp"
    }
  }
}
```

You'll need a registered App ID from [Apple Developer](https://developer.apple.com/account/resources/identifiers/list) with a matching bundle identifier.

### 3. Set up RevenueCat

1. Create an account at [revenuecat.com](https://www.revenuecat.com)
2. Create a new project and add your app ([docs](https://www.revenuecat.com/docs/getting-started/quickstart))
3. Get your API keys from **Project Settings → API Keys**
4. Create an entitlement (e.g., `pro`) ([docs](https://www.revenuecat.com/docs/getting-started/entitlements))
5. Create a product in App Store Connect / Google Play Console
6. Create an offering in RevenueCat and attach the product ([docs](https://www.revenuecat.com/docs/getting-started/displaying-products))

Then add your keys to `.env`:

```
EXPO_PUBLIC_REVENUECAT_IOS_KEY=appl_your_key_here
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=goog_your_key_here
```

And update the entitlement ID in `src/hooks/usePurchases.tsx` if it's not `"pro"`:

```typescript
export const ENTITLEMENT_ID = "pro"; // must match RevenueCat
```

### 4. Set up Cloudflare R2

1. Create a Cloudflare account at [cloudflare.com](https://www.cloudflare.com)
2. Go to **R2 Object Storage** and create a bucket ([docs](https://developers.cloudflare.com/r2/get-started/))
3. Install Wrangler: `npm install -g wrangler`
4. Update `worker/wrangler.toml` with your bucket name:
   ```toml
   [[r2_buckets]]
   binding = "BUCKET"
   bucket_name = "your-bucket-name"
   ```
5. Set your API token secret:
   ```bash
   cd worker
   npx wrangler secret put API_TOKEN
   # Enter a secure random string when prompted
   ```
6. Deploy the worker:
   ```bash
   cd worker
   npx wrangler deploy
   ```
7. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   ```
   EXPO_PUBLIC_R2_WORKER_URL=https://app-plate-api.your-subdomain.workers.dev
   EXPO_PUBLIC_R2_API_TOKEN=the-same-token-you-set-above
   ```

### 5. Customize the paywall

Edit `src/app/paywall.tsx`:

- Change the title, subtitle, emoji, and feature list
- The package type defaults to `lifetime` — change the lookup in `useEffect` if you're using `monthly`, `annual`, etc.

### 6. Run it

```bash
# Start dev server
npx expo start

# Or build for device
npx expo prebuild --platform ios --clean
npx expo run:ios --device
```

> RevenueCat requires a native build — it won't work in Expo Go. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/).

## Project structure

```
src/
├── app/
│   ├── _layout.tsx         # Root layout with PurchaseProvider
│   ├── index.tsx            # Home screen
│   ├── paywall.tsx          # Paywall modal
│   └── settings.tsx         # Settings modal
├── hooks/
│   ├── usePurchases.tsx     # RevenueCat context provider
│   └── useImageUpload.tsx   # Image picker + R2 upload hook
└── lib/
    └── r2.ts               # R2 client (upload, read, delete, list)

worker/
├── index.ts                 # Cloudflare Worker for R2
└── wrangler.toml            # Wrangler config
```

## Using the purchase hook

```tsx
import { usePurchases } from "@/hooks/usePurchases";

function MyComponent() {
  const { isPro, loading } = usePurchases();

  if (loading) return <ActivityIndicator />;

  return isPro ? <ProContent /> : <FreeContent />;
}
```

## Gating content

To lock features behind the paywall, check `isPro` and redirect:

```tsx
const { isPro } = usePurchases();

function handleLockedFeature() {
  if (!isPro) {
    router.push("/paywall");
    return;
  }
  // do the thing
}
```

## Uploading images

```tsx
import { useImageUpload } from "@/hooks/useImageUpload";

function MyComponent() {
  const { pickAndUpload, uploading, error } = useImageUpload();

  async function handleUpload() {
    const result = await pickAndUpload();
    if (result) {
      console.log("Uploaded:", result.url);
    }
  }

  return (
    <Button
      title={uploading ? "Uploading..." : "Upload Image"}
      onPress={handleUpload}
      disabled={uploading}
    />
  );
}
```

## Reading and managing images

```tsx
import { getImageUrl, listImages, deleteImage } from "@/lib/r2";

// Get a URL for display
const url = getImageUrl("abc123.jpg");

// List all images
const images = await listImages();

// Delete an image
await deleteImage("abc123.jpg");
```

## Submitting to the App Store

1. `npx expo prebuild --platform ios --clean`
2. `open ios/*.xcworkspace`
3. Select your team, set destination to **Any iOS Device**, **Product → Archive**
4. **Distribute App → App Store Connect → Upload**

Don't forget:
- Add a privacy policy URL in App Store Connect
- Set up your in-app purchase product in App Store Connect before submitting
- Enable the **In-App Purchase** capability in Xcode

## Links

- [Expo docs](https://docs.expo.dev)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [RevenueCat quickstart](https://www.revenuecat.com/docs/getting-started/quickstart)
- [RevenueCat React Native SDK](https://www.revenuecat.com/docs/getting-started/installation/reactnative)
- [Cloudflare R2 docs](https://developers.cloudflare.com/r2/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- [App Store Connect](https://appstoreconnect.apple.com)

## License

MIT
