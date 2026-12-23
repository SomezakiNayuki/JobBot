import { TestBed } from '@angular/core/testing';
import { AvatarComponent } from './avatar.component';

describe('AvatarComponent', () => {
  it('keeps a supplied image URL', () => {
    const avatar = new AvatarComponent();
    avatar.imageSrc = 'profile.jpg';

    avatar.ngOnInit();

    expect(avatar.imageSrc).toBe('profile.jpg');
  });

  it('provides a fallback when both inputs are missing', () => {
    const avatar = new AvatarComponent();

    avatar.ngOnInit();

    expect(avatar.imageSrc).toBeTruthy();
  });

  it('renders initials instead of an image when text is supplied', () => {
    const fixture = TestBed.createComponent(AvatarComponent);
    fixture.componentRef.setInput('text', 'AB');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent.trim()).toBe('AB');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
  });
});
