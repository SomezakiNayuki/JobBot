import { TestBed } from '@angular/core/testing';
import { PromptComponent } from './prompt.component';

describe('PromptComponent', () => {
  it('shows the supplied message', () => {
    const fixture = TestBed.createComponent(PromptComponent);
    fixture.componentRef.setInput('prompt', 'Please sign in.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent.trim()).toBe('Please sign in.');
  });

  it('falls back to Warning when no message is supplied', () => {
    const fixture = TestBed.createComponent(PromptComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent.trim()).toBe('Warning');
  });
});
