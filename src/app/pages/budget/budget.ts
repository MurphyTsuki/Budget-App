import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BudgetStore } from '../../budget-store';
import { CategorySheetComponent } from '../../components/category-sheet/category-sheet';
import { IconComponent } from '../../components/icon/icon';
import { MAX_BUDGET_EDITS } from '../../models';
import { MoneyPipe } from '../../pipes';
import { FIRST_MONTH, formatNumber, monthLabel, monthOf, shiftMonth, todayISO } from '../../utils';

/** Les lignes du budget en pourcentage consommé, ou en sommes (dépensé / prévu) */
type Display = 'percent' | 'amount';

const DISPLAY_KEY = 'budgetDisplay';

function loadDisplay(): Display {
  try {
    return localStorage.getItem(DISPLAY_KEY) === 'amount' ? 'amount' : 'percent';
  } catch {
    return 'percent';
  }
}

/** Mois de l'adresse ("AAAA-MM"), sinon le mois en cours (jamais avant le premier mois suivi). */
export function routeMonth(value: string | undefined): string {
  const month = value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : monthOf(todayISO());
  return month < FIRST_MONTH ? FIRST_MONTH : month;
}

/** Classe de couleur d'un pourcentage : jaune à partir de 85 %, rouge à 100 %. */
export function percentClass(percent: number | null): string {
  if (percent === null) return '';
  if (percent >= 100) return 'over';
  return percent >= 85 ? 'warn' : '';
}

/**
 * Budget d'un mois : alerte rouge s'il n'est pas défini, sinon la consommation de chaque catégorie.
 * Adresses : #/budget (mois en cours) et #/budget/2026-12.
 */
@Component({
  selector: 'app-budget',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './budget.html',
  imports: [RouterLink, CategorySheetComponent, IconComponent, MoneyPipe],
})
export class BudgetComponent {
  readonly month = input<string>();

  private readonly store = inject(BudgetStore);

  protected readonly current = computed(() => routeMonth(this.month()));
  protected readonly title = computed(() => monthLabel(this.current()));
  /** Mois précédent, null avant le premier mois suivi */
  protected readonly previous = computed(() => (this.current() > FIRST_MONTH ? shiftMonth(this.current(), -1) : null));
  protected readonly next = computed(() => shiftMonth(this.current(), 1));
  protected readonly view = computed(() => this.store.budgetView(this.current()));

  /** Une pastille par modification : allumée tant qu'elle est disponible */
  protected readonly edits = computed(() =>
    Array.from({ length: MAX_BUDGET_EDITS }, (_, i) => i < this.view().editsLeft),
  );

  protected readonly percentClass = percentClass;
  protected readonly categoryCount = computed(() => this.store.categoriesOf(this.current()).length);
  protected readonly display = signal<Display>(loadDisplay());

  protected setDisplay(display: Display): void {
    this.display.set(display);
    try {
      localStorage.setItem(DISPLAY_KEY, display);
    } catch {
      // Préférence non gardée : sans gravité
    }
  }

  protected num(n: number): string {
    return formatNumber(n);
  }

  /** Fenêtre « Nouvelle catégorie » */
  protected readonly creating = signal(false);
}
