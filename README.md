# WPFW opdracht 6

Mijn portfoliosite met projecten en blogposts: een React-app (Vite) die samenwerkt met een ASP.NET Core-API met Identity (registreren, inloggen, rollen), SQL Server en xUnit-tests via HTTP. De app draait lokaal met Docker Compose en online in Azure Container Apps met Azure SQL. GitHub Actions test, bouwt en publiceert bij elke push naar `main`.

## Techniek
- .NET-versie: 10
- API-stijl: controllers
- Inloggen: ASP.NET Core Identity met een authenticatiecookie
- Testen: xUnit met `WebApplicationFactory` (aparte testdatabase)
- Frontend: React 19 met Vite, React Router en CSS Modules (JavaScript)
- Lokale koppeling: Vite-proxy (`/api` wordt doorgestuurd naar de API)
- Containers: Docker (API op `aspnet`, React via Nginx), Docker Compose met SQL Server 2022
- Online: Azure Container Apps (frontend en API), Azure SQL Database
- CI/CD: GitHub Actions, images in GitHub Container Registry (ghcr.io)
- Beveiliging: Identity-cookie (HttpOnly, Secure, SameSite Lax) en CSRF-token bij elke schrijfactie
- Codestructuur:

```
frontend/               React-app (Vite)
    Dockerfile          build met Node, serveren met Nginx
    nginx/default.conf.template   /api doorsturen naar API_ORIGIN, React-routes naar index.html
    vite.config.js      proxy: /api → https://localhost:7175
    src/
        api/            fetch-functies per onderwerp (client, projects, blogposts, auth)
        auth/           AuthContext: ingelogde gebruiker en canEdit
        components/     Layout, kaarten, formulieren, Field, StatusMessage
        pages/          lijst- en detailpagina's, inloggen, registreren, 404
backend/
    Controllers/        HTTP: routes, statuscodes en toegang ([Authorize]/[AllowAnonymous])
        ProjectsController
        BlogPostsController
        AuthController
        SecurityController  geeft het CSRF-token (GET /api/security/csrf)
    Services/           logica en mapping entiteit ↔ DTO
        IProjectService, ProjectService
        IBlogPostService, BlogPostService
        IAuthService, AuthService
    Dtos/               wat de client stuurt en terugkrijgt
        ProjectDtos
        BlogPostDtos
        AuthDtos
    Data/               entiteiten en DbContext
        Entities/
            Project.cs
            BlogPost.cs
            User.cs
        PortfolioDb     (IdentityDbContext<User>)
    Migrations/         databaseschema (InitialCreate, AddIdentity)
    Program.cs          services, Identity, policy, rollen, cookie, CSRF, DataProtection en de pipeline
    Dockerfile          build met de .NET SDK, draaien op aspnet
    appsettings.Testing.json   connectionstring van de testdatabase
WPFW.Tests/             xUnit-testproject
    TestApiFactory      start de API in de omgeving "Testing"
    ProjectsApiTests
    BlogPostsApiTests
    AuthApiTests
scripts/
    assign-role.sql     rol Editor of Admin toekennen (lokaal en in Azure SQL)
.github/workflows/ci-cd.yml   testen, bouwen en publiceren naar Azure
compose.yaml            db, api en web lokaal in containers
.env.example            voorbeeld voor het lokale SA-wachtwoord (.env zelf staat in .gitignore)
```

## Database
- SQL Server: de connectionstring staat in `appsettings.json` onder `DefaultConnection`:
  `Server=.\SQLEXPRESS;Database=PortfolioDb;Trusted_Connection=True;TrustServerCertificate=True;`
  - Heet jouw server of database anders? Verander dan de waarde achter `Server=` of `Database=`.
  - `Trusted_Connection=True` is Windows Authentication, dus je hebt geen wachtwoord nodig.
- Aanmaken: met migraties (`InitialCreate`, `AddIdentity` en `AddDataProtectionKeys`). De migratie `AddIdentity` maakt de Identity-tabellen aan, zoals `AspNetUsers`, `AspNetRoles` en `AspNetUserRoles`.
- Bij het opstarten voert de app de migraties zelf uit (`MigrateAsync`, lokaal, in Docker en in Azure) en maakt hij de rollen **Gast**, **Editor** en **Admin** aan als die nog niet bestaan. Er worden geen gebruikers of wachtwoorden aangemaakt.

## Starten
Vereist: .NET 10 SDK, SQL Server en Node.js (20.19 of nieuwer). Je gebruikt twee terminals: één voor de API en één voor React.

### 1. API (terminal 1)
1. Pas zo nodig de connectionstring aan (zie Database).
2. Maak de database aan: `dotnet ef database update` (of `Update-Database` in de Package Manager Console). Dit mag je ook overslaan: de app migreert bij het opstarten zelf.
3. Start de API in de map `backend`:
   ```
   cd backend
   dotnet run --launch-profile https
   ```
   Controleer dat er `Now listening on: https://localhost:7175` staat. Staat er alleen `http://localhost:5191`, start dan met:
   ```
   dotnet run --urls "https://localhost:7175;http://localhost:5191"
   ```
4. Swagger: https://localhost:7175/swagger

Met F5 in Visual Studio opent Swagger automatisch in je browser (ingesteld in `launchSettings.json`).

### 2. React (terminal 2)
```
cd frontend
npm install
npm run dev
```
`npm install` is alleen de eerste keer nodig (of na een nieuwe clone). Open daarna http://localhost:5173. De API moet dan al draaien.

Een productiebuild maken: `npm run build` (de bestanden komen in `frontend/dist`).

## Hoe frontend, API en database lokaal samenwerken
```
Browser (localhost:5173) → Vite-proxy (/api) → API (localhost:7175) → SQL Server (PortfolioDb)
```
- React draait op `http://localhost:5173`, de API op `https://localhost:7175`. Dat zijn twee verschillende origins (protocol + host + poort).
- In `frontend/vite.config.js` staat een proxy: elk verzoek dat met `/api` begint, stuurt Vite door naar de API. Voor de browser komt alles dus van één origin (`localhost:5173`). Daardoor gaat de Identity-cookie gewoon mee en is CORS in de API niet nodig.
- React roept de API alleen aan via de bestanden in `src/api`. `client.js` doet elk verzoek met `fetch("/api/...")` en `credentials: "include"`, en zet 400, 401, 403 en 404 om naar begrijpelijke meldingen.
- Na het inloggen bewaart de browser de cookie. Bij het opstarten (en na verversen) vraagt `AuthContext` aan `GET /api/auth/me` wie er ingelogd is en met welke rollen.
- De API herkent de gebruiker in `UseAuthentication` (de cookie wordt `User`) en controleert de rol in `UseAuthorization` met de policy `CanEdit`. Daarna schrijft EF Core naar SQL Server.
- Er staan geen wachtwoorden of tokens in de frontendcode of in `localStorage`. De cookie is HttpOnly, dus JavaScript kan hem niet lezen.

## Cookie en CSRF
- **HttpOnly**: JavaScript kan de cookie niet lezen.
- **Secure**: buiten Development gaat de cookie alleen via https (`CookieSecurePolicy.Always`). Lokaal met `npm run dev` is dat `SameAsRequest`.
- **SameSite Lax**: frontend en API zitten voor de browser op één domein (Nginx stuurt `/api` door), dus de cookie hoeft niet cross-site mee.
- **CSRF**: de API controleert bij elke POST, PUT en DELETE een antiforgery-token (`AutoValidateAntiforgeryTokenAttribute`). React haalt het token één keer op bij `GET /api/security/csrf`, bewaart het in het geheugen en stuurt het mee in de header `X-CSRF-TOKEN`. Na inloggen en uitloggen haalt React een nieuw token op.
- **DataProtection-sleutels** staan in de database (tabel `DataProtectionKeys`). Daardoor blijven cookies en tokens geldig als een container opnieuw start.

## Lokale gebruikers en rollen
Er staan geen wachtwoorden in deze repository. Je maakt de gebruikers zelf aan:

1. Registreer drie accounts via de pagina Registreren in React (of `POST /api/auth/register` in Swagger), bijvoorbeeld `gast@example.local`, `editor@example.local` en `admin@example.local`. Kies zelf een wachtwoord (minimaal 6 tekens, met een hoofdletter, kleine letter, cijfer en leesteken) en bewaar het alleen lokaal.
2. Elke nieuwe gebruiker krijgt automatisch de rol **Gast**.
3. Geef de Editor en de Admin hun rol met `scripts/assign-role.sql`: open het script in SSMS op de database `PortfolioDb`, vul het e-mailadres en de rol (`Editor` of `Admin`) in en voer het uit.
4. **Log daarna opnieuw in** met dat account. De rollen worden bij het inloggen in de cookie gezet, dus een rolwijziging telt pas na een nieuwe login.

In Swagger ben je steeds de laatste gebruiker die inlogde. Met `POST /api/auth/logout` log je uit.

## Lokaal starten met Docker
Vereist: Docker Desktop. Je hebt dan geen lokale SQL Server, .NET of Node nodig.

1. Kopieer `.env.example` naar `.env` en vul een eigen SA-wachtwoord in (minimaal 8 tekens met hoofdletter, kleine letter, cijfer en leesteken). `.env` staat in `.gitignore` en komt dus niet in GitHub.
2. Start alles in de map van de solution:
   ```
   docker compose up -d --build
   ```
3. Open http://localhost:8080.

| Service | Wat | Bereikbaar |
|---|---|---|
| `db` | SQL Server 2022, data in het volume `portfolio-data` | 127.0.0.1,14330 (SSMS) |
| `api` | de API, start pas als `db` gezond is (healthcheck) | alleen binnen Docker |
| `web` | Nginx met de React-build, stuurt `/api` door naar `http://api:8080` | localhost:8080 |

- De API voert bij het opstarten de migraties uit en maakt de rollen aan.
- De data blijft bewaard in het volume, ook na `docker compose down` of `--force-recreate`. Alleen `docker compose down -v` verwijdert het volume.
- Rollen geven: verbind in SSMS met `127.0.0.1,14330` (login `sa`, wachtwoord uit `.env`) en voer `scripts/assign-role.sql` uit op `PortfolioDb`.

## Online (Azure)
```
Browser → portfolio-web (Nginx, https) → /api → portfolio-api (ASP.NET Core) → Azure SQL (PortfolioDb)
```
- **portfolio-web** en **portfolio-api** draaien in Azure Container Apps (Germany West Central). Azure SQL staat in Belgium Central, omdat het studentenabonnement alleen bepaalde regio's toestaat.
- De connectionstring staat als **secret** in de container app (`ConnectionStrings__DefaultConnection=secretref:...`), niet in de code of in GitHub.
- Migraties: de API voert ze zelf uit bij het opstarten (`MigrateAsync`). Er is geen aparte migratiestap in de workflow.
- Testrollen online: registreer de accounts op de live site en voer `scripts/assign-role.sql` uit in de **Query editor** van de Azure SQL-database. Log daarna opnieuw in.

## CI/CD en opnieuw publiceren
De workflow `.github/workflows/ci-cd.yml` heeft drie jobs:

1. **verify** (bij elke pull request en push): voert de xUnit-tests uit tegen een SQL Server-container en bouwt de React-app.
2. **publish** (alleen op `main`): bouwt de API- en de web-image en zet ze op `ghcr.io/bruinbeertje/...` met de commit-SHA als tag.
3. **deploy** (alleen op `main`): logt in bij Azure met OIDC (geen wachtwoord in GitHub) en zet de nieuwe images in de container apps.

Opnieuw publiceren is dus: committen en `git push` naar `main`. In de Summary van de run staat de URL van de website. Handmatig starten kan via Actions → Portfolio CI en CD → Run workflow.

Instellingen in GitHub (Settings → Secrets and variables → Actions):
- Secret `CI_DB_PASSWORD`: SA-wachtwoord voor de SQL Server-container in de testjob.
- Variable `ENABLE_AZURE_DEPLOYMENT` = `true`: zet publish en deploy aan.
- Environment `azure` (alleen branch `main`): `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `RESOURCE_GROUP`, `API_APP`, `WEB_APP`.

## Endpoints

| Methode | Route | Wat het doet | Wie mag dit |
|---|---|---|---|
| GET | /api/projects | Alle projecten ophalen (200) | Iedereen |
| GET | /api/projects/{id} | Eén project ophalen (200, of 404 als het niet bestaat) | Iedereen |
| POST | /api/projects | Een project aanmaken (201, of 400 bij ongeldige invoer) | Editor, Admin |
| PUT | /api/projects/{id} | Een project wijzigen (204, of 400 / 404) | Editor, Admin |
| DELETE | /api/projects/{id} | Een project verwijderen (204, of 404) | Editor, Admin |
| GET | /api/blogposts | Alle blogposts ophalen (200) | Iedereen |
| GET | /api/blogposts/{id} | Eén blogpost ophalen (200, of 404 als hij niet bestaat) | Iedereen |
| POST | /api/blogposts | Een blogpost aanmaken (201, of 400 bij ongeldige invoer) | Editor, Admin |
| PUT | /api/blogposts/{id} | Een blogpost wijzigen (204, of 400 / 404) | Editor, Admin |
| DELETE | /api/blogposts/{id} | Een blogpost verwijderen (204, of 404) | Editor, Admin |
| POST | /api/auth/register | Account aanmaken met rol Gast (200, of 400 bij bestaand e-mailadres of zwak wachtwoord) | Iedereen |
| POST | /api/auth/login | Inloggen, geeft een authenticatiecookie terug (200, of 401 bij fout wachtwoord) | Iedereen |
| POST | /api/auth/logout | Uitloggen, verwijdert de cookie (200) | Iedereen |
| GET | /api/security/csrf | Een CSRF-token voor schrijfacties (200) | Iedereen |
| GET | /api/auth/me | E-mail en rollen van de ingelogde gebruiker (200, of 401 als je niet ingelogd bent) | Ingelogd |

Schrijven zonder login geeft **401 Unauthorized**. Schrijven zonder geldig CSRF-token geeft **400 Bad Request**. Schrijven als ingelogde gebruiker zonder rol Editor of Admin (dus als Gast) geeft **403 Forbidden**.

## Testen
De tests staan in het project `WPFW.Tests` en sturen echte HTTP-requests naar de API via `WebApplicationFactory`.

- De tests draaien in de omgeving `Testing` en gebruiken de database `PortfolioDb_Test` uit `appsettings.Testing.json`. Je gewone `PortfolioDb` wordt niet aangeraakt.
- De testdatabase wordt bij de eerste test automatisch aangemaakt.
- De testklassen draaien na elkaar, omdat ze één testdatabase delen.
- In GitHub Actions gebruiken de tests een SQL Server-container; de connectionstring komt dan uit een omgevingsvariabele.
- Testgebruikers en hun wachtwoorden worden tijdens de test met een `Guid` gemaakt, dus er staan geen wachtwoorden in de code.

Draaien in de map van de solution:

```
dotnet test
```

Of in Visual Studio: Test → Test Explorer → Run All.
