import { Component } from '@angular/core';

@Component({
    selector: 'app-help-login',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">登录本站</div>
            <p class="text-lg">在对应的地方输入相关的内容，然后就可以实现登录了</p>
            <p class="text-lg">
                当然，你有可能会遇到这样一种情况——在一些界面之间循环。<br />
                遇到这种情况，你可以直接输入"localhost:4200/portal"，然后就可以回到门户页了.</p>
        </div>
    `
})
export class loginHelpPage {
}
