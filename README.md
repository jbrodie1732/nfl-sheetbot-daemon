
# nfl-sheetbot-daemon

Simple polling runner that executes rows in `admin_job` (status `queued` → `running` → `done`/`error`).

## Setup
```bash
pnpm i
cp .env.local.example .env.local
```

## Run
```bash
pnpm start
```

