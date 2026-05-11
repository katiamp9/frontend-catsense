import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-actuator-toggle',
  template: `
    <article class="rounded-3xl border border-slate-200 bg-slate-50/80 p-6" [class.opacity-60]="disabled()">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="text-base font-extrabold text-slate-700">{{ title() }}</h3>
        <i [class]="iconClass()"></i>
      </div>
      <div class="flex gap-3">
        <button
          type="button"
          class="w-full rounded-full px-4 py-2 text-xs font-black uppercase tracking-[0.15em] transition disabled:cursor-not-allowed"
          [disabled]="disabled()"
          [class.bg-[#6B4F14]]="isOn()"
          [class.text-white]="isOn()"
          [class.bg-white]="!isOn()"
          [class.border]="!isOn()"
          [class.border-slate-200]="!isOn()"
          [class.opacity-70]="disabled()"
          (click)="changeState(true)"
        >
          {{ onLabel() }}
        </button>
        <button
          type="button"
          class="w-full rounded-full px-4 py-2 text-xs font-black uppercase tracking-[0.15em] transition disabled:cursor-not-allowed"
          [disabled]="disabled()"
          [class.bg-[#6B4F14]]="!isOn()"
          [class.text-white]="!isOn()"
          [class.bg-white]="isOn()"
          [class.border]="isOn()"
          [class.border-slate-200]="isOn()"
          [class.text-slate-600]="isOn()"
          [class.opacity-70]="disabled()"
          (click)="changeState(false)"
        >
          {{ offLabel() }}
        </button>
      </div>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActuatorToggleComponent {
  readonly title = input.required<string>();
  readonly iconClass = input.required<string>();
  readonly isOn = input.required<boolean>();
  readonly disabled = input(false);
  readonly onLabel = input<string>('ON');
  readonly offLabel = input<string>('OFF');

  readonly stateChange = output<boolean>();

  changeState(value: boolean): void {
    if (this.disabled()) {
      return;
    }

    this.stateChange.emit(value);
  }
}
