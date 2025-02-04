import { AfterViewInit, Component } from '@angular/core';

@Component({
    selector: 'app-portal',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">Empty Page</div>
            <p>Use this page to start from scratch and place your custom content.</p>
        </div>`
})
export class Portal implements AfterViewInit {

    ngAfterViewInit(): void {
        let cookies = document.cookie.split(';');
        let cookieMap = new Map<string, string>();
        cookies.forEach(cookie => {
            let [key, value] = cookie.split('=');
            if (key && value) {
                cookieMap.set(key.trim(), value.trim());
            }
        });
        if (cookieMap.has('token')) {
            fetch('http://127.0.0.1:5000/api/user/verifyLogin', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                console.log(data);
                if (data.status === 'success') {
                    console.log('Login success');
                } else {
                    console.log('Login failed');
                    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                    window.location.href = '/login';
                }
            }).catch(error => {
                console.error('Error:', error);
            });
        }
    }
}
