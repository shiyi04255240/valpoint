// Compatibility surface for the compiled Flutter app. There is no Auth SDK,
// account registry, credential, token persistence, or authentication service.
// The historical uid field is a constant workspace key shared by all browsers.
export const WORKSPACE_ID = 'local-workspace';
const profile = Object.freeze({uid: WORKSPACE_ID, displayName: 'Local Workspace',
  email: null, emailVerified: false, isAnonymous: false, phoneNumber: null,
  photoURL: null, providerData: [], providerId: 'local', refreshToken: '', tenantId: null,
  metadata: {creationTime: null, lastSignInTime: null}});
const user = Object.freeze({...profile, toJSON: () => ({...profile}),
  getIdToken: async () => '', getIdTokenResult: async () => ({token: '', claims: {}})});
const instances = new WeakMap();
function subscribe(observer) {
  let active = true;
  queueMicrotask(() => {if (active) typeof observer === 'function' ? observer(user) : observer.next?.(user);});
  return () => {active = false;};
}
export function initializeAuth(app) {
  if (!instances.has(app)) instances.set(app, {
    app, currentUser: user, languageCode: null, tenantId: null,
    onAuthStateChanged: subscribe, onIdTokenChanged: subscribe,
    authStateReady: async () => {}, useDeviceLanguage() {}, signOut: async () => {}
  });
  // Forget only the old app's login preference, never workspace content.
  try {localStorage.removeItem('valoplant-local.identity');} catch {}
  return instances.get(app);
}
export const getAuth = initializeAuth;
export const indexedDBLocalPersistence = {};
export const browserLocalPersistence = {};
export const browserSessionPersistence = {};
export const browserPopupRedirectResolver = {};
export const debugErrorMap = () => ({});
export const multiFactor = () => ({enrolledFactors: []});
export const getAdditionalUserInfo = () => null;
const result = async () => ({user, providerId: null, operationType: 'signIn'});
export const signInAnonymously = result;
export const signOut = async () => {};
const unsupported = async () => {throw new Error('Account sign-in is not available in the local workspace.');};
export const signInWithCredential = unsupported;
export const signInWithCustomToken = unsupported;
export const signInWithPopup = unsupported;
// Flutter's generic credential converter reads this even for a local result.
export class OAuthProvider {static credentialFromResult() {return null;} static credentialFromError() {return null;}}
