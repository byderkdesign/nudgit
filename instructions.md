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
- UX: de gebruiker hoeft niets te doen. Toon alleen een korte voortgangsbalk en een duidelijke foutmelding als iets misgaat (bijvoorbeeld een niet-ondersteund bestandstype).

### Op de server
- Dwing een **maximale bestandsgrootte** af (bijvoorbeeld via de limiet op de Storage-bucket), zodat niemand de compressie kan omzeilen.
- Sta alleen afbeeldingstypes toe (MIME-type whitelist op de bucket).
- Beveilig de bucket met RLS-policies: gebruikers mogen alleen in hun eigen map schrijven.

## Prijzen en kosten

- Vaste kosten: ongeveer €45 per maand. Vanaf zo'n 5 betalende gebruikers draait Nudgit winst.
- Prijs het product niet goedkoop, ook al is het goedkoop te draaien.
- Alle prijzen excl. btw. Jaarbetaling = 2 maanden gratis.

### Plannen

| Plan | Prijs | Voor wie | Wat zit erin |
|---|---|---|---|
| **Gratis** | €0 | Kennismaken | 1 à 2 publieke cases, Nudgit-branding |
| **Archief** | €2 per maand of €19 per jaar | Wie cases meeneemt maar (nog) niet publiceert | Onbeperkt cases **privé** bewaren, niet publiek. Upgraden naar Pro zet ze in één klik live |
| **Pro** | €12 per maand of €99 per jaar | Zzp'ers en solo-designers | Onbeperkt publieke cases, eigen domein, geen branding, statistieken, klantquotes |
| **Team** | €29 per maand voor 3 gebruikers, daarna €9 per extra gebruiker per maand (jaar: €290 + €90 per extra gebruiker) | Bureaus en teams | Alles van Pro, gedeelde werkruimte, rollen (eigenaar, beheerder, lid, freelancer), team-portfolio, meeneemregels |

- **Founding-deal:** de eerste 100 gebruikers krijgen Pro voor €69 per jaar, voor altijd vast.
- Facturatie Team: per gebruiker naar rato (prorated). Een lid verwijderen verlaagt de rekening vanaf de volgende periode.
- Freelancers in een team tellen als gewone gebruiker zolang ze actief zijn. Het team betaalt.
- Bouw limieten (aantal cases, gebruikers, publiek/privé) per plan instelbaar, en sla founding-status op zodat de vaste prijs behouden blijft.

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
- **Archief** (€2 per maand) bewaart alles privé, zonder einddatum. **Pro** maakt ze publiek.
- Meenemen zelf is gratis. Geen transferkosten.

### Als een team opzegt
- Alle leden krijgen een melding en 30 dagen om hun meeneembare cases te kopiëren voordat de werkruimte wordt verwijderd.

### Techniek
- `cases.workspace_id` (eigenaar), `case_makers` (case_id, user_id), `cases.transfer_policy` (`allowed`, `anonymized`, `confidential`).
- `case_transfers` (status: `pending`, `approved`, `rejected`, `expired`; `source_case_id`, `target_case_id`, tijdstempels) als auditlog.
- De kopie verwijst naar `source_case_id`, maar het team kan na overdracht niet meer in de kopie, en de maker niet meer in het origineel. Afbeeldingen worden fysiek gekopieerd naar de map van de ontvanger in Storage.
- RLS: alleen makers mogen een transfer starten, alleen eigenaar/beheerder mag `transfer_policy` wijzigen en bezwaar maken.
