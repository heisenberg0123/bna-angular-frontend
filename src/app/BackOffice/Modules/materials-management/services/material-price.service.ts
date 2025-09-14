import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject, forkJoin } from 'rxjs';
import { map, catchError, tap, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MaterialPriceService {
  private apiKey = '8075ac66921d4a39862e491448b00238'; // Replace with your Twelve Data API key
  private baseUrl = 'https://api.twelvedata.com';
  private exchangeRateApiKey = '20d997f5478aad667ac66cf9'; // From exchangerate-api.com
  private exchangeRateUrl = 'https://v6.exchangerate-api.com/v6/';
  private newsApiKey = '7c72b6ff2ad4470eb65efcd65086dfd0'; // Replace with your NewsAPI key
  private newsApiUrl = 'https://newsapi.org/v2/everything';

  // Mapping materials to Twelve Data symbols
  private generalMaterials = [
    { name: 'Ink Cartridge', symbol: 'CL' }, // Crude Oil (NYMEX)
    { name: 'ATM Part', symbol: 'ALUMINUM' }, // LME Aluminum Futures (verify availability)
    { name: 'Security Lock', symbol: 'XAGUSD' }, // Silver in USD
    { name: 'Office Chair', symbol: 'CL' }, // Crude Oil
    { name: 'Paper', symbol: 'WOOD' }, // Wood spot price
    { name: 'Cash Register Roll', symbol: 'WOOD' } // Wood spot price
  ];
  private generalPricesSubject = new BehaviorSubject<{ name: string; price: number }[]>([]);
  generalPrices$ = this.generalPricesSubject.asObservable();

  private supplierNewsSubject = new BehaviorSubject<{ title: string; description: string; url: string }[]>([]);
  supplierNews$ = this.supplierNewsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeGeneralPrices();
    this.initializeSupplierNews();
  }

  private initializeSupplierNews() {
    const keywords = ['supplier', 'office supply market', 'atm parts', 'tech equipment', 'office chair'];
    const requests = keywords.map(keyword => this.getSupplierNewsByKeyword(keyword));

    forkJoin(requests).pipe(
      tap(results => {
        const allArticles = results.flat();
        console.log('All news articles:', allArticles);
        const currentNews = this.supplierNewsSubject.value;
        const uniqueArticles = allArticles.filter(article =>
          !currentNews.some(n => n.title === article.title)
        );
        if (uniqueArticles.length > 0) {
          this.supplierNewsSubject.next([...currentNews, ...uniqueArticles]);
        }
      }),
      catchError(error => {
        console.error('Error initializing supplier news:', error);
        return of([]);
      })
    ).subscribe(() => {
      console.log('All supplier news initialized:', this.supplierNewsSubject.value);
    });
  }

  getSupplierNews(): Observable<{ title: string; description: string; url: string }[]> {
    return this.supplierNewsSubject.asObservable();
  }

  getSupplierNewsByKeyword(keyword: string): Observable<{ title: string; description: string; url: string }[]> {
    const url = `${this.newsApiUrl}?q=${encodeURIComponent(keyword)}&apiKey=${this.newsApiKey}&language=en`;
    console.log(`Fetching news from: ${url}`);
    return this.http.get<any>(url).pipe(
      tap(response => console.log(`Raw NewsAPI response for ${keyword}:`, response)),
      map(response => {
        if (!response || !response.articles || !response.articles.length) {
          console.error(`No news data for ${keyword}:`, response);
          return [];
        }
        return response.articles.map((article: any) => ({
          title: article.title || 'No Title',
          description: article.description || 'No Description',
          url: article.url || '#'
        })).slice(0, 5); // Limit to 5 articles
      }),
      catchError(error => {
        console.error('NewsAPI error:', error);
        return of([]);
      })
    );
  }

  private initializeGeneralPrices() {
    const promises = this.generalMaterials.map(material =>
      this.getMaterialPrice(material.symbol).pipe(
        tap(price => {
          console.log(`Price for ${material.name} (${material.symbol}):`, price);
          const index = this.generalMaterials.findIndex(m => m.name === material.name);
          if (index !== -1) {
            const updatedPrices = [...this.generalPricesSubject.value];
            updatedPrices[index] = { name: material.name, price: price || 0 };
            this.generalPricesSubject.next(updatedPrices);
          }
        }),
        catchError(error => {
          console.error(`Error fetching price for ${material.name} (${material.symbol}):`, error);
          return of(0);
        })
      ).toPromise()
    );

    Promise.all(promises).then(() => {
      console.log('All prices initialized:', this.generalPricesSubject.value);
    });
  }

  getGeneralMaterialPrices(): Observable<{ name: string; price: number }[]> {
    return this.generalPricesSubject.asObservable();
  }

  getMaterialPrice(symbol: string): Observable<number> {
    const url = `${this.baseUrl}/price?symbol=${symbol}&apikey=${this.apiKey}`;
    return this.http.get<any>(url).pipe(
      tap(response => console.log(`Raw API response for ${symbol}:`, response)),
      switchMap(response => {
        if (response.error) {
          console.error(`API error for ${symbol}:`, response.error);
          return of(0);
        }
        const price = parseFloat(response.price) || 0;
        if (isNaN(price)) {
          console.warn(`Invalid price for ${symbol}, using 0`);
          return of(0);
        }
        console.log(`Extracted price for ${symbol}:`, price);
        return this.convertToTND(price);
      }),
      catchError(error => {
        console.error('API Error for ' + symbol + ':', error);
        return of(0);
      })
    );
  }

  private convertToTND(price: number): Observable<number> {
    const url = `${this.exchangeRateUrl}${this.exchangeRateApiKey}/latest/USD`;
    return this.http.get<any>(url).pipe(
      tap(response => console.log('Exchange rate response:', response)),
      map(response => {
        const tndRate = response.conversion_rates.TND || 1;
        const convertedPrice = price * tndRate;
        console.log(`Converted ${price} USD to ${convertedPrice} TND`);
        return convertedPrice;
      }),
      catchError(error => {
        console.error('Exchange rate error:', error);
        return of(price); // Fallback to original price
      })
    );
  }
}
