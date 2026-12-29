const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' });

const API = '/api/table';
const CHIP_COLORS = ['--white', '--red', '--blue', '--green', '--black'];
const DENOMINATIONS = [1, 5, 10, 25, 50, 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000];

let session = null; // { code, token }
let view = null;
let busy = false;
let pollTimer = 0;
let lastChange = 0;

/* ---------- memoria del telefono ---------- */

const saved = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* navigazione privata */ } },
  del(key) { try { localStorage.removeItem(key); } catch { /* idem */ } },
};
const seatKey = (code) => `fiches:${code}`;

/* ---------- rete ---------- */

async function request(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(body.error || 'Errore del server, riprova'), { status: res.status });
  }
  return body;
}

const post = (body) => request(API, {
  method: 'POST',
  headers: { 'content-type': 'application/json', ...(session && { 'x-player': session.token }) },
  body: JSON.stringify(body),
});

async function run(task) {
  if (busy) return false;
  busy = true;
  document.body.setAttribute('aria-busy', 'true');
  try {
    await task();
    return true;
  } catch (err) {
    if (err.status === 401 && session) dropSeat(err.message);
    else toast(err.status ? err.message : 'Niente connessione, riprova');
    return false;
  } finally {
    busy = false;
    document.body.removeAttribute('aria-busy');
  }
}

/** Una mossa. Se la rete cade si reinvia con lo stesso id: il server non la conta due volte. */
function move(type, data = {}) {
  return run(async () => {
    const body = { ...data, type, code: session.code, actionId: crypto.randomUUID() };
    let result;
    try {
      result = await post(body);
    } catch (err) {
      if (err.status) throw err;
      result = await post(body);
    }
    show(result.view);
  });
}

function schedulePoll() {
  clearTimeout(pollTimer);
  if (!session || document.hidden) return;
  const quiet = Date.now() - lastChange > 120000;
  pollTimer = setTimeout(poll, quiet ? 4000 : 1500);
}

async function poll() {
  clearTimeout(pollTimer);
  const seat = session;
  if (!seat) return;
  try {
    const { view: next } = await request(`${API}?code=${seat.code}&rev=${view?.rev ?? 0}`, {
      headers: { 'x-player': seat.token },
    });
    if (seat !== session) return;
    $('offline').hidden = true;
    if (next) show(next);
  } catch (err) {
    if (seat !== session) return;
    if (err.status === 401 || err.status === 404) return dropSeat(err.message);
    $('offline').hidden = false;
  }
  schedulePoll();
}

document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(pollTimer) : poll()));
window.addEventListener('online', poll);

/* ---------- entrare e uscire ---------- */

function takeSeat(code, token, firstView) {
  session = { code, token };
  view = null;
  saved.set(seatKey(code), token);
  saved.set('fiches:ultimo', code);
  history.replaceState(null, '', `?t=${code}`);
  $('home').hidden = true;
  if (firstView) show(firstView);
  poll();
}

function dropSeat(message) {
  const { code } = session;
  saved.del(seatKey(code));
  if (saved.get('fiches:ultimo') === code) saved.del('fiches:ultimo');
  session = null;
  view = null;
  clearTimeout(pollTimer);
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  $('table').hidden = true;
  goHome(code);
  if (message) toast(message);
}

function goHome(code = '') {
  $('home').hidden = false;
  document.title = 'Fiches';
  $('join-code').value = code;
  const name = saved.get('fiches:nome') ?? '';
  for (const form of [$('join-form'), $('create-form')]) form.elements.name.value = name;
  const last = saved.get('fiches:ultimo');
  $('resume').hidden = !last || !saved.get(seatKey(last));
  $('resume').textContent = `Torna al tavolo ${last}`;
  $('resume').onclick = () => takeSeat(last, saved.get(seatKey(last)));
}

$('join-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = e.target.elements.name.value.trim();
  const code = $('join-code').value.trim().toUpperCase();
  const token = saved.get(seatKey(code));
  if (token) return takeSeat(code, token);
  run(async () => {
    const res = await post({ type: 'join', code, name });
    saved.set('fiches:nome', name);
    takeSeat(code, res.token, res.view);
  });
});

$('create-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = e.target.elements.name.value.trim();
  run(async () => {
    const res = await post({ type: 'create', name, start: e.target.elements.start.valueAsNumber, ante: e.target.elements.ante.valueAsNumber });
    saved.set('fiches:nome', name);
    takeSeat(res.view.code, res.token, res.view);
  });
});

$('show-create').addEventListener('click', () => {
  $('show-create').hidden = true;
  $('create-form').hidden = false;
  $('create-form').elements.name.focus();
});

$('leave').addEventListener('click', async () => {
  const text = me().hand
    ? 'Uscire dal tavolo? Quello che hai messo resta nel piatto.'
    : 'Uscire dal tavolo? Se rientri con lo stesso nome ritrovi le tue fiches.';
  if (!confirm(text)) return;
  if (await run(() => post({ type: 'leave', code: session.code }))) dropSeat();
});

$('share').addEventListener('click', async () => {
  const url = `${location.origin}/?t=${view.code}`;
  const text = `Entra al tavolo ${view.code}`;
  try {
    if (navigator.share) await navigator.share({ title: 'Fiches', text, url });
    else {
      await navigator.clipboard.writeText(`${text}: ${url}`);
      toast('Link copiato: mandalo agli amici');
    }
  } catch (err) {
    if (err.name !== 'AbortError') toast(url);
  }
});

/* ---------- disegnare il tavolo ---------- */

const me = () => view.players.find((p) => p.id === view.meId);
const isHost = () => view.hostId === view.meId;
const nameOf = (id) => view.players.find((p) => p.id === id)?.name ?? '?';
const lateOne = () => view.players.find((p) => !p.folded && p.stack && p.round < view.roundMax);
const toCall = () => Math.min(me().stack, view.roundMax - me().round);
const betValue = () => Math.max(0, Math.trunc($('bet').valueAsNumber) || 0);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function show(next) {
  if (view && next.rev < view.rev) return; // risposta vecchia arrivata tardi
  if (!next.players.some((p) => p.id === next.meId)) return;
  const newHand = view && view.handNo !== next.handNo;
  view = next;
  lastChange = Date.now();
  if (newHand) $('bet').value = '';
  $('table').hidden = false;
  document.title = `Tavolo ${view.code}`;

  $('code').textContent = view.code;
  $('hand').textContent = `Mano ${view.handNo}`;
  $('pot').textContent = fmt(view.pot);
  // Finché qualcuno deve vedere, i piatti secondari non sono ancora definitivi.
  $('side-pots').replaceChildren(...(!lateOne() && view.pots.length > 1 ? view.pots.map((pot, i) =>
    el('span', { textContent: `${potName(i)}: ${fmt(pot.amount)}` })) : []));

  $('phase').textContent = phaseText();
  drawHostBar();
  $('undo').disabled = !view.undo;
  $('undo').title = view.undo ? `Annulla: ${view.undo}` : '';

  $('players').replaceChildren(...view.players.map(playerRow));
  $('hint').textContent = view.players.length < 2
    ? 'Tocca il codice in alto per invitare gli amici.'
    : isHost() ? 'Tieni il banco: tocca un giocatore per dargli o togliergli fiches.'
      : `${nameOf(view.hostId)} tiene il banco e assegna il piatto.`;
  $('log').replaceChildren(...view.log.map(({ at, text }) => el('li', {},
    el('time', { textContent: new Date(at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) }),
    el('span', { textContent: text }))));

  $('my-stack').textContent = fmt(me().stack);
  $('me-label').textContent = !me().folded ? 'Le tue fiches'
    : me().hand ? 'Hai passato questa mano' : 'Giochi dalla prossima mano';
  $('change-ante').hidden = !isHost();
  $('change-ante').textContent = view.ante ? `Invito ${fmt(view.ante)}: cambia` : 'Senza invito: cambia';
  // Mazzo ridotto: la carta più bassa è 11 meno il numero di giocatori.
  const seats = view.players.length;
  $('deck').textContent = seats < 2 ? '' : `In ${seats} si gioca con le carte dal ${11 - seats} in su.`;
  drawTray();
  drawMoves();
}

function phaseText() {
  const opener = view.players.find((p) => p.id === view.openerId && !p.folded)?.name;
  if (view.phase === 'start') return `Inviti da ${fmt(view.ante)} a testa`;
  if (view.phase === 'draw') return opener ? `Carte cambiate: parla ${opener}, che ha aperto` : 'Carte cambiate, ultimo giro';
  if (view.roundMax) return opener ? `Ha aperto ${opener}` : 'Primo giro';
  return 'Si apre con coppia di J o meglio';
}

/** Il banco vede in evidenza il passo successivo della mano. */
function drawHostBar() {
  $('host-bar').hidden = !isHost();
  const [label, type] = view.phase === 'start' ? ['Metti gli inviti', 'ante']
    : view.roundMax ? ['Cambio carte', 'nextRound'] : ['Nessuno apre', 'noOpen'];
  const alone = view.players.filter((p) => !p.folded).length === 1;
  const finish = view.phase === 'draw' || (alone && view.pot > 0);
  $('step').hidden = finish;
  $('step').textContent = label;
  $('step').onclick = () => move(type);
  $('step').className = `btn ${type === 'noOpen' ? 'plain' : 'primary'}`;
  $('award').className = `btn ${finish ? 'primary' : 'plain'}`;
  $('award').disabled = !view.pot;
}

const potName = (i) => (i ? `Secondario${view.pots.length > 2 ? ` ${i}` : ''}` : 'Principale');

function playerRow(p) {
  const tags = [p.id === view.meId && 'tu', p.id === view.hostId && 'banco'].filter(Boolean).join(', ');
  const status = el('span', { className: 'status' });
  if (p.folded) status.textContent = p.hand ? 'Ha passato' : 'Fuori da questa mano';
  else if (!p.stack && p.hand) status.append(el('b', { textContent: 'All-in' }), ` con ${fmt(p.hand)}`);
  else if (p.round) status.append('Ha messo ', el('b', { textContent: fmt(p.round) }));
  else if (p.hand) status.textContent = `${fmt(p.hand)} nel piatto`;
  else status.textContent = p.stack ? 'In gioco' : 'Senza fiches';

  const net = p.stack + p.hand - p.bought;
  const row = el(isHost() ? 'button' : 'div', { className: `player${p.folded ? ' folded' : ''}` },
    el('span', { className: 'name' }, p.name, ...(tags ? [el('small', { textContent: tags })] : [])),
    el('span', { className: 'stack-n', textContent: fmt(p.stack) }),
    status,
    el('span', { className: 'net', textContent: net ? `${net > 0 ? '+' : '−'}${fmt(Math.abs(net))}` : 'in pari' }));
  if (isHost()) {
    row.type = 'button';
    row.addEventListener('click', () => openPlayer(p.id));
  }
  return el('li', {}, row);
}

const shortChip = (n) => (n >= 1e6 ? `${n / 1e6}M` : n >= 1000 ? `${n / 1000}K` : String(n));

function drawTray() {
  if ($('tray').dataset.start !== String(view.start)) {
    const fits = DENOMINATIONS.filter((d) => d <= Math.max(1, view.start / 2)).slice(-5);
    $('tray').dataset.start = view.start;
    $('tray').replaceChildren(...fits.map((value, i) => {
      const chip = el('button', { type: 'button', className: 'chip', value, textContent: shortChip(value) });
      chip.style.setProperty('--c', `var(${CHIP_COLORS[i]})`);
      chip.setAttribute('aria-label', `Aggiungi ${fmt(value)}`);
      chip.addEventListener('click', () => setBet(betValue() + value));
      return chip;
    }));
  }
}

function setBet(amount) {
  $('bet').value = amount || '';
  drawMoves();
}

function drawMoves() {
  const mine = me();
  const amount = betValue();
  const out = mine.folded || !mine.stack || view.phase === 'start';
  const call = toCall();
  for (const chip of $('tray').querySelectorAll('.chip')) {
    chip.disabled = out || amount + Number(chip.value) > mine.stack;
  }
  $('clear').hidden = !amount;
  $('bet').disabled = out;
  $('fold').disabled = mine.folded || !mine.stack || mine.round >= view.roundMax;
  $('call').disabled = mine.folded || call <= 0;
  $('call').textContent = call > 0 ? `Vedo ${fmt(call)}` : 'Vedo';
  // Senza importo il tasto propone l'all-in, che chiede conferma.
  $('put').className = `btn ${amount ? 'primary' : 'plain'}`;
  $('put').disabled = out || amount > mine.stack || (amount > 0 && amount < call);
  $('put').textContent = amount > mine.stack ? 'Fiches insufficienti'
    : !amount || amount === mine.stack ? `All-in ${fmt(mine.stack)}`
      : amount < call ? `Minimo ${fmt(call)}`
        : call > 0 ? (amount > call ? `Rilancio di ${fmt(amount - call)}` : `Vedo ${fmt(call)}`)
          : `${view.phase === 'open' ? 'Apro con' : 'Punto'} ${fmt(amount)}`;
}

$('clear').addEventListener('click', () => setBet(0));
$('bet').addEventListener('input', drawMoves);
$('bet').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('bet').blur(); });

$('put').addEventListener('click', async () => {
  const { stack } = me();
  const amount = betValue() || stack;
  if (amount === stack && !confirm(`All-in con ${fmt(stack)}?`)) return;
  if (await move('bet', { amount })) setBet(0);
});
$('call').addEventListener('click', async () => {
  if (await move('bet', { amount: toCall() })) setBet(0);
});
$('fold').addEventListener('click', () => move('fold'));
$('undo').addEventListener('click', () => {
  if (confirm(`Annullare l'ultima mossa (${view.undo})?`)) move('undo');
});

/* ---------- assegnare il piatto ---------- */

let award = null; // { total, pots, picks: [Set] }

$('award').addEventListener('click', () => {
  const late = lateOne();
  if (late) return toast(`${late.name} deve ancora vedere o passare`);
  award = {
    total: view.pot,
    pots: view.pots,
    picks: view.pots.map((pot) => new Set(pot.eligible.length === 1 ? pot.eligible : [])),
  };
  drawAward();
  $('award-dialog').showModal();
});

function drawAward() {
  $('award-pots').replaceChildren(...award.pots.map((pot, i) => {
    const picks = el('div', { className: 'picks' }, ...pot.eligible.map((id) => {
      const on = award.picks[i].has(id);
      const button = el('button', { type: 'button', className: 'pick', textContent: nameOf(id), onclick: () => pick(i, id, !on) });
      button.setAttribute('aria-pressed', on);
      return button;
    }));
    const title = award.pots.length > 1 ? `${potName(i)}: ${fmt(pot.amount)}` : `Piatto: ${fmt(pot.amount)}`;
    return el('fieldset', {}, el('legend', { textContent: title }), picks);
  }));
  $('award-ok').disabled = award.picks.some((set) => !set.size);
}

/** Chi vince un piatto vince anche i secondari in cui è in gioco, salvo modifiche a mano. */
function pick(from, id, on) {
  award.pots.forEach((pot, i) => {
    if (i < from || !pot.eligible.includes(id) || (i > from && pot.eligible.length === 1)) return;
    if (on) award.picks[i].add(id);
    else award.picks[i].delete(id);
  });
  drawAward();
}

$('award-ok').addEventListener('click', async () => {
  await move('award', { total: award.total, winners: award.picks.map((set) => [...set]) });
  $('award-dialog').close();
});

/* ---------- comandi del banco su un giocatore ---------- */

let picked = null;

function openPlayer(id) {
  const p = view.players.find((o) => o.id === id);
  picked = id;
  $('player-name').textContent = p.name;
  $('player-info').textContent = `Ha ${fmt(p.stack)} fiches, ne ha ricevute ${fmt(p.bought)}.`;
  $('give-amount').value = view.start;
  $('player-others').hidden = id === view.meId;
  $('fold-other').disabled = p.folded || !p.stack || p.round >= view.roundMax;
  $('player-dialog').showModal();
}

async function onPicked(type, data) {
  if (await move(type, { playerId: picked, ...data })) $('player-dialog').close();
}

function give(sign) {
  const amount = $('give-amount').valueAsNumber;
  if (!Number.isInteger(amount) || amount <= 0) return toast('Scrivi quante fiches');
  onPicked('give', { amount: sign * amount });
}

$('give').addEventListener('click', () => give(1));
$('take').addEventListener('click', () => give(-1));
$('fold-other').addEventListener('click', () => onPicked('fold'));
$('make-host').addEventListener('click', () => onPicked('makeHost'));
$('kick').addEventListener('click', () => {
  if (confirm(`Togliere ${nameOf(picked)} dal tavolo?`)) onPicked('leave');
});

/* ---------- invito ---------- */

$('change-ante').addEventListener('click', () => {
  $('ante-amount').value = view.ante;
  $('ante-dialog').showModal();
});
$('ante-close').addEventListener('click', () => $('ante-dialog').close());
$('ante-dialog').querySelector('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (await move('setAnte', { amount: $('ante-amount').valueAsNumber })) $('ante-dialog').close();
});

/* ---------- avvisi ---------- */

let toastTimer = 0;

function toast(text) {
  const node = $('toast');
  node.textContent = text;
  // Riaprirlo lo riporta sopra a un'eventuale finestra aperta.
  if (node.matches(':popover-open')) node.hidePopover();
  node.showPopover();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.hidePopover(), 3500);
}

/* ---------- avvio ---------- */

const invited = (new URLSearchParams(location.search).get('t') ?? '').toUpperCase();
const seat = /^[A-Z]{5}$/.test(invited) && saved.get(seatKey(invited));
if (seat) takeSeat(invited, seat);
else goHome(invited);
