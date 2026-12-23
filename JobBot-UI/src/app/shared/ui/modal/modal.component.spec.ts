import { fakeAsync, tick, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  describe('show', () => {
    it('mounts the modal before starting its fade-in', fakeAsync(() => {
      const modal = new ModalComponent();

      modal.show();
      expect(modal.display).toBeTrue();
      expect(modal.visible).toBeFalse();

      tick(16);
      expect(modal.visible).toBeTrue();
    }));
  });

  describe('close', () => {
    it('waits for the overlay transition before removing the content', () => {
      const fixture = TestBed.createComponent(ModalComponent);
      const modal = fixture.componentInstance;
      const closed = spyOn(modal.closeEvent, 'emit');
      modal.display = true;
      modal.visible = true;
      fixture.detectChanges();

      modal.close();
      expect(modal.visible).toBeFalse();
      expect(closed).not.toHaveBeenCalled();

      const overlay = fixture.nativeElement.querySelector('.jb-modal-overlay');
      overlay.dispatchEvent(new TransitionEvent('transitionend'));
      expect(modal.display).toBeFalse();
      expect(closed).toHaveBeenCalledTimes(1);
    });

    it('ignores a transition that bubbles up from a child', () => {
      const fixture = TestBed.createComponent(ModalComponent);
      fixture.componentInstance.display = true;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      button.dispatchEvent(
        new TransitionEvent('transitionend', { bubbles: true })
      );

      expect(fixture.componentInstance.display).toBeTrue();
    });

    it('keeps a busy modal open when the close button is disabled', () => {
      const fixture = TestBed.createComponent(ModalComponent);
      const modal = fixture.componentInstance;
      modal.display = true;
      modal.visible = true;
      modal.closeDisabled = true;
      fixture.detectChanges();

      fixture.nativeElement.querySelector('button').click();

      expect(modal.visible).toBeTrue();
    });
  });
});
