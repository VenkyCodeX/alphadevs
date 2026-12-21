import account from './account.js';
import { createSarvamCallback } from '../sarvam-callback.js';

// The Web Request interface preserves the signed bytes independently of the
// parsed req.body used by the existing account and n8n endpoint.
export default {
  fetch: createSarvamCallback({
    getSecret: () => process.env.SARVAM_WEBHOOK_SIGNING_SECRET,
    save: account.saveVoiceEvent
  })
};
