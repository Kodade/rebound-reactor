import { achievements, type Records } from '../records.ts'
import './records.css'

// Engraved symbols inside a bolted, octagonal plate.
const symbols: Record<string, string> = {
  clear: 'M12 24h7m-3-4 4 4-4 4M26 14h9v20h-9m2-16-5 7h5l-4 6',
  combo: 'M23 16h-5l-6 8 6 8h5m2 0h5l6-8-6-8h-5m-6 8h10',
  drops: 'M24 12l8 8-8 8-8-8zM13 27l4 6h14l4-6',
  bricks: 'M13 16h22v16H13zM13 24h22m-14-8v8m6 0v8',
  campaign: 'M24 12v12m-6-7a10 10 0 1 0 12 0',
  hard: 'M13 30a12 12 0 1 1 22 0M24 27l7-9m-11 13h8M15 23h2m4-6 1 2',
  loop: 'M16 19a10 10 0 0 1 18 5m-2 5a10 10 0 0 1-18-5m2-10v6h6m10 14v-6h-6',
  veteran: 'M14 14l10 6 10-6M14 21l10 6 10-6M14 28l10 6 10-6',
}

function badge({ id, label, description, value, goal }: ReturnType<typeof achievements>[number]) {
  const earned = value >= goal
  const progress = Math.min(value, goal)
  return `<li class="${earned ? 'earned' : 'locked'}">
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor">
      <path fill="currentColor" fill-opacity=".09" stroke-width="2" d="M14 2h20l12 12v20L34 46H14L2 34V14Z"/>
      <path stroke-width="3" d="M18 6h12M18 42h12M6 22v4m36-4v4"/>
      <path stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" d="${symbols[id] ?? symbols.veteran}"/>
    </svg>
    <div>
      <h4>${label}</h4>
      <p>${description}</p>
      <div class="meter"><span>${earned ? 'Unlocked' : 'Locked'}</span>
        <progress aria-label="${label}" max="${goal}" value="${progress}"></progress>
        ${progress} / ${goal}
      </div>
    </div>
  </li>`
}

function scoreRow(stats: Records, difficulty: string) {
  const score = (mode: string) => format(stats.bests[mode + '-' + difficulty] ?? 0)
  return `<tr><th scope="row">${difficulty}</th><td>${score('campaign')}</td><td>${score('endless')}</td><td>${score('undertow')}</td></tr>`
}

const format = (value: number) => value.toLocaleString('en-US')

export function showRecords(dialog: HTMLDialogElement, stats: Records): void {
  const totals = [
    ['Runs', stats.runs], ['Campaign wins', stats.wins], ['Hard wins', stats.hardWins],
    ['Clears', stats.clears], ['Bricks broken', stats.bricks], ['Power-ups', stats.pickups],
    ['Best combo', stats.maxCombo], ['Top wave (Endless)', stats.maxWave],
  ] as const
  const badges = achievements(stats)
  const earned = badges.filter(a => a.value >= a.goal).length
  dialog.innerHTML = `
    <form method="dialog">
      <img src="./icons/favicon.svg" width="40" height="40" alt="">
      <h2 id="records-title">Records</h2>
      <button autofocus><svg aria-hidden="true"><use href="./icons/controls.svg#close"/></svg>Close</button>
    </form>
    <div class="log" role="region" aria-labelledby="records-title" tabindex="0">
      <div class="summary">
        <section>
          <h3>Personal stats</h3>
          <dl>${totals.map(([name, n]) => `<div><dt>${name}</dt><dd>${format(n)}</dd></div>`).join('')}</dl>
        </section>
        <table>
          <caption>Best scores</caption>
          <thead><tr><th scope="col">Difficulty</th><th scope="col">Campaign</th><th scope="col">Endless</th><th scope="col">Undertow</th></tr></thead>
          <tbody>${['easy', 'normal', 'hard'].map(level => scoreRow(stats, level)).join('')}</tbody>
        </table>
      </div>
      <h3>Achievements <span>${earned} / ${badges.length} unlocked</span></h3>
      <ul>${badges.map(badge).join('')}</ul>
    </div>`
  dialog.showModal()
}
