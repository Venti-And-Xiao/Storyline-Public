import { Component, HostListener, OnInit } from '@angular/core';
import { InputText } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { ButtonDirective } from 'primeng/button';

@Component({
    selector: 'app-add-inspiration',
    standalone: true,
    imports: [
        InputText,
        InputTextarea,
        ButtonDirective
    ],
    template: `
        <div class="card">
            <div class="mb-4">
                <div class="font-semibold text-xl">添加灵感</div>
            </div>
            <div class="flex flex-col gap-4">
                <input pInputText type="text" class="w-10/12" placeholder="标题" />
                <textarea pInputTextarea type="text" class="w-10/12" style="height: 40vw" placeholder="内容"
                          id="contect"></textarea>
            </div>
            <div class="flex gap-4 mt-4">
                <button pButton type="button" label="添加" severity="success" (click)="addInspiration()"></button>
            </div>
        </div>
    `
})
export class AddInspiration implements OnInit {
    ngOnInit(): void {
        const windowHeight = window.innerHeight;
        document.getElementById('contect').style.height = windowHeight * 0.6 + 'px';
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        const windowHeight = window.innerHeight;
        document.getElementById('contect').style.height = windowHeight * 0.6 + 'px';
    }

    addInspiration() {

    }
}
