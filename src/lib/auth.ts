import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db, googleAuthProvider, handleFirestoreError, OperationType } from './firebase';
import type { AuthRole, AuthSession, FarmerPreferences, Seller } from '../types';

export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000;
export const BOOTSTRAP_ADMIN_EMAIL = 'amantamboli0904@gmail.com';

export interface UserProfileDoc {
  uid: string;
  role: AuthRole;
  name: string;
  state: string;
  district: string;
  soil?: FarmerPreferences['soil'];
  season?: FarmerPreferences['season'];
  sellerId?: string;
}

export type ResolveAuthResult =
  | { status: 'authenticated'; session: AuthSession }
  | { status: 'needs_onboarding'; user: User }
  | { status: 'pending_approval'; seller: Seller; user: User }
  | { status: 'seller_blocked'; seller: Seller; user: User }
  | { status: 'denied'; error: string };

export async function signInWithGooglePopup(): Promise<User> {
  try {
    const credential = await signInWithPopup(auth, googleAuthProvider);
    if (!credential.user.emailVerified) {
      await signOut(auth);
      throw new Error('Please use a Google account with a verified email address.');
    }
    return credential.user;
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      throw new Error(
        `Domain "${host}" is not yet authorized in Firebase Authentication. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`
      );
    }
    if (code === 'auth/popup-blocked') {
      throw new Error('Sign-in popup was blocked by the browser. Please allow popups for this site and try again.');
    }
    if (code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in popup was closed before finishing. Please try again.');
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error('Google Sign-In is not enabled in Firebase Authentication. Enable Google under Authentication → Sign-in method.');
    }
    throw err;
  }
}

export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfileDoc | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfileDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchSellerById(sellerId: string): Promise<Seller | null> {
  const path = `sellers/${sellerId}`;
  try {
    const snap = await getDoc(doc(db, 'sellers', sellerId));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      id: String(data.id),
      ownerUid: String(data.ownerUid),
      businessName: String(data.businessName),
      ownerName: String(data.ownerName),
      gstNumber: String(data.gstNumber),
      licenseNumber: String(data.licenseNumber),
      state: String(data.state),
      district: String(data.district),
      status: data.status as Seller['status'],
      registeredAt:
        typeof (data.registeredAt as { toDate?: () => Date })?.toDate === 'function'
          ? (data.registeredAt as { toDate: () => Date }).toDate().toISOString()
          : new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function checkIsGovernmentAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

function profileToSession(user: User, profile: UserProfileDoc): AuthSession {
  return {
    userId: user.uid,
    role: profile.role,
    name: profile.name,
    identifier: user.email || user.uid,
    sellerId: profile.sellerId,
    state: profile.state,
    district: profile.district,
    farmerPrefs:
      profile.role === 'farmer'
        ? {
            soil: profile.soil || 'Black',
            season: profile.season || 'Kharif',
          }
        : undefined,
    loginTime: new Date().toISOString(),
  };
}

export async function resolveSessionFromUser(user: User): Promise<AuthSession | null> {
  if (!user.emailVerified) return null;

  const isAdmin = await checkIsGovernmentAdmin(user);
  const profile = await fetchUserProfile(user.uid);

  if (isAdmin) {
    if (profile && profile.role !== 'government') {
      return null;
    }
    return await ensureGovernmentSession(user);
  }

  if (profile) {
    if (profile.role === 'government') {
      return null;
    }
    if (profile.role === 'manufacturer') {
      if (!profile.sellerId) return null;
      const seller = await fetchSellerById(profile.sellerId);
      if (!seller || seller.status !== 'Approved') return null;
    }
    return profileToSession(user, profile);
  }

  return null;
}

export async function ensureGovernmentSession(user: User): Promise<AuthSession> {
  const uid = user.uid;
  const email = user.email || BOOTSTRAP_ADMIN_EMAIL;
  const displayName = (user.displayName || 'Agriculture Official').trim().slice(0, 100);

  const existingProfile = await fetchUserProfile(uid);
  if (existingProfile && existingProfile.role !== 'government') {
    throw new Error(
      `This Google account is registered as ${existingProfile.role}. Please sign in through that portal.`
    );
  }

  const batch = writeBatch(db);
  const adminSnap = await getDoc(doc(db, 'admins', uid));
  if (!adminSnap.exists()) {
    batch.set(doc(db, 'admins', uid), {
      uid,
      email,
      name: displayName,
      officialId: `GOV-${uid.slice(0, 6).toUpperCase()}`,
      createdAt: serverTimestamp(),
    });
  }

  if (!existingProfile) {
    batch.set(doc(db, 'users', uid), {
      uid,
      role: 'government',
      name: displayName,
      state: 'Maharashtra',
      district: 'Pune',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    if (!adminSnap.exists() || !existingProfile) {
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
  }

  return {
    userId: uid,
    role: 'government',
    name: existingProfile?.name || displayName,
    identifier: email,
    state: existingProfile?.state || 'Maharashtra',
    district: existingProfile?.district || 'Pune',
    loginTime: new Date().toISOString(),
  };
}

export async function resolvePortalLogin(
  user: User,
  expectedRole: AuthRole
): Promise<ResolveAuthResult> {
  if (expectedRole === 'government') {
    const isAdmin = await checkIsGovernmentAdmin(user);
    if (!isAdmin) {
      await signOut(auth);
      return {
        status: 'denied',
        error:
          'Access denied: This Google account is not authorized as a Department of Agriculture official.',
      };
    }
    try {
      const session = await ensureGovernmentSession(user);
      return { status: 'authenticated', session };
    } catch (err) {
      await signOut(auth);
      return {
        status: 'denied',
        error: err instanceof Error ? err.message : 'Unable to verify official account.',
      };
    }
  }

  if (await checkIsGovernmentAdmin(user)) {
    await signOut(auth);
    return {
      status: 'denied',
      error:
        'Access denied: This Google account is reserved exclusively for the Government portal and cannot sign in or register as a Farmer or Manufacturer.',
    };
  }

  const profile = await fetchUserProfile(user.uid);
  if (!profile) {
    return { status: 'needs_onboarding', user };
  }

  if (profile.role !== expectedRole) {
    await signOut(auth);
    const label =
      profile.role === 'farmer'
        ? 'Farmer'
        : profile.role === 'manufacturer'
          ? 'Manufacturer'
          : 'Government';
    return {
      status: 'denied',
      error: `This Google account is already registered under the ${label} portal. Please sign in there.`,
    };
  }

  if (expectedRole === 'manufacturer') {
    if (!profile.sellerId) {
      return { status: 'needs_onboarding', user };
    }
    const seller = await fetchSellerById(profile.sellerId);
    if (!seller) {
      return { status: 'needs_onboarding', user };
    }
    if (seller.status === 'Pending') {
      return { status: 'pending_approval', seller, user };
    }
    if (seller.status === 'Blocked') {
      return { status: 'seller_blocked', seller, user };
    }
  }

  return { status: 'authenticated', session: profileToSession(user, profile) };
}

export async function completeFarmerOnboarding(
  user: User,
  data: {
    name: string;
    mobile: string;
    village: string;
    state: string;
    district: string;
  }
): Promise<AuthSession> {
  if (await checkIsGovernmentAdmin(user)) {
    await signOut(auth);
    throw new Error(
      'Access denied: This Google account is reserved exclusively for the Government portal and cannot register as a Farmer.'
    );
  }

  const cleanName = data.name.trim();
  const cleanMobile = data.mobile.replace(/\s+/g, '').trim();
  const cleanVillage = data.village.trim();

  if (cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (cleanMobile && !/^\+?[0-9]{10,13}$/.test(cleanMobile)) {
    throw new Error('Please enter a valid 10-digit mobile number.');
  }

  const uid = user.uid;
  const batch = writeBatch(db);
  batch.set(doc(db, 'users', uid), {
    uid,
    role: 'farmer',
    name: cleanName.slice(0, 100),
    state: data.state,
    district: data.district,
    soil: 'Black',
    season: 'Kharif',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'users', uid, 'private', 'info'), {
    uid,
    email: (user.email || '').slice(0, 160),
    mobile: cleanMobile.slice(0, 24),
    village: cleanVillage.slice(0, 100),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  return {
    userId: uid,
    role: 'farmer',
    name: cleanName,
    identifier: user.email || uid,
    state: data.state,
    district: data.district,
    farmerPrefs: { soil: 'Black', season: 'Kharif' },
    loginTime: new Date().toISOString(),
  };
}

export async function completeManufacturerOnboarding(
  user: User,
  data: {
    businessName: string;
    ownerName: string;
    phone: string;
    gstNumber: string;
    licenseNumber: string;
    address: string;
    state: string;
    district: string;
  }
): Promise<Seller> {
  if (await checkIsGovernmentAdmin(user)) {
    await signOut(auth);
    throw new Error(
      'Access denied: This Google account is reserved exclusively for the Government portal and cannot register as a Manufacturer.'
    );
  }

  const businessName = data.businessName.trim();
  const ownerName = data.ownerName.trim();
  const phone = data.phone.trim();
  const gstNumber = data.gstNumber.trim().toUpperCase();
  const licenseNumber = data.licenseNumber.trim().toUpperCase();
  const address = data.address.trim();

  if (businessName.length < 2 || ownerName.length < 2) {
    throw new Error('Business name and owner name are required.');
  }
  if (!/^[0-9A-Z]{15}$/.test(gstNumber)) {
    throw new Error('GSTIN must be exactly 15 alphanumeric characters.');
  }
  if (licenseNumber.length < 4) {
    throw new Error('Please enter a valid seed/pesticide license number.');
  }
  if (phone.length < 6 || address.length < 3) {
    throw new Error('Please enter a valid contact phone and business address.');
  }

  const uid = user.uid;
  const sellerId = `sel_${uid.slice(0, 16)}_${Date.now().toString(36)}`;
  const email = (user.email || '').slice(0, 160);

  const batch = writeBatch(db);
  batch.set(doc(db, 'users', uid), {
    uid,
    role: 'manufacturer',
    name: businessName.slice(0, 100),
    state: data.state,
    district: data.district,
    sellerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'users', uid, 'private', 'info'), {
    uid,
    email,
    mobile: phone.slice(0, 24),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'sellers', sellerId), {
    id: sellerId,
    ownerUid: uid,
    businessName: businessName.slice(0, 120),
    ownerName: ownerName.slice(0, 100),
    gstNumber,
    licenseNumber: licenseNumber.slice(0, 60),
    state: data.state,
    district: data.district,
    status: 'Pending',
    registeredAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'sellers', sellerId, 'private', 'contact'), {
    ownerUid: uid,
    email,
    phone: phone.slice(0, 24),
    address: address.slice(0, 250),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sellers/${sellerId}`);
  }

  return {
    id: sellerId,
    ownerUid: uid,
    businessName,
    ownerName,
    gstNumber,
    licenseNumber,
    state: data.state,
    district: data.district,
    status: 'Pending',
    registeredAt: new Date().toISOString(),
  };
}
