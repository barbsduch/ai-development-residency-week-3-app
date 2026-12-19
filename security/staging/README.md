# Dance Tonight local staging

Open the [app](http://127.0.0.1:34167/) or [local inbox](http://127.0.0.1:22875/) on this Mac. The inbox port may change after recreation. Four synthetic accounts remain for repeat runs. Their generated logins are in the private file `/private/tmp/dt-week6-local/fixtures.private.json`. Keep the file on this machine. Changing these passwords manually will break the replay.

## Restart and replay

Use the repository root on this Mac with Homebrew Node 26, Supabase CLI 3.5, Python 3 and the installed week-3-app dependencies. If the app is already running, skip the first command.

1. Run `bash security/staging/run.sh start` in a terminal. Leave it running.
2. Run `bash security/staging/run.sh test` in another terminal. Signup and email recovery run once per fresh set of fixtures. The photo test returns exit code 1 while GPS data survives. The abuse test (Week 6 attack cases) returns exit code 1 while the security headers are missing. Check the cleanup messages.
3. Stop Next with Ctrl+C. To stop the test stack separately, run `(export HOME=/private/tmp/dt-week6-local && cd "$HOME/dance-stage" && supabase stop)` in a terminal on this Mac.

The private temporary directory may disappear after a reboot. On first creation the launcher exports the committed app and migrations from HEAD, links installed dependencies and builds against a separate native Supabase stack. Restarts reuse that snapshot. New commits do not automatically enter an existing snapshot. The initial build can download fonts and CLI components. Never copy production environment files into this directory or link this stack to a hosted project.

## Coverage

The scripts exercise local Auth, Mailpit, Storage, PostgREST and Next. The SDK uses an in-memory cookie jar. A separate Chrome check covered the reset link and sign-out. The SQL suite and Chrome checks are separate from the replay command. See the [evidence](../local-test-output.md#native-staging) and [open checks](../WHAT-I-COULD-NOT-VERIFY.md). HTTP loopback cannot establish hosted HTTPS, Vercel configuration or live email behaviour.
