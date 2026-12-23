import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { JobsFilterComponent } from './jobs-filter.component';

describe('JobsFilterComponent', () => {
  let filter: JobsFilterComponent;

  beforeEach(() => {
    filter = new JobsFilterComponent();
  });

  describe('apply', () => {
    it('commits just the selected panel and closes it', () => {
      const emit = spyOn(filter.filtersChange, 'emit');
      filter.opened.pay = true;
      filter.draft = { minPay: 0, maxPay: 100, location: 'Perth' };
      filter.apply('pay');
      expect(emit).toHaveBeenCalledOnceWith({ minPay: 0, maxPay: 100 });
      expect(filter.opened.pay).toBeFalse();
    });

    it('keeps another panel open with its unconfirmed changes', () => {
      filter.opened.location = true;
      filter.draft.location = 'Perth';
      filter.apply('time');
      expect(filter.opened.location).toBeTrue();
      expect(filter.draft.location).toBe('Perth');
    });
  });

  describe('clear', () => {
    it('removes just the chosen filter', () => {
      filter.draft = { location: 'Sydney', from: '2027-06-01' };
      filter.apply('location');
      filter.apply('time');
      const emit = spyOn(filter.filtersChange, 'emit');
      filter.clear('time');
      expect(emit).toHaveBeenCalledOnceWith({
        location: 'Sydney',
        from: undefined,
        to: undefined,
      });
    });

    it('leaves a different draft alone when clearing an empty panel', () => {
      filter.draft.minPay = 50;
      filter.clear('location');
      expect(filter.draft.minPay).toBe(50);
    });
  });

  describe('cancel', () => {
    it('restores the previous value without emitting a change', () => {
      filter.draft.location = 'Sydney';
      filter.apply('location');
      const emit = spyOn(filter.filtersChange, 'emit');
      filter.draft.location = 'Perth';
      filter.cancel('location');
      expect(filter.draft.location).toBe('Sydney');
      expect(emit).not.toHaveBeenCalled();
    });

    it('discards the first edit when no filter has been applied', () => {
      filter.draft.to = '2027-06-01';
      filter.cancel('time');
      expect(filter.draft.to).toBeUndefined();
    });
  });

  it('keeps the panel closed after a confirm button click', () => {
    TestBed.configureTestingModule({
      imports: [JobsFilterComponent, TranslateModule.forRoot()],
    });
    const fixture = TestBed.createComponent(JobsFilterComponent);
    fixture.detectChanges();
    const panel: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.jobs-filter-button'
    );
    panel.click();
    fixture.detectChanges();
    panel.querySelector('button').click();
    fixture.detectChanges();
    expect(panel.style.height).toBe('80px');
  });
});
