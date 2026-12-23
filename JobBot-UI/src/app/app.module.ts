import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { MainPageComponent } from 'src/app/layout/main-page/main-page.component';

// ngx-bootstrap dependencies
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';

// NgRx store dependencies
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';

import { JobEffects } from 'src/app/features/jobs/store/job.effects';
import { reducers } from 'src/app/store/reducers';

// i18n
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';

import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

// AoT requires an exported function for factories
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, '../assets/i18n/locale/', '.json');
}

@NgModule({
  declarations: [AppComponent],
  imports: [
    MainPageComponent,
    AppRoutingModule,
    BrowserModule,
    HttpClientModule,

    // ngx-bootstrap dependencies
    BrowserAnimationsModule,
    BsDatepickerModule.forRoot(),
    TimepickerModule.forRoot(),

    // NgRx store dependencies
    EffectsModule.forRoot([JobEffects]),
    StoreModule.forRoot(reducers),
    StoreDevtoolsModule.instrument(),

    // i18n
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient],
      },
    }),
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
