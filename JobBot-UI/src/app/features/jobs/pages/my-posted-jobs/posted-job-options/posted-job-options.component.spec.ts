import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { PostedJobOptionsComponent } from './posted-job-options.component';

describe('PostedJobOptionsComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PostedJobOptionsComponent, TranslateModule.forRoot()],
    });
  });

  it('opens and closes the options menu', () => {
    const menu = new PostedJobOptionsComponent();
    menu.toggleJobOptions();
    expect(menu.isJobOptionsOpen).toBeTrue();
    menu.toggleJobOptions();
    expect(menu.isJobOptionsOpen).toBeFalse();
  });

  it('emits only the clicked action', () => {
    const fixture = TestBed.createComponent(PostedJobOptionsComponent);
    fixture.componentRef.setInput('canEdit', true);
    const edit = spyOn(fixture.componentInstance.edit, 'emit');
    const remove = spyOn(fixture.componentInstance.remove, 'emit');
    fixture.detectChanges();
    const [toggle, editLink, deleteLink] =
      fixture.nativeElement.querySelectorAll('a');
    toggle.click();
    editLink.click();
    expect(edit).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();
    toggle.click();
    deleteLink.click();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(edit).toHaveBeenCalledTimes(1);
  });
});
