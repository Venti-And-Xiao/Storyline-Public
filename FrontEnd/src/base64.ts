export class Base64 {

    static encodeBase64(input: any): any {
        return btoa(unescape(encodeURIComponent(input)));
    }

    static decodeBase64(input: any): any {
        try {
            return decodeURIComponent(escape(atob(input)));
        } catch (e) {
            return input;
        }
    }
}
