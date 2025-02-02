export class Base64 {

    static encodeBase64(input: any): any {
        return btoa(unescape(encodeURIComponent(input)));
    }

    static decodeBase64(input: any): any {
        return decodeURIComponent(escape(atob(input)));
    }
}
