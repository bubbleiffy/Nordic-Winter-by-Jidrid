NORDIC WINTER R20 — PUBLIC PWA SHELL
This ZIP intentionally includes NO private trip data, images, documents, names, seats or booking evidence.
1. Extract the ZIP.
2. Serve/upload only these public files to an HTTPS static host (for local desktop test, python -m http.server).
3. Open index.html via Safari on iPhone, choose the PRIVATE R20 JSON from Files. The app imports it locally via browser File API; it is not uploaded. IndexedDB stores the plan and localStorage stores progress.
4. Safari Share > Add to Home Screen. Open once online so the service worker caches the shell; then test reopening offline.
5. Back up JSON + progress regularly. Clear imported data before using a shared device.
Do not publish Nordic_PRIVATE_R20.json, Nordic_PRIVATE_R20.html or the private infographic. A private HTML can be viewed independently without a server, but installation/offline service worker needs HTTPS hosting of this shell.
The app has no external scripts, fonts, trackers or network upload. Map/source links open externally when online. Native iPhone Safari installation requires device testing.
