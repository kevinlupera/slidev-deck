# Publishing the deck to GitHub Pages

The scaffold already ships `.github/workflows/deploy.yml` (build with `--base /<repo>/`, upload, deploy on every push to `main`). What it cannot do alone: create the repo and turn Pages on. These steps ran end to end on a real deck.

Hosting is free on a public repo: GitHub Pages is included with GitHub Free for public repositories, and Actions minutes are free on public repositories. Pages on a private repo needs a paid plan (Pro, Team or Enterprise). Limits: published site up to 1 GB, soft limit of 100 GB of bandwidth per month.

## Rules

- Creating a repo, enabling Pages and pushing publish the deck. Ask once and wait: repo name, visibility (default public, which is the free option; Pages on a private repo needs a paid plan), and that the user wants it online. Never publish unasked.
- Never publish a deck that commits official icons (`public/icons/` must be gitignored; the workflow fetches them), secrets, or private references.

## Preconditions

1. `gh auth status` succeeds; otherwise ask the user to run `gh auth login`.
2. The deck is a git repo with a commit on `main`, and `pnpm build` and `pnpm shoot` pass.
3. `seoMeta` uses absolute URLs for the final address, `https://<user>.github.io/<repo>/` plus `og.png` (1200 x 630, in `public/`), and `routerMode: hash`.

## Steps

```bash
# 1. repo + first push (the first workflow run may start before Pages exists)
gh repo create <user>/<repo> --public --source . --remote origin --push --description "<talk title>"

# 2. turn Pages on with GitHub Actions as the source; prints the site URL
gh api -X POST repos/<user>/<repo>/pages -f build_type=workflow -q .html_url
# already enabled (HTTP 409): gh api -X PUT repos/<user>/<repo>/pages -f build_type=workflow

# 3. wait for the deploy; if the first run failed at configure-pages, rerun it
gh run watch "$(gh run list --limit 1 --json databaseId -q '.[0].databaseId')" --exit-status
gh run rerun <run-id>      # only when step 2 happened after the run started
```

## Example

Worked example for a deck in `powertools-deck/`, user `kevinlupera`, after the user confirmed the name and a public repo:

```bash
cd powertools-deck
git init -b main && git add . && git commit -m "First version of the deck"
gh repo create kevinlupera/powertools-deck --public --source . --remote origin --push \
  --description "Powertools for AWS Lambda in 20 minutes"
gh api -X POST repos/kevinlupera/powertools-deck/pages -f build_type=workflow -q .html_url
# -> https://kevinlupera.github.io/powertools-deck/
gh run watch "$(gh run list --limit 1 --json databaseId -q '.[0].databaseId')" --exit-status
curl -sS -o /dev/null -w '%{http_code}\n' https://kevinlupera.github.io/powertools-deck/
curl -sS -o /dev/null -w '%{http_code}\n' https://kevinlupera.github.io/powertools-deck/og.png
```

`slides.md` frontmatter for that address:

```yaml
routerMode: hash
seoMeta:
  ogTitle: Powertools for AWS Lambda in 20 minutes
  ogImage: https://kevinlupera.github.io/powertools-deck/og.png
  ogUrl: https://kevinlupera.github.io/powertools-deck/
```

## Verify

`curl -sS -o /dev/null -w '%{http_code}\n'` must return 200 for `/`, `og.png`, every `diagrams/*.html` and one `icons/<provider>/<stem>.svg`. Report the site URL, the repo URL and any failed check; never claim it is live without those responses.
