# Fiches

Le fiches del poker sul telefono: uno apre il tavolo, gli altri entrano con il codice di 5 lettere (o dal link).
Poker all'italiana, con carte vere. Fino a 8 giocatori.

## Metterla online (Netlify)

1. Su [app.netlify.com](https://app.netlify.com) scegli **Add new project → Import an existing project → GitHub** e seleziona questo repository.
2. Scegli il branch che contiene questa cartella e premi **Deploy**. Le impostazioni sono già in `netlify.toml`.

Non servono database né chiavi: i tavoli stanno in Netlify Blobs. Trascinare la cartella su Netlify non basta,
perché le funzioni si pubblicano solo da Git o dalla CLI. Su Vercel andrebbe riscritto `lib/store.mjs`.

## Come si gioca (poker all'italiana)

1. Il banco, cioè chi apre il tavolo, preme *Metti gli inviti*: l'app li prende a tutti.
2. Si danno le carte. Chi apre mette le fiches e preme *Apro*; gli altri *Vedo*, rilancio o *Passo*.
   Chi non apre dice «passo» a voce e resta in gioco. Se non apre nessuno, *Nessuno apre*: il piatto resta.
3. *Cambio carte*, poi l'ultimo giro: parla per primo chi ha aperto.
4. *Assegna il piatto*, anche diviso. Con gli all-in i piatti secondari si calcolano da soli.

Il banco può anche annullare l'ultima mossa, cambiare l'invito e, toccando un giocatore, dargli o togliergli
fiches, farlo passare, cedergli il banco o toglierlo dal tavolo. L'app non controlla di chi è il turno, le carte
in mano né il buio. Il numero sotto le fiches è quanto si vince o si perde rispetto a quelle ricevute.

## Sviluppo

`npm install`, `npm test`, `npm run dev`. Regole in `lib/engine.mjs`, salvataggio in `lib/store.mjs`,
API in `netlify/functions/table.mjs`, interfaccia in `public/`.
