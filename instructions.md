# Nudgit: richtlijnen voor ontwikkeling

Afspraken over schaal, opslag, uploads en prijzen. Houd hier rekening mee bij elke nieuwe feature. Bedragen zijn gebaseerd op de bekende prijzen van Vercel en Supabase (december 2026) en niet opnieuw nagekeken; controleer ze voordat je er beslissingen op baseert.

## Schaalbaarheid

Nudgit is vooral lezen van portfoliopagina's. Dat schaalt goed; het risico zit in kosten, niet in storingen.

### Vercel
- Vercel schaalt zelf mee. Verkeer boven het tegoed wordt bijbetaald.
- **Zet een spend limit aan** in Vercel, zodat een piek geen onverwachte rekening oplevert.
- Publieke case-pagina's worden statisch gerenderd of gecachet via het CDN (ISR / revalidate), niet bij elk bezoek opnieuw uit de database opgehaald. Invalideer de cache gericht wanneer een case wordt bijgewerkt.

### Supabase
- Supabase is de echte grens. Pro begint met een kleine database (compute).
- Leg **indexen** aan op alle kolommen waarop gefilterd of gejoined wordt (zoals `user_id`, `slug`, foreign keys). Controleer nieuwe queries met de Supabase advisors.
- Gebruik de ingebouwde **connection pooler** (Supavisor) voor serverless/Vercel-functies, zodat het maximale aantal verbindingen niet wordt bereikt.
- Bij groei schaal je de compute op met een klik (vanaf ca. $60 per maand). Grenzen komen pas in beeld bij tienduizenden betalende gebruikers; dan is de omzet er ook.

## Opslag en CDN

- Screenshots en andere afbeeldingen gaan in **Supabase Storage** (met CDN), nooit in de database.
- In Supabase Pro zit 100 GB opslag en 250 GB dataverkeer per maand inbegrepen.
- Daarboven: ongeveer $0,02 per extra GB opslag en $0,09 per extra GB verkeer.
- Rekenvoorbeeld: bij ca. 300 KB per WebP-screenshot passen ruim 300.000 afbeeldingen in 100 GB. 100 GB extra kost ongeveer €2 per maand.
- **Verkeer is de grootste post.** Houd het laag met caching (lange `Cache-Control` op afbeeldingen) en kleine bestanden.

## Uploads

### In de browser (voor de upload)
- Afbeeldingen worden automatisch omgezet naar **WebP** en verkleind tot **maximaal 2000 px breed** (verhouding behouden, nooit vergroten).
- Doel: rond de 300 KB per afbeelding.
- Dit kost geen servercapaciteit en maakt de upload sneller.
- Browsers zonder eigen WebP-encoder (oudere Safari) gebruiken `@jsquash/webp` (WASM), alleen geladen als het nodig is. Zie `src/lib/image-to-webp.ts`.
- UX: de gebruiker hoeft niets te doen. Toon alleen een korte voortgangsbalk en een duidelijke foutmelding als iets misgaat (bijvoorbeeld een niet-ondersteund bestandstype).

### Op de server
- Dwing een **maximale bestandsgrootte** af (bijvoorbeeld via de limiet op de Storage-bucket), zodat niemand de compressie kan omzeilen.
- Sta alleen afbeeldingstypes toe (MIME-type whitelist op de bucket).
- Beveilig de bucket met RLS-policies: gebruikers mogen alleen in hun eigen map schrijven.
- Bucket `case-images`: alleen `image/webp`, max. 1,5 MB, pad `{user_id}/{case_id}/{uuid}.webp`. Bij het verwijderen van een afbeelding of case worden de bestanden ook uit Storage gehaald.

## Prijzen en kosten

- Vaste kosten: ongeveer €45 per maand. Vanaf zo'n 5 betalende gebruikers draait Nudgit winst.
- Prijs het product niet goedkoop, ook al is het goedkoop te draaien.
- Alle prijzen excl. btw. Jaarbetaling = 2 maanden gratis.

### Plannen

| Plan | Prijs | Voor wie | Wat zit erin |
|---|---|---|---|
| **Gratis** | €0 | Kennismaken | 1 à 2 publieke cases, Nudgit-branding |
| **Archief** | €19 per jaar (alleen jaarlijks, zie Betalingen) | Wie cases meeneemt maar (nog) niet publiceert | Onbeperkt cases **privé** bewaren, niet publiek. Upgraden naar Pro zet ze in één klik live |
| **Pro** | €12 per maand of €99 per jaar | Zzp'ers en solo-designers | Onbeperkt publieke cases, eigen domein, geen branding, statistieken, klantquotes |
| **Team** | €29 per maand voor 3 gebruikers, daarna €9 per extra gebruiker per maand (jaar: €290 + €90 per extra gebruiker) | Bureaus en teams | Alles van Pro, gedeelde werkruimte, rollen (eigenaar, beheerder, lid, freelancer), team-portfolio, meeneemregels |

- **Founding-deal:** de eerste 100 gebruikers krijgen Pro voor €69 per jaar, voor altijd vast.
- Facturatie Team: per gebruiker naar rato (prorated). Een lid verwijderen verlaagt de rekening vanaf de volgende periode.
- Freelancers in een team tellen als gewone gebruiker zolang ze actief zijn. Het team betaalt.
- Bouw limieten (aantal cases, gebruikers, publiek/privé) per plan instelbaar, en sla founding-status op zodat de vaste prijs behouden blijft.

## Betalingen en facturen

Bedragen gecontroleerd op 2 december 2026 via de prijspagina's van Stripe (NL), Mollie en Paddle.

### Keuze: Stripe (Billing + Tax + Customer Portal)
- **Kaart (EER):** 1,5% + €0,25. Premium/zakelijke kaarten: 2,8% + €0,25.
- **iDEAL:** €0,29 per betaling. Gebruik iDEAL voor de **eerste** betaling en sla daarmee een SEPA-incassomandaat op voor de verlengingen.
- **Stripe Billing (abonnementen):** 0,7% van het gefactureerde volume. Maakt bij elke betaling automatisch een factuur (PDF + e-mail) aan. Geen aparte Invoicing-fee nodig voor abonnementsfacturen.
- **Stripe Tax:** 0,5% per transactie. Berekent btw per land en ondersteunt verleggen bij een geldig EU-btw-nummer.
- **Customer Portal:** gratis. Klanten wijzigen daar zelf plan, betaalmethode en downloaden facturen. Niet zelf bouwen.
- Geen maandkosten.

### Waarom niet de alternatieven
- **Mollie:** iets goedkoper per transactie (iDEAL €0,32, SEPA-incasso €0,35, kaart 1,8% + €0,25, geen Billing-fee), maar geen btw-berekening en geen goede automatische facturen. Daarvoor heb je dan een extra tool nodig (bijv. Moneybird, ca. €15–30 per maand). Pas interessant bij veel volume.
- **Paddle (merchant of record):** 5% + $0,50 per transactie, inclusief alle btw-afhandeling en aangiftes wereldwijd. Bij kleine bedragen veel te duur (zie tabel). Pas overwegen bij veel verkoop buiten de EU (bijv. VS sales tax).
- **Lemon Squeezy:** niet kiezen. Volgens recente berichten stopt de dienst.

### Wat een abonnement netto kost (Stripe, EER-kaart, incl. Billing en Tax)
Fees worden berekend over het bedrag **inclusief** 21% btw.

| Plan | Klant betaalt | Stripe-kosten | % van je omzet | Paddle ter vergelijking |
|---|---|---|---|---|
| Archief €2/mnd | €2,42 | ca. €0,32 | **16%** | ca. 31% |
| Archief €19/jaar | €22,99 | ca. €0,86 | 4,5% | ca. 8,5% |
| Pro €12/mnd | €14,52 | ca. €0,64 | 5,3% | ca. 10% |
| Pro €99/jaar | €119,79 | ca. €3,49 | 3,5% | ca. 6,6% |
| Team €29/mnd | €35,09 | ca. €1,21 | 4,2% | ca. 7,8% |

**Gevolgen:**
- **Archief alleen per jaar aanbieden (€19/jaar).** Per maand gaat bijna een zesde naar transactiekosten.
- Stuur actief aan op jaarbetaling (2 maanden gratis tonen, jaar standaard geselecteerd in de toggle).
- Bij SEPA-incasso in plaats van kaart dalen de kosten verder.

### Btw
- Prijzen op de site **excl. btw** (doelgroep is zakelijk), met de prijs incl. btw er klein onder. Zo voorkom je verrassingen bij het afrekenen.
- **NL-klant:** 21% btw.
- **EU-bedrijf met geldig btw-nummer:** btw verlegd (0%), Stripe Tax controleert het nummer. Vermeld "Btw verlegd" op de factuur.
- **EU-consument zonder btw-nummer:** btw van het land van de klant. Boven €10.000 grensoverschrijdende B2C-omzet per jaar: aanmelden voor de **OSS-regeling** bij de Belastingdienst en per kwartaal aangifte doen. Stripe Tax levert de rapportage.
- **Buiten de EU:** meestal geen Nederlandse btw. Controleer lokale regels pas als dit veel omzet wordt.
- Vraag bij het afrekenen altijd optioneel om bedrijfsnaam en btw-nummer.

### Factuurvereisten (NL)
Configureer Stripe zo dat elke factuur bevat:
- Doorlopend, uniek factuurnummer en factuurdatum
- Naam en adres van Nudgit én van de klant
- KvK-nummer en btw-nummer van Nudgit
- Btw-nummer van de klant bij verlegging, plus de tekst "Btw verlegd"
- Omschrijving (plan + periode), bedrag excl. btw, btw-tarief, btw-bedrag en totaal
- Facturen **7 jaar bewaren** (Stripe bewaart ze; koppel daarnaast je boekhouding, bijv. Moneybird of e-Boekhouden, aan Stripe).

### Techniek
- Plannen en prijzen als Products/Prices in Stripe; Team als prijs per gebruiker (`quantity` = aantal leden, met minimum 3).
- Gebruik Stripe Checkout (gehost) voor afrekenen en de Customer Portal voor beheer. Bouw geen eigen betaalformulier.
- Sla de status uit **webhooks** op in Supabase (`subscriptions`: plan, status, `current_period_end`, `stripe_customer_id`). Lees in de app altijd uit Supabase, niet live uit Stripe.
- Mislukte incasso: Stripe probeert automatisch opnieuw (Smart Retries) en mailt de klant. Na de laatste poging pas downgraden, nooit direct data verwijderen.

## Cases meenemen (transfer naar eigen account)

Doel: wie een team verlaat (zzp'er na een klus, werknemer na ontslag), kan het eigen werk als bewijs meenemen. Eerlijk voor beide kanten: het team blijft eigenaar, de maker krijgt een kopie.

### Eigendom
- Een case in een team is **eigendom van de werkruimte** (het team). Klantafspraken en NDA's liggen bij het team.
- Per case worden **makers** vastgelegd (wie eraan gewerkt heeft). Alleen makers kunnen een case meenemen.
- Meenemen = een **kopie** naar het persoonlijke account. Het origineel blijft ongewijzigd bij het team.

### Regels per case (ingesteld door eigenaar/beheerder)
- **Meeneembaar** (standaard): maker mag een kopie meenemen.
- **Geanonimiseerd meeneembaar**: klantnaam, logo en absolute bedragen worden verborgen; resultaten worden percentages ("+18% conversie bij een webshop in de modebranche").
- **Vertrouwelijk**: niet meeneembaar (bijv. bij een NDA). Toon de maker dit vooraf, niet pas bij vertrek.

### Flow
1. Maker kiest "Neem mijn cases mee" (ook mogelijk na verwijdering uit het team: 30 dagen geldig via e-maillink).
2. Maker ziet per case wat er meegaat en in welke vorm (volledig of geanonimiseerd).
3. Beheerder krijgt een melding en heeft **7 dagen** om bezwaar te maken per case. Geen reactie = automatisch goedgekeurd. Zo kan een team de overdracht niet eindeloos blokkeren.
4. De kopie krijgt standaard de vermelding "Gemaakt bij [Team]". Die mag alleen weg als het team dat toestaat.
5. Alles wordt gelogd (wie, wat, wanneer), zichtbaar voor beide partijen.

### Ontvangend account
- Ontvangen kan op elk plan. Op **Gratis** staan cases boven de limiet 30 dagen klaar en vervallen daarna, met herinneringen op dag 7, 21 en 28.
- **Archief** (€19 per jaar) bewaart alles privé, zonder einddatum. **Pro** maakt ze publiek.
- Meenemen zelf is gratis. Geen transferkosten.

### Als een team opzegt
- Alle leden krijgen een melding en 30 dagen om hun meeneembare cases te kopiëren voordat de werkruimte wordt verwijderd.

### Techniek
- `cases.workspace_id` (eigenaar), `case_makers` (case_id, user_id), `cases.transfer_policy` (`allowed`, `anonymized`, `confidential`).
- `case_transfers` (status: `pending`, `approved`, `rejected`, `expired`; `source_case_id`, `target_case_id`, tijdstempels) als auditlog.
- De kopie verwijst naar `source_case_id`, maar het team kan na overdracht niet meer in de kopie, en de maker niet meer in het origineel. Afbeeldingen worden fysiek gekopieerd naar de map van de ontvanger in Storage.
- RLS: alleen makers mogen een transfer starten, alleen eigenaar/beheerder mag `transfer_policy` wijzigen en bezwaar maken.

## Website

### Opzet
- De marketingsite (nudgit.nl) wordt **custom gebouwd in Next.js, in dezelfde repo** als de app. De app draait op app.nudgit.nl. **Geen Webflow.**
- Later eventueel een headless CMS (bijvoorbeeld Sanity) voor blog en cases, zodat content zonder deploy kan worden aangepast.

### Beveiliging
- Marketingpagina's zijn **statisch** (geen database-aanroepen per bezoek).
- Stel **security headers** in: Content-Security-Policy, HSTS, en verder X-Content-Type-Options, Referrer-Policy en frame-ancestors.
- Formulieren (contact, wachtlijst) krijgen **spambescherming** (bijvoorbeeld Cloudflare Turnstile of een honeypot) en **rate limiting**.
- **Geheime keys alleen server-side.** Alleen publieke waarden krijgen het `NEXT_PUBLIC_`-voorvoegsel; de Supabase service-role key en Stripe secret key komen nooit in de browser.
- **Dependabot staat aan** voor beveiligingsupdates van dependencies.

### Plan-rechten
- De **Stripe-webhook** schrijft het plan van een gebruiker naar Supabase. Dat is de enige bron van waarheid.
- **RLS dwingt de limieten af** (zoals het aantal cases), zodat ze niet via de client te omzeilen zijn.
- De app gebruikt het plan **alleen voor UX**: knoppen tonen of verbergen, upgrade-meldingen. Nooit als beveiliging.

## Product en roadmap

Vastgelegd op 2 december 2026 na een gesprek met Derk.

**Doel:** designers gebruiken Nudgit als portfolio om nieuw werk binnen te halen. Een case bewijst met cijfers wat een ontwerp opleverde.

### Een case is een volledig verhaal
- Sector, type project (redesign, nieuwe website, webshop, landingspagina, anders), looptijd
- Probleem, aanpak en de rol van de designer
- Voor/na-screenshots (WebP, max. 2000 px, zie Uploads)
- Resultaten: handmatig én via koppelingen. Eerste koppeling: **PageSpeed** (meting vóór en na)
- Klantquote: de klant krijgt een **link om zelf de quote in te vullen en goed te keuren**

**Geen enkel veld is verplicht** (behalve een naam voor de case). In Instellingen zet de gebruiker per veld aan of uit welke velden hij gebruikt; uitgezette velden verdwijnen uit het formulier en de casepagina. Nieuwe velden staan standaard aan.

### Case maken
In **korte stappen** (wizard) met tussentijds opslaan, niet één lang formulier. Elke stap slaat op; je kunt altijd stoppen en later verdergaan. Stappen zonder aangezette velden worden overgeslagen.

### Volgorde
1. Dashboard + cases met resultaten (PR #1)
2. Case-inhoud: wizard, velden, veldinstellingen
3. Voor/na-screenshots
4. PageSpeed-koppeling (vóór/na-meting)
5. Quote-link voor de klant (invullen + goedkeuren)
6. Profielpagina met alle cases, filterbaar per sector, standaard op een Nudgit-adres; eigen domein voor Pro
7. Publiceren met plan-limieten, daarna Stripe

## MVP: cases met resultaten

Zie "Product en roadmap" hierboven voor de volgorde.

Afspraken in de data:
- `cases.status` en `cases.user_id` kan de client niet zetten (kolomrechten). Publiceren komt via een server-route die het plan controleert.
- Misbruikgrenzen via RLS: max. 500 cases per gebruiker, max. 12 resultaten per case. Plan-limieten komen er los bovenop.
- Resultaten: `unit` (`percent`, `euro`, `number`, `seconds`) en `higher_is_better`; de verandering wordt berekend in `src/lib/results.ts`, nooit opgeslagen.
- Bij teams komt er `workspace_id` bij (zie "Cases meenemen").
