import { useEffect } from 'react'
import './PrivacyPolicy.css'

export function Component() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Politika privatnosti · Gimnazija Smart'
    return () => { document.title = previousTitle }
  }, [])

  return <main className="privacy-page">
    <article>
      <header>
        <div><img src="/favicon.svg" alt="" width="28" height="31" />Gimnazija Smart</div>
        <h1>Politika privatnosti</h1>
        <p>Rezervacije za predstavu „Deda Mraz protiv brze pošte“</p>
      </header>

      <section>
        <h2>Ko je odgovoran za vaše podatke?</h2>
        <p>Gimnazija Smart je rukovalac podacima o ličnosti za rezervacije mesta. Pitanja i zahteve
          u vezi sa svojim podacima možete nam poslati imejlom ili poštom.</p>
        <address>
          <a href="mailto:gimnazija@smart.edu.rs">gimnazija@smart.edu.rs</a><br />
          Gimnazija Smart, Trg mladenaca 5, 21101 Novi Sad, Srbija
        </address>
      </section>

      <section>
        <h2>Koje podatke koristimo i zašto?</h2>
        <p>Za rezervaciju su nam potrebni <strong>ime i prezime, imejl adresa i broj mesta</strong>.
          Bez njih ne možemo da obradimo zahtev i izdamo kartu. Ako rezervišete za više osoba,
          unesite samo svoje podatke. Ne tražimo imena dece ni drugih posetilaca.</p>
        <p>Beležimo i broj rezervacije, vreme prijave, rok za potvrdu i status rezervacije.
          Tako pratimo broj slobodnih mesta, šaljemo vam link za potvrdu ili kartu i proveravamo
          rezervaciju na ulazu. Za 20 ili više mesta rezervaciju potvrđujete telefonom.</p>
        <p>Pravni osnov je obrada neophodna da na vaš zahtev ugovorimo i izvršimo uslugu rezervacije
          u skladu sa članom 12. stav 1. tačka 2. <a href="https://www.paragraf.rs/propisi/zakon_o_zastiti_podataka_o_licnosti.html">Zakona o zaštiti podataka o ličnosti</a>.
          Podatke iz rezervacije ne koristimo za oglašavanje ili profilisanje.</p>
      </section>

      <section>
        <h2>Ko može da vidi podatke?</h2>
        <p>Ovlašćene osobe koje vode rezervacije mogu da pregledaju, izmene i izvezu spisak rezervacija.
          Osobe koje proveravaju karte na ulazu mogu da vide ime, broj karte i broj mesta.</p>
        <p>Za slanje imejlova koristimo Resend. Tom servisu prosleđujemo vašu imejl adresu i sadržaj
          poruke, uključujući ime, podatke o rezervaciji i privatni link. Resend čuva podatke
          o porukama u Sjedinjenim Američkim Državama. Više informacija o prenosu i zaštiti
          podataka možete pronaći u <a href="https://resend.com/legal/dpa">uslovima obrade podataka servisa Resend</a>.</p>
        <p><strong>Čuvajte link do karte.</strong> Svako ko ga ima može da vidi ime i podatke o rezervaciji,
          a nakon potvrde može i da preuzme kartu. Imejl adresa se ne prikazuje na karti.</p>
      </section>

      <section>
        <h2>Koliko dugo čuvamo podatke?</h2>
        <p>Podatke o rezervacijama čuvamo <strong>dve nedelje</strong>. Ako rezervaciju ne potvrdite
          u roku od 15 minuta, mesta se oslobađaju. Za evidenciju istekle rezervacije važi isti
          rok čuvanja od dve nedelje.</p>
        <p>Za podatke o poslatim imejlovima važi zaseban rok. Prema <a href="https://resend.com/security/gdpr">pravilima servisa Resend</a>,
          na paketima Free, Pro i Scale servis čuva poruke i evidenciju dostave 30 dana.</p>
        <p>Brisanje rezervacije iz sistema ne uklanja poruke iz vašeg poštanskog sandučeta
          ni PDF kartu koju ste sačuvali na uređaju.</p>
      </section>

      <section>
        <h2>Šta se beleži kada posetite sajt?</h2>
        <p>Za rezervaciju vam nije potreban nalog. Stranice za rezervaciju i prikaz karte ne koriste
          kolačiće za oglašavanje ili analitiku. Server može da zabeleži IP adresu, vreme posete
          i zatraženu stranicu radi bezbednosti i otklanjanja grešaka.</p>
      </section>

      <section>
        <h2>Kako možete da ostvarite svoja prava?</h2>
        <p>Možete da zatražite pristup svojim podacima i njihovu kopiju, ispravku netačnih podataka,
          brisanje ili ograničenje obrade. Pod uslovima koje propisuje zakon imate i pravo na
          prenosivost podataka i pravo na prigovor.</p>
        <p>Pišite nam na <a href="mailto:gimnazija@smart.edu.rs">gimnazija@smart.edu.rs</a> sa adrese
          koju ste koristili za rezervaciju. Ako imate broj rezervacije, navedite ga u poruci.
          Nemojte slati privatni link do karte.</p>
        <p>Ako smatrate da smo povredili vaše pravo na zaštitu podataka, možete podneti
          pritužbu <a href="https://e-uprava.poverenik.rs/zastita-podataka-o-licnosti">Povereniku za informacije
          od javnog značaja i zaštitu podataka o ličnosti</a>.</p>
      </section>
    </article>
  </main>
}
