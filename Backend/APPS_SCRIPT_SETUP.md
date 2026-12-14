# Google Apps Script email setup

The Django backend sends signup and password-reset OTPs to Apps Script. Contact
form submissions are sent to both the configured admin email and the person
who submitted the form. Keep the Apps Script URL and shared secret on the
backend only; never add them to a `VITE_` variable.

1. Create a Google Apps Script project and replace its `Code.gs` with
   [`apps_script/Code.gs`](./apps_script/Code.gs).
2. In **Project Settings**, under **Script Properties**, add `APP_SCRIPT_SECRET` with a
   long random value.
3. Deploy as a **Web app**, choose to execute as yourself, and allow access to
   anyone. The endpoint still checks the shared secret on every request.
4. Copy the deployed `/exec` URL into the Django backend environment:
   `APP_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec`
5. Set the same secret in the Django backend environment as
   `APP_SCRIPT_SECRET`, and set the receiving inbox as `ADMIN_EMAIL`.
6. Redeploy/restart Django after setting the variables. Submit a contact form
   and test signup/reset with an inbox you can access. Google may ask the script
   owner to authorize sending email on first use.

The backend exposes:

- `POST /api/auth/signup/` to request a signup code.
- `POST /api/auth/verify-signup-otp/` to verify it and create the account.
- `POST /api/auth/forgot-password` to request a password-reset code.
- `POST /api/auth/verify-reset-otp` to verify the code and issue a short-lived
  reset token.
- `POST /api/auth/reset-password` to set the new password.
- `POST /api/contact/` to email the admin and send the submitter a receipt.

OTP codes expire after 10 minutes, allow at most five guesses, and can be
resent after a 60-second cooldown. Password-reset tokens expire after 15
minutes. MongoDB stores hashed OTPs and reset tokens, not their plaintext
values.
