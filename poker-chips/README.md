# Fiches

Le fiches del poker sul telefono: uno apre il tavolo, gli altri entrano con il codice di 5 lettere (o dal link).
Le carte restano quelle vere.

## Metterla online (Netlify)

1. Su [app.netlify.com](https://app.netlify.com) scegli **Add new project → Import an existing project → GitHub** e seleziona questo repository.
2. Scegli il branch che contiene questa cartella e premi **Deploy**. Le impostazioni sono già in `netlify.toml`.

Non servono database né chiavi: i tavoli stanno in Netlify Blobs. Trascinare la cartella su Netlify non basta,
perché le funzioni si pubblicano solo da Git o dalla CLI. Su Vercel andrebbe riscritto `lib/store.mjs`.

## Come si gioca

- **Puntare**: tocca le fiches (o scrivi l'importo), poi *Punta*. *Vedo* pareggia la puntata più alta del giro.
- **Banco** (chi apre il tavolo): *Nuovo giro* quando esce una carta, *Assegna il piatto* a fine mano, *Annulla* per
  tornare indietro. Toccando un giocatore gli dà o toglie fiches, lo fa passare, gli cede il banco o lo toglie.
- **All-in**: i piatti secondari si calcolano da soli.
- L'app non controlla i turni né i bui: quelli li gestite voi al tavolo.
- Il numero sotto le fiches di ognuno è quanto sta vincendo o perdendo rispetto a quelle ricevute.

## Sviluppo

`npm install`, `npm test`, `npm run dev`. Regole in `lib/engine.mjs`, salvataggio in `lib/store.mjs`,
API in `netlify/functions/table.mjs`, interfaccia in `public/`.
