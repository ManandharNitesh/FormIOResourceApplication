import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { filter, mergeMap, Subject, takeUntil, tap } from 'rxjs';
import { FormioComponent } from '@formio/angular';
import { AppTranslationService, CultureOption } from './core/services/app-translation.service';

interface FormioDemoConfig {
  taskId: number;
  formName: string;
  formioFormUrl: string;
}

type InfoDrawerMode = 'issue' | 'readme' | null;

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  @ViewChild('formioComponent') formioComponent?: FormioComponent;

  private readonly _unsubscribeAll = new Subject<void>();
  private languageChangeListenerRegistered = false;

  formConfig: FormioDemoConfig = {
    taskId: 1,
    formName: 'Pre-Screening Form',
    formioFormUrl: 'https://formstest.zenople.com/authoring-zenople/prescreentesting'
  };

  language: EventEmitter<string>[] = [];
  options: { i18n?: Record<string, unknown> } = {};
  selectedLanguage = 'en';
  isLoading = true;
  loadError = '';
  infoDrawerMode: InfoDrawerMode = null;

  constructor(private appTranslationService: AppTranslationService) {}

  ngOnInit(): void {
    this.language[this.formConfig.taskId] = new EventEmitter<string>();

    this.appTranslationService.cultureList
      .pipe(
        filter((culture): culture is CultureOption[] => !!culture?.length),
        mergeMap(culture => {
          const langs = culture.map(x => x.cultureCode.toLowerCase());
          return this.appTranslationService.getAllLocaleData(langs);
        }),
        tap(localeData => {
          this.options = { i18n: localeData };
          this.onLanguageChange();
          this.isLoading = false;
        }),
        takeUntil(this._unsubscribeAll)
      )
      .subscribe({
        error: () => {
          this.isLoading = false;
          this.loadError = 'Unable to load language resources.';
        }
      });

    this.appTranslationService.cultureList.next([{ cultureCode: 'en' }, { cultureCode: 'es' }]);
    this.appTranslationService.changeLanguage(this.selectedLanguage);
  }

  ngOnDestroy(): void {
    this.unregisterFormioLanguageListener();
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }

  onLanguageChange(): void {
    this.appTranslationService.languageChangedEvent()
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(lang => {
        if (lang) {
          this.selectedLanguage = lang;
          this.emitLanguageChange(this.formConfig.taskId, lang);
        }
      });
  }

  emitLanguageChange(index: number, language?: string): void {
    const currentLanguage = language ? language : this.appTranslationService.getCurrentLang();
    if (this.language[index]) {
      this.language[index].emit(currentLanguage);
    }
  }

  switchLanguage(language: 'en' | 'es'): void {
    this.appTranslationService.changeLanguage(language);
  }

  openInfoDrawer(mode: Exclude<InfoDrawerMode, null>): void {
    this.infoDrawerMode = mode;
  }

  closeInfoDrawer(): void {
    this.infoDrawerMode = null;
  }

  get isInfoDrawerOpen(): boolean {
    return this.infoDrawerMode !== null;
  }

  onFormioRender(): void {
    this.emitLanguageChange(this.formConfig.taskId);
    this.registerFormioLanguageListener();
  }

  private registerFormioLanguageListener(): void {
    const formio = this.formioComponent?.formio;
    if (!formio || this.languageChangeListenerRegistered) {
      return;
    }

    // Re-run calculated/validated debug fields right after language switches.
    formio.on('languageChanged', this.forceLanguageDebugRefresh);
    this.languageChangeListenerRegistered = true;
  }

  private unregisterFormioLanguageListener(): void {
    const formio = this.formioComponent?.formio;
    if (!formio || !this.languageChangeListenerRegistered) {
      return;
    }

    formio.off('languageChanged', this.forceLanguageDebugRefresh);
    this.languageChangeListenerRegistered = false;
  }

  private forceLanguageDebugRefresh = (): void => {
    const formio = this.formioComponent?.formio;
    if (!formio) {
      return;
    }

    const currentSubmission = JSON.parse(JSON.stringify(formio.submission || { data: {} }));
    formio.submission = currentSubmission;
    formio.checkValidity();
  }
}
