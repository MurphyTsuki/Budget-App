import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

import { addDaysISO, isoToFr, parseFrDate, todayISO } from '../../utils';
import { DateFieldComponent } from '../date-field/date-field';

export type DateChoice = 'today' | 'yesterday' | 'other';

/** Date ISO choisie (null si « Autre date » est invalide) */
export function dateOfChoice(choice: DateChoice, other: string): string | null {
  if (choice === 'today') return todayISO();
  if (choice === 'yesterday') return addDaysISO(todayISO(), -1);
  return parseFrDate(other.trim());
}

/** Pastille et texte d'« Autre date » qui correspondent à une date déjà saisie */
export function choiceOfDate(iso: string): { choice: DateChoice; other: string } {
  const today = todayISO();
  const choice = iso === today ? 'today' : iso === addDaysISO(today, -1) ? 'yesterday' : 'other';
  return { choice, other: isoToFr(iso) };
}

/**
 * Date en raccourcis : Aujourd'hui, Hier, ou Autre date (avec le calendrier).
 *
 * Utilisation : <app-date-choice inputId="expense-date" [(choice)]="dateChoice" [(other)]="otherDate" />
 * puis dateOfChoice(dateChoice(), otherDate()) pour obtenir la date ISO.
 */
@Component({
  selector: 'app-date-choice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DateFieldComponent],
  template: `
    <div class="chips" role="group" aria-label="Date">
      @for (o of options; track o.id) {
        <button type="button" class="chip" [attr.aria-pressed]="choice() === o.id" (click)="choice.set(o.id)">
          {{ o.label }}
        </button>
      }
    </div>
    @if (choice() === 'other') {
      <app-date-field [inputId]="inputId()" [(value)]="other" />
    }
  `,
  host: { class: 'date-choice' },
})
export class DateChoiceComponent {
  readonly choice = model<DateChoice>('today');
  /** Texte de la date quand « Autre date » est choisi (JJ/MM/AAAA) */
  readonly other = model('');
  readonly inputId = input('date');

  protected readonly options: { id: DateChoice; label: string }[] = [
    { id: 'today', label: "Aujourd'hui" },
    { id: 'yesterday', label: 'Hier' },
    { id: 'other', label: 'Autre date' },
  ];
}
