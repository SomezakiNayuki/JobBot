import { TranslateService } from '@ngx-translate/core';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('selects English and uses it as the translation fallback', () => {
    const translate = jasmine.createSpyObj<TranslateService>(
      'TranslateService',
      ['setDefaultLang', 'use']
    );
    const app = new AppComponent(translate);
    expect(translate.use).not.toHaveBeenCalled();
    app.ngOnInit();
    expect(translate.setDefaultLang).toHaveBeenCalledOnceWith('en');
    expect(translate.use).toHaveBeenCalledOnceWith('en');
  });
});
