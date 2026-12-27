import { session as electronSession, type Session } from 'electron';
import { isAllowedPermission } from './security';

export const SITE_PARTITION = 'persist:sabari-official';

/** Returns the persistent, isolated profile used only for the official website. */
export function getSiteSession(): Session {
  const site = electronSession.fromPartition(SITE_PARTITION, { cache: true });

  site.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(isAllowedPermission(permission));
  });
  site.setPermissionCheckHandler((_wc, permission) => isAllowedPermission(permission));
  site.setDevicePermissionHandler(() => false);
  site.setDisplayMediaRequestHandler((_request, callback) => callback({}));
  site.setSpellCheckerEnabled(false);

  return site;
}

/** User-initiated: removes cookies, logins, cache and stored site data for the official profile. */
export async function clearSiteSession(site: Session): Promise<void> {
  await site.clearStorageData();
  await site.clearCache();
  await site.clearAuthCache();
  await site.clearHostResolverCache();
}
