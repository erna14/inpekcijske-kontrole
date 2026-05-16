# Inspekcijske kontrole

Fullstack task za evidenciju i pregled inspekcijskih kontrola proizvoda registrovanih na tržištu BiH. Backend je Spring Boot + Postgres, frontend je React + Mantine. Sve se može pokrenuti lokalno ili kroz Docker.

---

## Šta projekat radi

- CRUD nad **proizvodima**, **inspekcijskim tijelima** i **inspekcijskim kontrolama**
- **Keširanje** lookup-a i prve stranice (cache se invalidira na CUD operacije)
- **Izvještaji** po inspekcijskom tijelu i periodu (sa detaljnim prikazom)

---

## Tech stack

| Sloj | Tehnologije |
|------|-------------|
| Backend | Java 21, Spring Boot 3.3, Spring Web, Spring Data JPA, Hibernate, Validation, Spring Cache |
| Frontend | React + TypeScript, Vite, Mantine v9, React Router, Axios |
| Baza | PostgreSQL 16 (H2 in-memory samo u testovima) |
| Build / orkestracija | Maven, Docker Compose |
| Testovi | JUnit 5, Mockito, AssertJ, `@DataJpaTest`, `@WebMvcTest` |

---

## Struktura repozitorija

```
.
├─ docker-compose.yml
├─ .env                       # root env za docker-compose (kopiraj iz .env.example ako fali)
├─ backend
│  ├─ Dockerfile
│  ├─ pom.xml
│  └─ src
│     ├─ main/java/com/example/inspections
│     │  ├─ config        # cache, CORS, JPA auditing
│     │  ├─ controller    # REST endpointi
│     │  ├─ dto           # request/response + zajedničke klase (ApiResponse, PageMetadata, BasePageRequest)
│     │  ├─ entity        # JPA entiteti
│     │  ├─ enums         # Inspectorate, Jurisdiction
│     │  ├─ exception     # custom exceptioni + GlobalExceptionHandler
│     │  ├─ mapper        # entity <-> DTO
│     │  ├─ repository
│     │  │  └─ specs      # JPA Specification builderi (pretraga + filteri)
│     │  ├─ seed          # DataSeeder, ubaci par redova pri prvom paljenju
│     │  └─ service
│     └─ test/java/com/example/inspections
│        ├─ controller    # @WebMvcTest
│        ├─ repository/specs  # @DataJpaTest + H2
│        ├─ service       # Unit testovi
│        └─ exception     # GlobalExceptionHandler test
└─ frontend
   ├─ Dockerfile
   ├─ package.json
   └─ src
      ├─ api              # axios klijent + per-resource API
      ├─ components       # reusable UI
      ├─ pages            # stranice (products, inspectionBodies, inspectionControls, reports, home)
      ├─ routes
      ├─ types
      └─ utils            # sort helperi, enum opcije, itd.
```

---

## Environment varijable

U root-u postoji `.env` (i `.env.example` kao šablon). Koristi se za `docker compose` i sadrži sve što treba kontejnerima.

```env
POSTGRES_DB=inspections
POSTGRES_USER=inspections
POSTGRES_PASSWORD=inspections
POSTGRES_PORT=5433              
BACKEND_PORT=8080
FRONTEND_PORT=5173
VITE_API_BASE_URL=http://localhost:8080
APP_CORS_ALLOWED_ORIGIN=http://localhost:5173
SPRING_PROFILES_ACTIVE=docker
```

Za lokalno pokretanje frontenda postoji i `frontend/.env.example` (samo `VITE_API_BASE_URL`). Backend lokalno povlači `backend/src/main/resources/application.yml` koji ima defaultne varijable i može se overrideati preko env varijabli.

---

## Pokretanje

Za pokretanje imaju dvije opcije: kroz Docker ili lokalno.

### Opcija A - Docker Compose 

```bash
# u root-u projekta
cp .env.example .env        # ako .env ne postoji
docker compose up --build
```

Šta se pokreće:

- `postgres` na `localhost:5433` 
- `backend` na `http://localhost:8080`
- `frontend` na `http://localhost:5173`

Backend čeka da Postgres prođe healthcheck pa se digne. Prvi build traje malo duže zbog Maven dependencija.

### Opcija B - Lokalno

Potrebno:

- **JDK 21** 
- **Maven 3.9+**
- **Node.js 20+** 
- **Postgres** 

```bash
# 1) podigni samo bazu kroz docker
docker compose up postgres -d

# 2) backend
cd backend
mvn spring-boot:run
# digne se na http://localhost:8080

# 3) frontend (u novom terminalu)
cd frontend
cp .env.example .env         # ako .env ne postoji
npm install
npm run dev
# digne se na http://localhost:5173
```
---

## Pokretanje testova

### Backend testovi (Maven, lokalno)

```bash
cd backend
mvn test
```

Pokreće sve test sloјeve odjednom:

- **Unit testovi** (`BasePageRequestTest`)
- **Service testovi** (`*ServiceImplTest`) 
- **Persistence slice testovi** (`repository/specs/*SpecsTest`) - `@DataJpaTest` + H2 in-memory baza, provjeravaju da JPA `Specification`-i generišu ispravan SQL
- **Web slice testovi** (`ProductControllerTest`, `GlobalExceptionHandlerTest`) - MockMvc, provjeravaju oblik response-a i validaciju

> Mali reminder: testovi koriste H2 (in-memory), tako da **nije potreban Postgres da bi se testovi pokrenuli**.

Pojedinačni test:

```bash
mvn test -Dtest=ProductSpecsTest
mvn test -Dtest=ProductSpecsTest#searchIsCaseInsensitiveAndMatchesAcrossFields
```

Report nakon prolaska: `backend/target/surefire-reports/`.

### Backend testovi (Docker)

Ako nemate Javu/Maven lokalno, mogu se pokrenuti ovako:

Na Windows PowerShell-u:

```powershell
docker run --rm -v "${PWD}:/app" -w /app/backend maven:3.9-eclipse-temurin-21 mvn test
```

Iste H2 testove vrti, samo unutar kontejnera. Lokalno je dosta brže (cache `~/.m2`).

### Frontend build 

```bash
cd frontend
npm intsall         #ili `npm ci`
npm run build
```

---

## Spring profili

- **`dev`** - lokalni default, `ddl-auto=update`, podiže shemu sam
- **`docker`** - za kontejnere, `ddl-auto=validate`, očekuje da je shema već usklađena

Profil se aktivira preko `SPRING_PROFILES_ACTIVE` (env varijabla) ili `--spring.profiles.active=...` argumenta.

---

## API pregled

Svi endpointi su pod `/api`. Sve liste vraćaju isti tip responsa (nalazi se u *backend\src\main\java\com\example\inspections\dto\common\ApiResponse.java*):

```json
{
  "message": "OK",
  "data": [ ... ],
  "metadata": {
    "currentPage": 0,
    "pageSize": 10,
    "totalItems": 42,
    "totalPages": 5
  },
  "errors": null
}
```

Zajednički query parametri za liste: `page`, `size`, `sort` (npr. `name,desc`), `search`.

### Endpointi

| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | `/api/products` | lista (search + sort + paginacija) |
| GET | `/api/products/{id}` | jedan proizvod |
| POST | `/api/products` | kreiranje proizvoda |
| PUT | `/api/products/{id}` | editovanje proizvoda |
| DELETE | `/api/products/{id}` | brisanje proizvoda (blokirano ako je referenciran kontrolom) |
| GET | `/api/inspection-bodies` | lista + sort + filteri (`inspectorate`, `jurisdiction`) za inpekcijskog tijela  |
| GET/POST/PUT/DELETE | `/api/inspection-bodies/{id}` | CRUD za inpekcijskog tijela |
| GET | `/api/inspection-controls` | lista + sort + filteri (`inspectionBodyId`, `productId`, `productSafe`, `dateFrom`, `dateTo`) za inspekcijsku kontrolu|
| GET/POST/PUT/DELETE | `/api/inspection-controls/{id}` | CRUD za inspekcijsku kontrolu |
| GET | `/api/reports/inspection-controls?inspectionBodyId=&startDate=&endDate=` | izvještaj po tijelu i periodu |
| GET | `/api/reports/inspection-controls/{id}/details` | detaljni red izvještaja |
| GET | `/api/lookups/inspectorates` | enum lookup |
| GET | `/api/lookups/jurisdictions` | enum lookup |

### Greške

`GlobalExceptionHandler` vraća uvijek isti oblik:

| Status | Kada |
|--------|------|
| 400 | validacija (`@Valid` ili `ConstraintViolation`) |
| 404 | `ResourceNotFoundException` |
| 409 | `DataIntegrityViolationException` |
| 422 | `BusinessRuleException` |
| 500 | sve ostalo |

---

## Modeli u bazi

### Product
`id`, `name`, `manufacturer`, `serialNumber?`, `countryOfOrigin`, `description?`, `createdAt`, `updatedAt`

### InspectionBody
`id`, `name`, `inspectorate` (enum), `jurisdiction` (enum), `contactPerson`, `createdAt`, `updatedAt`

### InspectionControl
`id`, `inspectionDateTime`, `inspectionBody` (M:1), `product` (M:1), `controlResult`, `productSafe`, `createdAt`, `updatedAt`

### Enumi
- `Inspectorate`: `FBIH`, `RS`, `BRCKO_DISTRICT`
- `Jurisdiction`: `MARKET_INSPECTION`, `HEALTH_SANITARY_INSPECTION`
---

## Caching

- In-memory (`ConcurrentMapCacheManager`)
- Cachiramo: lookup enume i prvu stranicu liste **kada nema pretrage/filtera** (cache key = cijeli `*ListRequest` DTO)
- `@CacheEvict` na svim CRUD operacijama
---

## Frontend napomene

- Paginacija je server-side, default `pageSize = 10`
- Pretraga je debounce-ovana 300ms
- Sortiranje se cycle-a klikom na `SortableTh` (none > asc > desc > none)
- Routes: `/products`, `/inspection-bodies`, `/inspection-controls`, `/reports`, `/reports/details/:id`
---

## Dijagrami

### Arhitektura

![Arhitektura](<./PING - Arhitektura.png>)

### Tok kreiranja inspekcijske kontrole

![Tok kreiranja inspekcijske kontrole](<./PING - Tok kreiranja inspekcijske kontrole.drawio.png>)

