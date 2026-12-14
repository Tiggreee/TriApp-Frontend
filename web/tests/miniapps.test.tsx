import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { PAGES, PALETTE } from '../src/data/coloring';
import { createRound, MAX_TOTAL } from '../src/games/counting';
import { paintReducer, startPaint } from '../src/games/paint';
import { advance, isTuneDone, KEYS, TUNES } from '../src/games/piano';
import { seeded } from '../src/lib/rng';
import { SessionProvider } from '../src/state/session';

function renderApp(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <SessionProvider>
          <App />
        </SessionProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('home', () => {
  it('offers the mini apps without an account', () => {
    renderApp('/');
    const section = screen.getByRole('region', { name: /para jugar y crear/i });
    const links = within(section).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/pintar', '/piano', '/contar']);
  });
});

describe('paint', () => {
  it('paints, undoes and clears without losing the way back', () => {
    let state = startPaint();
    state = paintReducer(state, { type: 'paint', region: 'sol', color: '#ffd93d' });
    expect(paintReducer(state, { type: 'paint', region: 'sol', color: '#ffd93d' })).toBe(state);
    state = paintReducer(state, { type: 'clear' });
    expect(state.fills).toEqual({});
    state = paintReducer(state, { type: 'undo' });
    expect(state.fills).toEqual({ sol: '#ffd93d' });
    expect(paintReducer(startPaint(), { type: 'undo' }).fills).toEqual({});
  });

  it('has unique, named regions on every page', () => {
    for (const page of PAGES) {
      expect(new Set(page.regions.map((r) => r.id)).size).toBe(page.regions.length);
      expect(page.regions.every((r) => r.name && r.d)).toBe(true);
    }
    expect(new Set(PALETTE.map((c) => c.name)).size).toBe(PALETTE.length);
  });

  it('paints a region from the keyboard and remembers it', async () => {
    const user = userEvent.setup();
    const view = renderApp('/pintar');
    await user.click(await screen.findByRole('button', { name: 'Azul' }));
    const region = screen.getByRole('button', { name: 'Tallo, sin pintar' });
    region.focus();
    await user.keyboard('{Enter}');
    expect(region).toHaveAccessibleName('Tallo, azul');
    view.unmount();
    renderApp('/pintar');
    expect(await screen.findByRole('button', { name: 'Tallo, azul' })).toBeInTheDocument();
  });
});

describe('piano', () => {
  it('only moves on with the right key and never goes back', () => {
    const tune = TUNES[0];
    if (!tune) throw new Error('no tunes');
    expect(advance(tune, 0, 7)).toBe(0);
    let step = 0;
    for (const note of tune.notes) step = advance(tune, step, note);
    expect(isTuneDone(tune, step)).toBe(true);
    expect(TUNES.every((t) => t.notes.every((n) => KEYS[n]))).toBe(true);
  });

  it('guides a song with the number keys and celebrates at the end', async () => {
    const user = userEvent.setup();
    renderApp('/piano');
    await user.click(await screen.findByRole('button', { name: 'Estrellita' }));
    expect(screen.getByRole('status')).toHaveTextContent('brilla: Do');
    for (const note of TUNES[0]?.notes ?? []) {
      fireEvent.keyDown(window, { key: KEYS[note]?.shortcut });
    }
    expect(screen.getByRole('status')).toHaveTextContent('¡Tocaste Estrellita completa!');
    expect(screen.getByRole('button', { name: /otra vez/i })).toBeInTheDocument();
  });
});

describe('counting', () => {
  it('always deals a solvable round up to ten', () => {
    const rng = seeded(7);
    let previous: number | undefined;
    for (let i = 0; i < 300; i++) {
      const mode = i % 2 ? 'add' : 'count';
      const round = createRound(mode, rng, previous);
      expect(round.groups.reduce((a, b) => a + b, 0)).toBe(round.answer);
      expect(round.groups.every((n) => n >= 1)).toBe(true);
      expect(round.answer).toBeLessThanOrEqual(MAX_TOTAL);
      expect(round.answer).not.toBe(previous);
      expect(new Set(round.choices).size).toBe(3);
      expect(round.choices).toContain(round.answer);
      previous = round.answer;
    }
  });

  it('lets a wrong answer be retried and celebrates the right one', async () => {
    const user = userEvent.setup();
    renderApp('/contar');
    const answers = await screen.findByRole('group', { name: 'Respuestas' });
    const total = screen.getAllByRole('button', { name: /^contar capibara/i }).length;
    const wrong = within(answers)
      .getAllByRole('button')
      .find((b) => b.textContent !== String(total));
    if (!wrong) throw new Error('no wrong answer');
    await user.click(wrong);
    expect(screen.getByRole('status')).toHaveTextContent('Casi');
    await user.click(within(answers).getByRole('button', { name: String(total) }));
    expect(screen.getByRole('status')).toHaveTextContent(`¡Sí, son ${total}!`);
    expect(screen.getByRole('button', { name: /otra$/i })).toBeInTheDocument();
  });
});

describe('sound', () => {
  it('can be muted from a mini app', async () => {
    const user = userEvent.setup();
    renderApp('/piano');
    await user.click(await screen.findByRole('button', { name: 'Con sonido' }));
    expect(screen.getByRole('button', { name: 'En silencio' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'En silencio' }));
  });
});
