import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, forkJoin, map, Observable, of } from 'rxjs';

export interface CultureOption {
  cultureCode: string;
}

interface GeneratedResourceResponse {
  resource?: Record<string, string>;
}

@Injectable({
  providedIn: 'root'
})
export class AppTranslationService {
  cultureList = new BehaviorSubject<CultureOption[] | null>(null);
  private _languageChanged = new BehaviorSubject<string | null>(null);
  private currentLang = 'en';
  private generatedResourceApi = 'https://zenoplelatestapi.aqore.com/api/Common/GeneratedResource';

  constructor(private httpClient: HttpClient) {}

  changeLanguage(language: string = 'en'): void {
    this.currentLang = (language || 'en').toLowerCase();
    this._languageChanged.next(this.currentLang);
  }

  languageChangedEvent(): BehaviorSubject<string | null> {
    return this._languageChanged;
  }

  getCurrentLang(): string {
    return this.currentLang;
  }

  getAllLocaleData(languages: string[]): Observable<Record<string, unknown>> {
    const model: Record<string, unknown> = {};
    const requestArray: Observable<GeneratedResourceResponse>[] = [];

    for (const lang of languages) {
      const queryString = JSON.stringify({ lang: lang });
      requestArray.push(
        this.httpClient
          .get<GeneratedResourceResponse>(`${this.generatedResourceApi}?json=${queryString}`)
          .pipe(catchError(() => of({ resource: {} })))
      );
    }

    return forkJoin(requestArray).pipe(
      map(data => {
        for (let i = 0; i < data.length; i++) {
          model[languages[i]] = data[i].resource || {};
        }

        return model;
      })
    );
  }
}
