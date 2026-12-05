import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BudgetStore } from '../../budget-store';
import { IconComponent } from '../../components/icon/icon';
import { OpRowComponent } from '../../components/op-row/op-row';
import { OpSheetComponent, SheetKind } from '../../components/op-sheet/op-sheet';
import { MoneyPipe } from '../../pipes';

/** Nombre d'opérations affichées sous le solde */
const RECENT = 15;

/**
 * Espèces : seulement l'argent liquide que j'ai sur moi.
 * Elles se remplissent toutes seules avec les retraits (banque et MVola). Adresse : #/comptes/especes
 */
@Component({
  selector: 'app-cash',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cash.html',
  imports: [RouterLink, IconComponent, OpRowComponent, OpSheetComponent, MoneyPipe],
})
export class CashComponent {
  protected readonly store = inject(BudgetStore);
  protected readonly sheet = signal<SheetKind | null>(null);
  /** Dépenses en espèces, retraits, dépôts MVola et espèces ajoutées, les plus récents d'abord */
  protected readonly recent = computed(() => this.store.operationsOf('cash').slice(0, RECENT));
}
