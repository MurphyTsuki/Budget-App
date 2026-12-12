import { TestBed } from '@angular/core/testing';

import { BudgetStore } from './budget-store';
import { addDaysISO, groupByWeek, todayISO, weekLabel, weekStart } from './utils';
import { choiceOfDate, dateOfChoice } from './components/date-choice/date-choice';

const store = () => TestBed.inject(BudgetStore);

describe('BudgetStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('retrouve les frais MVola de chaque opération', () => {
    const s = store();
    const id = s.add(
      { kind: 'depense', account: 'mvola', amount: 20000, description: 'Brownies', date: '2026-12-01', category: 'Couple', channel: 'transfert' },
      800,
    );
    expect(s.feeOf(id)?.amount).toBe(800);
    s.update(id, { amount: 20000 }, 0);
    expect(s.feeOf(id)).toBeUndefined();
  });

  it('une catégorie retirée ne l’est que du mois choisi, et des mois suivants sans budget', () => {
    const s = store();
    s.saveBudget('2026-11', { Couple: 50000, Box: 30000 });
    s.saveBudget('2026-12', { Couple: 60000 }, ['Box']);
    const names = (month: string) => s.categoriesOf(month).map((c) => c.name);
    expect(names('2026-11')).toContain('Box');
    expect(names('2026-12')).not.toContain('Box');
    expect(names('2027-01')).not.toContain('Box');
  });

  it('convertit les catégories retirées de l’ancienne version', () => {
    localStorage.setItem(
      'budgets',
      JSON.stringify({
        '2026-11': { amounts: { Couple: 50000, Box: 30000 }, edits: 0 },
        '2026-12': { amounts: { Couple: 60000 }, edits: 1 },
      }),
    );
    localStorage.setItem('categoryRemovals', JSON.stringify({ box: { removed: true, at: 1 } }));
    const s = store();
    expect(s.budgets()['2026-11'].removed).toBeUndefined();
    expect(s.budgets()['2026-12'].removed).toEqual(['Box']);
    expect(s.categoryRemovals()['box'].removed).toBe(false);
  });
});

describe('dateOfChoice', () => {
  it('donne la date des raccourcis et lit « Autre date »', () => {
    expect(dateOfChoice('today', '')).toBe(todayISO());
    expect(dateOfChoice('yesterday', '')).toBe(addDaysISO(todayISO(), -1));
    expect(dateOfChoice('other', ' 05/12/2026 ')).toBe('2026-12-05');
    expect(dateOfChoice('other', '31/02/2026')).toBeNull();
  });

  it('retrouve le raccourci d’une date déjà saisie', () => {
    expect(choiceOfDate(todayISO()).choice).toBe('today');
    expect(choiceOfDate('2026-11-05')).toEqual({ choice: 'other', other: '05/11/2026' });
  });
});

describe('semaines', () => {
  it('commencent le lundi', () => {
    expect(weekStart('2026-12-13')).toBe('2026-12-07');
    expect(weekStart('2026-12-07')).toBe('2026-12-07');
    expect(weekStart('2026-12-01')).toBe('2026-11-30');
    expect(weekLabel('2026-11-30')).toBe('Du 30 nov. au 6 déc.');
  });

  it('seule la semaine en cours est dépliée', () => {
    const today = todayISO();
    const weeks = groupByWeek([today, addDaysISO(today, -7), addDaysISO(today, -8)], (d) => d);
    expect(weeks[0].current).toBe(true);
    expect(weeks.slice(1).every((w) => !w.current)).toBe(true);
    expect(weeks.flatMap((w) => w.items)).toHaveLength(3);
  });
});
