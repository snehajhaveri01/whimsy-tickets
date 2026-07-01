"""Interactive helper to obtain a Google **master token** for gkeepapi.

Google broke plain password login, so gkeepapi needs a master token instead. Run this
once, then paste the printed values into your ``.env``:

    python -m backend.get_token                 # interactive
    python -m backend.get_token --email you@gmail.com --method browser

Two methods are offered:
  1. Browser   — log into https://accounts.google.com/EmbeddedSetup, copy the
                 ``oauth_token`` cookie, and we exchange it. Reliable — recommended.
  2. Password  — quick, but fails on accounts with 2FA / SSO / Workspace hardening.

The master token grants full access to your Keep account — treat it like a password and
never commit it. The printed ``KEEP_DEVICE_ID`` pins the device id so the app later
authenticates with the *same* id this token was minted with.
"""

from __future__ import annotations

import argparse
import getpass
import secrets
import sys

try:
    import gpsoauth
except ImportError:  # pragma: no cover
    print("gpsoauth is not installed. Run: pip install -r requirements.txt")
    sys.exit(1)


EMBEDDED_SETUP_URL = "https://accounts.google.com/EmbeddedSetup"

BROWSER_STEPS = f"""
Browser method:
  1. Open an incognito/private window and go to:
       {EMBEDDED_SETUP_URL}
  2. Sign in with the Google account whose Keep notes you want.
  3. Tap "I agree". The page will likely hang on a spinner — that's expected.
  4. Open DevTools -> Application (or Storage) -> Cookies -> https://accounts.google.com
  5. Copy the VALUE of the cookie named  oauth_token  (it starts with 'oauth2_4/').
     The cookie NAME is 'oauth_token'; you want its VALUE. Grab it fresh right before
     running this — it is single-use and expires quickly.
"""


def _looks_like_gmail(email: str) -> bool:
    e = email.lower()
    return e.endswith("@gmail.com") or e.endswith("@googlemail.com")


def _safe_input(prompt: str, secret: bool = False) -> str:
    try:
        raw = getpass.getpass(prompt) if secret else input(prompt)
    except (EOFError, KeyboardInterrupt):
        print("\nCancelled.")
        raise SystemExit(1)
    return raw.strip()


def _print_failure(response: dict) -> None:
    error = response.get("Error")
    print(f"\n❌ Could not get a master token. Google said: {error or '(no Error field)'}")
    if response.get("ErrorDetail"):
        print(f"   detail: {response['ErrorDetail']}")
    if response.get("Url"):
        print(f"   next-step URL: {response['Url']}")

    if error == "DeviceManagementRequiredOrSyncDisabled":
        print(
            "\n→ This is a Google Workspace ADMIN policy block — the browser method cannot\n"
            "  bypass it. For your account's Organizational Unit, an admin must:\n"
            "   • set Devices → Mobile & endpoints → Universal Settings → Mobile Management\n"
            "     to 'Unmanaged'  (https://admin.google.com/ac/devices/settings/general)\n"
            "   • ensure Keep is enabled  (Apps → Google Workspace → Keep)\n"
            "  If you don't control the admin console, use a personal @gmail.com account\n"
            "  with the notes shared to it."
        )
    elif error in ("NeedsBrowser", "BadAuthentication"):
        print(
            "\n→ Password login won't work for this account. Use method 1 (browser oauth_token).\n"
            "  If the EmbeddedSetup page itself won't complete (custom/SAML SSO), this account\n"
            "  can't be used with the unofficial Keep API — use a personal @gmail.com account\n"
            "  that has the notes shared to it."
        )
    else:
        print(f"\n→ Full response for debugging:\n  {response}")


def _extract_token(response: dict) -> str | None:
    token = response.get("Token")
    if token:
        return token
    _print_failure(response)
    return None


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Obtain a Google Keep master token for Whimsy Desk."
    )
    parser.add_argument("--email", help="Google account email (else you'll be prompted)")
    parser.add_argument(
        "--method",
        choices=["browser", "password"],
        help="Auth method (default: ask; browser is recommended)",
    )
    parser.add_argument(
        "--device-id",
        help="Reuse a specific 16-hex device id instead of generating one (KEEP_DEVICE_ID)",
    )
    args = parser.parse_args(argv)

    print("Whimsy Desk — Google Keep master-token helper\n")

    email = args.email or _safe_input("Google email: ")
    if not email:
        print("An email is required.")
        return 1

    if not _looks_like_gmail(email):
        print(
            f"\n⚠️  {email} looks like a Workspace / custom-domain account.\n"
            "   Password login will almost certainly fail — use the browser method.\n"
            "   Even then, your Workspace admin policy (custom SSO, mobile-device management,\n"
            "   or Keep disabled) may block it. See the README's 'Workspace accounts' notes.\n"
        )

    # 16 hex chars, as gkeepapi/gpsoauth expect for the Android device id. We PRINT this so
    # the app can authenticate with the same device id the token was minted with.
    device_id = args.device_id or secrets.token_hex(8)

    method = args.method
    if not method:
        print("How would you like to authenticate?")
        print("  1) Browser oauth_token (reliable — recommended)")
        print("  2) Password (usually fails for 2FA / SSO / Workspace accounts)")
        choice = _safe_input("Choose [1/2] (default 1): ") or "1"
        method = "password" if choice == "2" else "browser"

    try:
        if method == "password":
            password = _safe_input("Google password: ", secret=True)
            response = gpsoauth.perform_master_login(email, password, device_id)
        else:
            print(BROWSER_STEPS)
            oauth_token = _safe_input("Paste the oauth_token cookie value: ")
            if not oauth_token:
                print("No oauth_token provided.")
                return 1
            if not oauth_token.startswith("oauth2_4/"):
                print(
                    "⚠️  That doesn't look like an oauth_token value (it should start with\n"
                    "    'oauth2_4/'). Make sure you copied the cookie's VALUE, not its name.\n"
                    "    Trying anyway…"
                )
            response = gpsoauth.exchange_token(email, oauth_token, device_id)
    except Exception as exc:  # network / library errors — show a friendly message
        print(f"\n❌ The request to Google failed: {exc}")
        return 1

    token = _extract_token(response)
    if not token:
        return 1

    print("\n✅ Success! Add these lines to your .env (in the project root):\n")
    print(f"KEEP_EMAIL={email}")
    print(f"KEEP_MASTER_TOKEN={token}")
    print(f"KEEP_DEVICE_ID={device_id}")
    print("DEMO_MODE=false")
    print(
        "\nKeep the token secret — it grants full access to your Keep notes.\n"
        "KEEP_DEVICE_ID pins the device id so the app authenticates with the same id\n"
        "this token was minted with."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
