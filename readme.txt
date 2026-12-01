FormIoLanguageSwitch - Reproduction Setup Guide
==============================================

Purpose
-------
This application is built solely to reproduce Form.io language-switch behavior for investigation.
It is not intended for any other purpose.


Tech Stack / Versions
---------------------
- Angular CLI: 20.3.18
- Angular core/common/compiler/forms/platform-browser/router: 20.3.18
- @formio/angular: 11.0.0
- @formio/js: 5.7.1
- @angular/elements, @angular/animations: 20.3.18 (required by @formio/angular 11)
- ngx-bootstrap: 20.0.2 (required by @formio/angular 11)
- RxJS: ~7.8.0
- TypeScript: ~5.9.2


Prerequisites
-------------
1. Node.js 20 LTS (or newer, compatible with Angular 20)
2. npm
3. Internet access to:
   - Form URL:
     https://formstest.zenople.com/authoring-zenople/prescreentest
   - Language resource API:
     https://zenoplelatestapi.aqore.com/api/Common/GeneratedResource


Local Setup
-----------
1. Open terminal in project folder:

2. Install dependencies:
   npm install --legacy-peer-deps

3. Run application:
   npm start

4. Open browser:
   http://localhost:4200


How to Observe the Repro
------------------------
1. Click English and Spanish language buttons.
2. Observe rendered Form.io form behavior.
3. Use "Current Issue Brief" button for issue summary.
4. Use "Project Readme" button for in-app setup/context details.


Optional Commands
-----------------
- Production build:
  npm run build

- Run on another port if 4200 is busy:
  npm start -- --port 4300
  Note: the language resource API only allows CORS requests from http://localhost:4200.
  On any other port the browser blocks the response and the form falls back to empty translations.

