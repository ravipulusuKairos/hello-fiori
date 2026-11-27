# Employee Directory

This SAP Fiori app uses a local SAP CAP OData V4 service and a file-based SQLite database.

## Run locally

Use Node.js 24 LTS. From the `hello-fiori` folder, install dependencies and initialize the database:

```powershell
npm.cmd ci
npm.cmd run cap:init
```

Start CAP in one terminal:

```powershell
npm.cmd run cap:start
```

Start the Fiori app in a second terminal:

```powershell
npm.cmd run start-noflp
```

Fiori tooling proxies `/odata` to CAP on port 4004. The employee collection is at `http://localhost:4004/odata/v4/employees/Employees`. CAP stores records in `employees.sqlite`, which persists across restarts.

If you used the previous version, open the app using the same browser profile and Fiori URL to import browser records. The app preserves each record's ID, skips IDs already in CAP, and clears the old browser copy after a successful import. If an import fails, use **Refresh Employees** to retry.
