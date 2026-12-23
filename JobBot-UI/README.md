# JobBotUI

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 16.2.12.

# Introduction

This project is the JobBot frontend server, please see details of JobBot frontend at: https://dizzybot.atlassian.net/l/cp/q8NB1BV5.

# Requirement

This project bases on Angular 16.2.12. It also requires Node.js installed. Optionally, you can also install yarn.

# Boostrap

This project bases on bootstrap 5.1.3 CSS.
See https://getbootstrap.com/ for bootstrap documentation.

As the dependency of bootstrap, this project also depends on popper.js and jquery.

# Contribution

Before you start contribution, make sure you have read:

- Terms and Conditions (confirmation needed): https://dizzybot.atlassian.net/l/cp/NDZ31pqP
- Jira github integration guide: https://dizzybot.atlassian.net/l/cp/KdbB5B1T
- JobBot code style guide: https://dizzybot.atlassian.net/wiki/x/DQAP

## UI structure

The app uses standalone Angular components. Each component imports the controls it renders. `AppModule` configures routing, translation, HTTP and NgRx.

| Directory under `src/app` | Responsibility |
| --- | --- |
| `layout/` | Navigation, sidebar and the main router outlet |
| `shared/ui/` | Generic controls, forms, avatars, prompts and modals |
| `features/auth/` | Login, registration, account requests and user state |
| `features/jobs/pages/` | Dashboard, current jobs and posted jobs |
| `features/jobs/components/` | Reusable cards, summaries, lists, filters, galleries and forms |
| `features/jobs/dialogs/` | Viewing jobs, accepting work, changing status and editing |
| `features/jobs/data-access/` and `features/jobs/store/` | Job requests, image transfers and NgRx state |

### Reusing a job card

Import `JobCardComponent` in the consuming component. Its `open` event lets the page choose what happens on click. A page that needs a details dialog can share one instance across the list.

```html
<jb-job-card
  *ngFor="let job of jobs"
  [job]="job"
  (open)="details.show(job)"
></jb-job-card>
<jb-job-details-dialog #details statusMode="readonly"></jb-job-details-dialog>
```

For text alone, use `jb-job-summary`. To create or edit a job, use `JobEditorDialogComponent` and call `show()` or `show(job)`. The form can also be embedded directly through `jb-job-form`, which emits a typed draft on `save`.

## Development server

Run `npm install` or `yarn install`(if yarn installed) to install all dependencies before starting.

Run `ng serve` or `yarn start`(if yarn installed) for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Linting

Run `yarn lint` to auto lint all files.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

# Knowledge space

- Developer frontend knowledge space: https://dizzybot.atlassian.net/wiki/x/AQDTAQ.
- Please refer to following confluence space for more JobBot knowledge: https://dizzybot.atlassian.net/l/cp/yd4zPvqe.
