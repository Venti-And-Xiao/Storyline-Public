import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private static apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) {
    }

    static getApiUrl() {
        return this.apiUrl;
    }

    static isProduction() {
        return environment.production;
    }
}
