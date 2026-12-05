import type { tags } from 'typia';

/** The UUID of the Grouper client application for authentication validation. */
export const CLIENT_AUTH_APP_ID: string & tags.Format<'uuid'> = process.env['GROUPER_ClientAuthApp'] ?? '00000000-0000-0000-0000-000000000000';
