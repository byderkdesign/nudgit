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
- **Gratis plan:** 1 à 2 cases.
- **Pro:** €12 per maand of €99 per jaar.
- **Founding-deal:** de eerste 100 gebruikers krijgen €69 per jaar, voor altijd vast.
- Bouw limieten (zoals het aantal cases) zo dat ze per plan instelbaar zijn, en sla founding-status op zodat de vaste prijs behouden blijft.
