import { Component, inject, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { DocumentList } from '../documents/document-list';
import { documentKinds, type DocumentKind } from '../service/documents';

@Component({
    selector: 'app-document-list-page',
    imports: [DocumentList],
    template: '<div class="card"><app-document-list [kind]="kind" [inTrash]="trash" /></div>'
})
export class DocumentListPage implements OnInit {
    private readonly route = inject(ActivatedRoute).snapshot.data;
    private readonly title = inject(Title);
    readonly kind: DocumentKind = this.route['kind'];
    readonly trash = this.route['trash'] === true;

    ngOnInit() {
        this.title.setTitle(documentKinds[this.kind].label + (this.trash ? '废纸篓' : '列表') + ' | Storyline');
    }
}
