import { Component, OnInit } from '@angular/core';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from 'primeng/accordion';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-copyright-page',
    standalone: true,
    imports: [
        Accordion,
        AccordionContent,
        AccordionHeader,
        AccordionPanel
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">特别声明</div>
            <p>Storyline，又名“基于flask的影视故事线设计系统”、“基于flask影视故事线设计系统”，由“基于flask的影视故事线设计系统”团队独立开发。
                <br />
                Storyline 产品的所有权和运营权归“基于flask的影视故事线设计系统”团队所有。
            </p>
            <p>
                Storyline 的原创代码采用
                <a href="licenses/GPL-3.0-only.txt" download>GPL-3.0-only（下载许可全文）</a>，可在
                <a href="https://github.com/Venti-And-Xiao/Storyline-Public" target="_blank" rel="noopener noreferrer">GitHub 查看源码</a>。
                第三方代码和资源仍遵循各自的许可。
            </p>
        </div>
        <div class="card">
            <div class="font-semibold text-xl mb-4">免责声明</div>
            <p>下面列出了 Storyline 产品部分可能包含的第三方软件的归属声明：</p>
            <p-accordion>
                <p-accordion-panel value="0">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        Sakai-ng &nbsp; (19.0.0)，又名SAKAI
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2018-2022 PrimeTek
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy of this
                            software and associated documentation files (the "Software"), to deal in the Software
                            without restriction, including without limitation the rights to use, copy, modify, merge,
                            publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
                            to whom the Software is furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all copies or
                            substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
                            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
                            PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
                            FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
                            OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
                            DEALINGS IN THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="1">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        Flask &nbsp; (3.1.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            Copyright 2010 Pallets
                            <br>
                            <br>
                            Redistribution and use in source and binary forms, with or without
                            modification, are permitted provided that the following conditions are
                            met:
                            <br>
                            <br>
                            1. Redistributions of source code must retain the above copyright
                            notice, this list of conditions and the following disclaimer.
                            <br>
                            <br>
                            2. Redistributions in binary form must reproduce the above copyright
                            notice, this list of conditions and the following disclaimer in the
                            documentation and/or other materials provided with the distribution.
                            <br>
                            <br>
                            3. Neither the name of the copyright holder nor the names of its
                            contributors may be used to endorse or promote products derived from
                            this software without specific prior written permission.
                            <br>
                            <br>
                            THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
                            "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
                            LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A
                            PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
                            HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
                            SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED
                            TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR
                            PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF
                            LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
                            NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
                            SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="2">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular-devkit/build-angular &nbsp; (19.0.6)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="3">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/animations &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="4">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/common &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="5">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/compiler &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="6">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/core &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="7">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/forms &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="8">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/platform-browser &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="9">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/platform-browser-dynamic &nbsp; (19.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="10">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;angular/router &nbsp; (19.0.5)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2010-2025 Google LLC. https://angular.dev/license
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="11">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        &#64;primeng/themes &nbsp; (19.0.5)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            PRIMENG LICENSES
                            <br>
                            <br>
                            PRIMENG COMMUNITY VERSIONS LICENSE
                            <br>
                            <br>
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2016-2025 PrimeTek
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy of this
                            software and associated documentation files (the "Software"), to deal in the Software
                            without restriction, including without limitation the rights to use, copy, modify, merge,
                            publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
                            to whom the Software is furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all copies or
                            substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
                            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
                            PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
                            FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
                            OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
                            DEALINGS IN THE SOFTWARE.
                            <br>
                            <br>
                            PRIMENG LTS VERSIONS LICENSE (Versions with -lts suffix)
                            THIS LICENSE AGREEMENT (THIS “CLA”) CONTAINS THE TERMS AND CONDITIONS FOR YOUR USE OF
                            “PRIMENG LONG TERM SUPPORT”, A SUITE OF Angular Components (THE “Software”). THIS CLA IS A
                            BINDING AGREEMENT BETWEEN YOU (“Licensee”) AND PrimeTek Bilişim. (“Licensor“); HOWEVER, IF
                            YOU ARE ACTING AS AN AGENT FOR ANOTHER, SUCH AS ON BEHALF OF YOUR EMPLOYER, THEN “YOU” MEANS
                            THE OTHER PERSON. BY INSTALLING, COPYING, USING OR OTHERWISE ACCESSING THE SOFTWARE, YOU
                            AGREE TO BE BOUND BY THESE TERMS AND CONDITIONS.
                            <br>
                            <br>
                            The term “Software” includes all source and object code, in whole and/or part; all printed
                            materials; “online” or electronic documentation; data, data engines, images; updates and
                            upgrades; and anything provided for use with or in conjunction with the Software.
                            <br>
                            <br>
                            Summary
                            Can be used on unlimited sites and servers
                            Source-code cannot be resold or distributed
                            Commercial use allowed
                            Can modify source-code but cannot distribute modifications (derivative works)
                            Terms and Conditions
                            License Grant: Licensor hereby grants Licensee a Personal, Non-assignable and
                            non-transferable, Commercial, Royalty free, Including the rights to create but not
                            distribute derivative works, Non-exclusive license identified with a unique key stated in
                            section 3, all with accordance with the terms set forth and other legal restrictions set
                            forth in 3rd party software used while running Software.
                            <br>
                            <br>
                            Limited: Licensee may use Software for the purpose of:
                            <br>
                            <br>
                            Running Software on Licensee’s Website[s] and Server[s];
                            Allowing 3rd Parties to run Software on Licensee’s Website[s] and Server[s];
                            Publishing Software’s output to Licensee and 3rd Parties;
                            Distribute verbatim copies of Software’s output (including compiled binaries);
                            Modify Software to suit Licensee’s needs and specifications.
                            Non Assignable and Non-Transferable: Licensee may not assign or transfer his rights and
                            duties under this license.
                            <br>
                            <br>
                            Commercial, Royalty Free: Licensee may use Software for any purpose, including
                            paid-services, without any royalties
                            <br>
                            <br>
                            Including the Right to Create Derivative Works: Licensee may create derivative works based
                            on Software, including amending Software’s source code, modifying it, integrating it into a
                            larger work or removing portions of Software, as long as no distribution of the derivative
                            works is made
                            <br>
                            <br>
                            Term & Termination: The Term of this license shall be until terminated. Licensor may
                            terminate this Agreement, including Licensee’s license in the case where Licensee :
                            <br>
                            <br>
                            became insolvent or otherwise entered into any liquidation process; or
                            exported The Software to any jurisdiction where licensor may not enforce his rights under
                            this agreements in; or
                            Licensee was in breach of any of this license's terms and conditions and such breach was not
                            cured, immediately upon notification; or
                            Licensee in breach of any of the terms of clause 2 to this license; or
                            Licensee otherwise entered into any arrangement which caused Licensor to be unable to
                            enforce his rights under this License.
                            Payment: In consideration of the License granted under clause 2, Licensee shall pay Licensor
                            a fee, via credit card or any other mean which Licensor may deem adequate. Failure to
                            perform payment shall construe as material breach of this Agreement. Transaction id of the
                            payment is the unique license key granted to Licensee.
                            <br>
                            <br>
                            Upgrades, Updates and Fixes: .
                            <br>
                            <br>
                            Fix: for the purpose of this license, a fix shall be a minor amendment in The Software,
                            intended to remove bugs or alter minor features which impair the The Software's
                            functionality. A fix shall be marked as a new sub-sub-version number. For example, should
                            Licensee purchase Software under version 1.1.1, an upgrade shall commence under number
                            1.1.2.
                            Support: Software is provided under an AS-IS basis and without any support, updates or
                            maintenance. Nothing in this Agreement shall require Licensor to provide Licensee with
                            support or fixes to any bug, failure, mis-performance or other defect in The Software.
                            <br>
                            <br>
                            Liability: To the extent permitted under Law, The Software is provided under an AS-IS basis.
                            Licensor shall never, and without any limit, be liable for any damage, cost, expense or any
                            other payment incurred by Licesee as a result of Software’s actions, failure, bugs and/or
                            any other interaction between The Software and Licesee’s end-equipment, computers, other
                            software or any 3rd party, end-equipment, computer or services. Moreover, Licensor shall
                            never be liable for any defect in source code written by Licensee when relying on The
                            Software or using The Software’s source code.
                            <br>
                            <br>
                            Warranty:
                            <br>
                            <br>
                            Intellectual Property: Licensor hereby warrants that The Software does not violate or
                            infringe any 3rd party claims in regards to intellectual property, patents and/or trademarks
                            and that to the best of its knowledge no legal action has been taken against it for any
                            infringement or violation of any 3rd party intellectual property rights.
                            No-Warranty: The Software is provided without any warranty; Licensor hereby disclaims any
                            warranty that The Software shall be error free, without defects or code which may cause
                            damage to Licensee’s computers or to Licensee, and that Software shall be functional.
                            Licensee shall be solely liable to any damage, defect or loss incurred as a result of
                            operating software and undertake the risks contained in running The Software on License’s
                            Server[s] and Website[s].
                            Prior Inspection: Licensee hereby states that he inspected The Software thoroughly and found
                            it satisfactory and adequate to his needs, that it does not interfere with his regular
                            operation and that it does meet the standards and scope of his computer systems and
                            architecture. Licensee found that The Software interacts with his development, website and
                            server environment and that it does not infringe any of End User License Agreement of any
                            software Licensee may use in performing his services. Licensee hereby waives any claims
                            regarding The Software's incompatibility, performance, results and features, and warrants
                            that he inspected the The Software.
                            No Refunds: Licensee warrants that he inspected The Software according to clause 7(c) and
                            that it is adequate to his needs. Accordingly, as The Software is intangible goods, Licensee
                            shall not be, ever, entitled to any refund, rebate, compensation or restitution for any
                            reason whatsoever, even if The Software contains material flaws.
                            <br>
                            <br>
                            Indemnification: Licensee hereby warrants to hold Licensor harmless and indemnify Licensor
                            for any lawsuit brought against it in regards to Licensee’s use of The Software in means
                            that violate, breach or otherwise circumvent this license, Licensor's intellectual property
                            rights or Licensor's title in The Software. Licensor shall promptly notify Licensee in case
                            of such legal action and request Licensee’s consent prior to any settlement in relation to
                            such lawsuit or claim.
                            <br>
                            <br>
                            Governing Law, Jurisdiction: Licensee hereby agrees not to initiate class-action lawsuits
                            against Licensor in relation to this license and to compensate Licensor for any legal fees,
                            cost or attorney fees should any claim brought by Licensee against Licensor be denied, in
                            part or in full.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="12">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        chart.js &nbsp; (4.4.2)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2014-2024 Chart.js Contributors
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy of this
                            software and associated documentation files (the "Software"), to deal in the Software
                            without restriction, including without limitation the rights to use, copy, modify, merge,
                            publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
                            to whom the Software is furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all copies or
                            substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
                            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
                            PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
                            FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
                            OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
                            DEALINGS IN THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="13">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        primeclt &nbsp; (0.1.5)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            MIT License
                            <br>
                            <br>
                            Copyright (c) 2024 PrimeTek
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="14">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        primeicons &nbsp; (7.0.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            MIT License
                            <br>
                            <br>
                            Copyright (c) 2018-2021 PrimeTek
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="15">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        primeng &nbsp; (19.0.5)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            PRIMENG LICENSES
                            <br>
                            <br>
                            PRIMENG COMMUNITY VERSIONS LICENSE
                            <br>
                            <br>
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2016-2025 PrimeTek
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy of this
                            software and associated documentation files (the "Software"), to deal in the Software
                            without restriction, including without limitation the rights to use, copy, modify, merge,
                            publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
                            to whom the Software is furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all copies or
                            substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
                            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
                            PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
                            FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
                            OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
                            DEALINGS IN THE SOFTWARE.
                            <br>
                            <br>
                            PRIMENG LTS VERSIONS LICENSE (Versions with -lts suffix)
                            THIS LICENSE AGREEMENT (THIS “CLA”) CONTAINS THE TERMS AND CONDITIONS FOR YOUR USE OF
                            “PRIMENG LONG TERM SUPPORT”, A SUITE OF Angular Components (THE “Software”). THIS CLA IS A
                            BINDING AGREEMENT BETWEEN YOU (“Licensee”) AND PrimeTek Bilişim. (“Licensor“); HOWEVER, IF
                            YOU ARE ACTING AS AN AGENT FOR ANOTHER, SUCH AS ON BEHALF OF YOUR EMPLOYER, THEN “YOU” MEANS
                            THE OTHER PERSON. BY INSTALLING, COPYING, USING OR OTHERWISE ACCESSING THE SOFTWARE, YOU
                            AGREE TO BE BOUND BY THESE TERMS AND CONDITIONS.
                            <br>
                            <br>
                            The term “Software” includes all source and object code, in whole and/or part; all printed
                            materials; “online” or electronic documentation; data, data engines, images; updates and
                            upgrades; and anything provided for use with or in conjunction with the Software.
                            <br>
                            <br>
                            Summary
                            Can be used on unlimited sites and servers
                            Source-code cannot be resold or distributed
                            Commercial use allowed
                            Can modify source-code but cannot distribute modifications (derivative works)
                            Terms and Conditions
                            License Grant: Licensor hereby grants Licensee a Personal, Non-assignable and
                            non-transferable, Commercial, Royalty free, Including the rights to create but not
                            distribute derivative works, Non-exclusive license identified with a unique key stated in
                            section 3, all with accordance with the terms set forth and other legal restrictions set
                            forth in 3rd party software used while running Software.
                            <br>
                            <br>
                            Limited: Licensee may use Software for the purpose of:
                            <br>
                            <br>
                            Running Software on Licensee’s Website[s] and Server[s];
                            Allowing 3rd Parties to run Software on Licensee’s Website[s] and Server[s];
                            Publishing Software’s output to Licensee and 3rd Parties;
                            Distribute verbatim copies of Software’s output (including compiled binaries);
                            Modify Software to suit Licensee’s needs and specifications.
                            Non Assignable and Non-Transferable: Licensee may not assign or transfer his rights and
                            duties under this license.
                            <br>
                            <br>
                            Commercial, Royalty Free: Licensee may use Software for any purpose, including
                            paid-services, without any royalties
                            <br>
                            <br>
                            Including the Right to Create Derivative Works: Licensee may create derivative works based
                            on Software, including amending Software’s source code, modifying it, integrating it into a
                            larger work or removing portions of Software, as long as no distribution of the derivative
                            works is made
                            <br>
                            <br>
                            Term & Termination: The Term of this license shall be until terminated. Licensor may
                            terminate this Agreement, including Licensee’s license in the case where Licensee :
                            <br>
                            <br>
                            became insolvent or otherwise entered into any liquidation process; or
                            exported The Software to any jurisdiction where licensor may not enforce his rights under
                            this agreements in; or
                            Licensee was in breach of any of this license's terms and conditions and such breach was not
                            cured, immediately upon notification; or
                            Licensee in breach of any of the terms of clause 2 to this license; or
                            Licensee otherwise entered into any arrangement which caused Licensor to be unable to
                            enforce his rights under this License.
                            Payment: In consideration of the License granted under clause 2, Licensee shall pay Licensor
                            a fee, via credit card or any other mean which Licensor may deem adequate. Failure to
                            perform payment shall construe as material breach of this Agreement. Transaction id of the
                            payment is the unique license key granted to Licensee.
                            <br>
                            <br>
                            Upgrades, Updates and Fixes: .
                            <br>
                            <br>
                            Fix: for the purpose of this license, a fix shall be a minor amendment in The Software,
                            intended to remove bugs or alter minor features which impair the The Software's
                            functionality. A fix shall be marked as a new sub-sub-version number. For example, should
                            Licensee purchase Software under version 1.1.1, an upgrade shall commence under number
                            1.1.2.
                            Support: Software is provided under an AS-IS basis and without any support, updates or
                            maintenance. Nothing in this Agreement shall require Licensor to provide Licensee with
                            support or fixes to any bug, failure, mis-performance or other defect in The Software.
                            <br>
                            <br>
                            Liability: To the extent permitted under Law, The Software is provided under an AS-IS basis.
                            Licensor shall never, and without any limit, be liable for any damage, cost, expense or any
                            other payment incurred by Licesee as a result of Software’s actions, failure, bugs and/or
                            any other interaction between The Software and Licesee’s end-equipment, computers, other
                            software or any 3rd party, end-equipment, computer or services. Moreover, Licensor shall
                            never be liable for any defect in source code written by Licensee when relying on The
                            Software or using The Software’s source code.
                            <br>
                            <br>
                            Warranty:
                            <br>
                            <br>
                            Intellectual Property: Licensor hereby warrants that The Software does not violate or
                            infringe any 3rd party claims in regards to intellectual property, patents and/or trademarks
                            and that to the best of its knowledge no legal action has been taken against it for any
                            infringement or violation of any 3rd party intellectual property rights.
                            No-Warranty: The Software is provided without any warranty; Licensor hereby disclaims any
                            warranty that The Software shall be error free, without defects or code which may cause
                            damage to Licensee’s computers or to Licensee, and that Software shall be functional.
                            Licensee shall be solely liable to any damage, defect or loss incurred as a result of
                            operating software and undertake the risks contained in running The Software on License’s
                            Server[s] and Website[s].
                            Prior Inspection: Licensee hereby states that he inspected The Software thoroughly and found
                            it satisfactory and adequate to his needs, that it does not interfere with his regular
                            operation and that it does meet the standards and scope of his computer systems and
                            architecture. Licensee found that The Software interacts with his development, website and
                            server environment and that it does not infringe any of End User License Agreement of any
                            software Licensee may use in performing his services. Licensee hereby waives any claims
                            regarding The Software's incompatibility, performance, results and features, and warrants
                            that he inspected the The Software.
                            No Refunds: Licensee warrants that he inspected The Software according to clause 7(c) and
                            that it is adequate to his needs. Accordingly, as The Software is intangible goods, Licensee
                            shall not be, ever, entitled to any refund, rebate, compensation or restitution for any
                            reason whatsoever, even if The Software contains material flaws.
                            <br>
                            <br>
                            Indemnification: Licensee hereby warrants to hold Licensor harmless and indemnify Licensor
                            for any lawsuit brought against it in regards to Licensee’s use of The Software in means
                            that violate, breach or otherwise circumvent this license, Licensor's intellectual property
                            rights or Licensor's title in The Software. Licensor shall promptly notify Licensee in case
                            of such legal action and request Licensee’s consent prior to any settlement in relation to
                            such lawsuit or claim.
                            <br>
                            <br>
                            Governing Law, Jurisdiction: Licensee hereby agrees not to initiate class-action lawsuits
                            against Licensor in relation to this license and to compensate Licensor for any legal fees,
                            cost or attorney fees should any claim brought by Licensee against Licensor be denied, in
                            part or in full.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="16">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        rxjs &nbsp; (7.8.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <div class="flex flex-col items-center"
                             style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            <span> Apache License </span>
                            <span> Version 2.0, January 2004 </span>
                            <span> http://www.apache.org/licenses/ </span>
                        </div>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            <br>
                            <br>
                            TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
                            <br>
                            <br>
                            1. Definitions.
                            <br>
                            <br>
                            "License" shall mean the terms and conditions for use, reproduction,
                            and distribution as defined by Sections 1 through 9 of this document.
                            <br>
                            <br>
                            "Licensor" shall mean the copyright owner or entity authorized by
                            the copyright owner that is granting the License.
                            <br>
                            <br>
                            "Legal Entity" shall mean the union of the acting entity and all
                            other entities that control, are controlled by, or are under common
                            control with that entity. For the purposes of this definition,
                            "control" means (i) the power, direct or indirect, to cause the
                            direction or management of such entity, whether by contract or
                            otherwise, or (ii) ownership of fifty percent (50%) or more of the
                            outstanding shares, or (iii) beneficial ownership of such entity.
                            <br>
                            <br>
                            "You" (or "Your") shall mean an individual or Legal Entity
                            exercising permissions granted by this License.
                            <br>
                            <br>
                            "Source" form shall mean the preferred form for making modifications,
                            including but not limited to software source code, documentation
                            source, and configuration files.
                            <br>
                            <br>
                            "Object" form shall mean any form resulting from mechanical
                            transformation or translation of a Source form, including but
                            not limited to compiled object code, generated documentation,
                            and conversions to other media types.
                            <br>
                            <br>
                            "Work" shall mean the work of authorship, whether in Source or
                            Object form, made available under the License, as indicated by a
                            copyright notice that is included in or attached to the work
                            (an example is provided in the Appendix below).
                            <br>
                            <br>
                            "Derivative Works" shall mean any work, whether in Source or Object
                            form, that is based on (or derived from) the Work and for which the
                            editorial revisions, annotations, elaborations, or other modifications
                            represent, as a whole, an original work of authorship. For the purposes
                            of this License, Derivative Works shall not include works that remain
                            separable from, or merely link (or bind by name) to the interfaces of,
                            the Work and Derivative Works thereof.
                            <br>
                            <br>
                            "Contribution" shall mean any work of authorship, including
                            the original version of the Work and any modifications or additions
                            to that Work or Derivative Works thereof, that is intentionally
                            submitted to Licensor for inclusion in the Work by the copyright owner
                            or by an individual or Legal Entity authorized to submit on behalf of
                            the copyright owner. For the purposes of this definition, "submitted"
                            means any form of electronic, verbal, or written communication sent
                            to the Licensor or its representatives, including but not limited to
                            communication on electronic mailing lists, source code control systems,
                            and issue tracking systems that are managed by, or on behalf of, the
                            Licensor for the purpose of discussing and improving the Work, but
                            excluding communication that is conspicuously marked or otherwise
                            designated in writing by the copyright owner as "Not a Contribution."
                            <br>
                            <br>
                            "Contributor" shall mean Licensor and any individual or Legal Entity
                            on behalf of whom a Contribution has been received by Licensor and
                            subsequently incorporated within the Work.
                            <br>
                            <br>
                            2. Grant of Copyright License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            copyright license to reproduce, prepare Derivative Works of,
                            publicly display, publicly perform, sublicense, and distribute the
                            Work and such Derivative Works in Source or Object form.
                            <br>
                            <br>
                            3. Grant of Patent License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            (except as stated in this section) patent license to make, have made,
                            use, offer to sell, sell, import, and otherwise transfer the Work,
                            where such license applies only to those patent claims licensable
                            by such Contributor that are necessarily infringed by their
                            Contribution(s) alone or by combination of their Contribution(s)
                            with the Work to which such Contribution(s) was submitted. If You
                            institute patent litigation against any entity (including a
                            cross-claim or counterclaim in a lawsuit) alleging that the Work
                            or a Contribution incorporated within the Work constitutes direct
                            or contributory patent infringement, then any patent licenses
                            granted to You under this License for that Work shall terminate
                            as of the date such litigation is filed.
                            <br>
                            <br>
                            4. Redistribution. You may reproduce and distribute copies of the
                            Work or Derivative Works thereof in any medium, with or without
                            modifications, and in Source or Object form, provided that You
                            meet the following conditions:
                            <br>
                            <br>
                            (a) You must give any other recipients of the Work or
                            Derivative Works a copy of this License; and
                            <br>
                            <br>
                            (b) You must cause any modified files to carry prominent notices
                            stating that You changed the files; and
                            <br>
                            <br>
                            (c) You must retain, in the Source form of any Derivative Works
                            that You distribute, all copyright, patent, trademark, and
                            attribution notices from the Source form of the Work,
                            excluding those notices that do not pertain to any part of
                            the Derivative Works; and
                            <br>
                            <br>
                            (d) If the Work includes a "NOTICE" text file as part of its
                            distribution, then any Derivative Works that You distribute must
                            include a readable copy of the attribution notices contained
                            within such NOTICE file, excluding those notices that do not
                            pertain to any part of the Derivative Works, in at least one
                            of the following places: within a NOTICE text file distributed
                            as part of the Derivative Works; within the Source form or
                            documentation, if provided along with the Derivative Works; or,
                            within a display generated by the Derivative Works, if and
                            wherever such third-party notices normally appear. The contents
                            of the NOTICE file are for informational purposes only and
                            do not modify the License. You may add Your own attribution
                            notices within Derivative Works that You distribute, alongside
                            or as an addendum to the NOTICE text from the Work, provided
                            that such additional attribution notices cannot be construed
                            as modifying the License.
                            <br>
                            <br>
                            You may add Your own copyright statement to Your modifications and
                            may provide additional or different license terms and conditions
                            for use, reproduction, or distribution of Your modifications, or
                            for any such Derivative Works as a whole, provided Your use,
                            reproduction, and distribution of the Work otherwise complies with
                            the conditions stated in this License.
                            <br>
                            <br>
                            5. Submission of Contributions. Unless You explicitly state otherwise,
                            any Contribution intentionally submitted for inclusion in the Work
                            by You to the Licensor shall be under the terms and conditions of
                            this License, without any additional terms or conditions.
                            Notwithstanding the above, nothing herein shall supersede or modify
                            the terms of any separate license agreement you may have executed
                            with Licensor regarding such Contributions.
                            <br>
                            <br>
                            6. Trademarks. This License does not grant permission to use the trade
                            names, trademarks, service marks, or product names of the Licensor,
                            except as required for reasonable and customary use in describing the
                            origin of the Work and reproducing the content of the NOTICE file.
                            <br>
                            <br>
                            7. Disclaimer of Warranty. Unless required by applicable law or
                            agreed to in writing, Licensor provides the Work (and each
                            Contributor provides its Contributions) on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
                            implied, including, without limitation, any warranties or conditions
                            of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
                            PARTICULAR PURPOSE. You are solely responsible for determining the
                            appropriateness of using or redistributing the Work and assume any
                            risks associated with Your exercise of permissions under this License.
                            <br>
                            <br>
                            8. Limitation of Liability. In no event and under no legal theory,
                            whether in tort (including negligence), contract, or otherwise,
                            unless required by applicable law (such as deliberate and grossly
                            negligent acts) or agreed to in writing, shall any Contributor be
                            liable to You for damages, including any direct, indirect, special,
                            incidental, or consequential damages of any character arising as a
                            result of this License or out of the use or inability to use the
                            Work (including but not limited to damages for loss of goodwill,
                            work stoppage, computer failure or malfunction, or any and all
                            other commercial damages or losses), even if such Contributor
                            has been advised of the possibility of such damages.
                            <br>
                            <br>
                            9. Accepting Warranty or Additional Liability. While redistributing
                            the Work or Derivative Works thereof, You may choose to offer,
                            and charge a fee for, acceptance of support, warranty, indemnity,
                            or other liability obligations and/or rights consistent with this
                            License. However, in accepting such obligations, You may act only
                            on Your own behalf and on Your sole responsibility, not on behalf
                            of any other Contributor, and only if You agree to indemnify,
                            defend, and hold each Contributor harmless for any liability
                            incurred by, or claims asserted against, such Contributor by reason
                            of your accepting any such warranty or additional liability.
                            <br>
                            <br>
                            END OF TERMS AND CONDITIONS
                            <br>
                            <br>
                            APPENDIX: How to apply the Apache License to your work.
                            <br>
                            <br>
                            To apply the Apache License to your work, attach the following
                            boilerplate notice, with the fields enclosed by brackets "[]"
                            replaced with your own identifying information. (Don't include
                            the brackets!) The text should be enclosed in the appropriate
                            comment syntax for the file format. We also recommend that a
                            file or class name and description of purpose be included on the
                            same "printed page" as the copyright notice for easier
                            identification within third-party archives.
                            <br>
                            <br>
                            Copyright (c) 2015-2018 Google, Inc., Netflix, Inc., Microsoft Corp. and contributors
                            <br>
                            <br>
                            Licensed under the Apache License, Version 2.0 (the "License");
                            you may not use this file except in compliance with the License.
                            You may obtain a copy of the License at
                            <br>
                            <br>
                            http://www.apache.org/licenses/LICENSE-2.0
                            <br>
                            <br>
                            Unless required by applicable law or agreed to in writing, software
                            distributed under the License is distributed on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
                            See the License for the specific language governing permissions and
                            limitations under the License.
                            <br>
                            <br>
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="17">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        tailwindcss-primeui &nbsp; (0.3.2)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2018-2025 PrimeTek
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy of this
                            software and associated documentation files (the "Software"), to deal in the Software
                            without restriction, including without limitation the rights to use, copy, modify, merge,
                            publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
                            to whom the Software is furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all copies or
                            substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
                            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
                            PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
                            FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
                            OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
                            DEALINGS IN THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="18">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        tslib &nbsp; (2.8.1)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            Copyright (c) Microsoft Corporation.
                            <br>
                            <br>
                            Permission to use, copy, modify, and/or distribute this software for any
                            purpose with or without fee is hereby granted.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
                            REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
                            AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
                            INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
                            LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
                            OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
                            PERFORMANCE OF THIS SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="19">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        zone.js &nbsp; (0.15.0)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License
                            <br>
                            <br>
                            Copyright (c) 2016-2018 Google, Inc.
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in
                            all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
                            THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="20">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        X6 &nbsp; (&#64;antv/x6&#64;2.11.3)
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            MIT License
                            <br>
                            <br>
                            Copyright (c) 2021-2024 Alipay.inc
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="21">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        captcha-mini
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            MIT License
                            <br>
                            <br>
                            Copyright (c) 2019 saucxs
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="22">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        ngx-quill（27.0.1）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2020 Bengt Weiße other contributors
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person
                            obtaining a copy of this software and associated documentation
                            files (the "Software"), to deal in the Software without
                            restriction, including without limitation the rights to use,
                            copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the
                            Software is furnished to do so, subject to the following
                            conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be
                            included in all copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
                            EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
                            OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
                            NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
                            HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
                            WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
                            FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
                            OTHER DEALINGS IN THE SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="23">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        quill-cursors（4.0.4）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            MIT License
                            <br>
                            <br>
                            Copyright (c) 2016 Reedsy, Pedro Machado Santa &lt;pedro.santa&commat;gmail.com&gt;
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="24">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        y-quill（1.0.0）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2019 Kevin Jahns &lt;kevin.jahns&commat;protonmail.com&gt;.
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="25">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        y-webrtc（10.3.0）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2014 Kevin Jahns &lt;kevin.jahns&#64;rwth-aachen.de&gt;.
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="26">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        y-websocket（2.1.0）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2019 Kevin Jahns &lt;kevin.jahns&#64;protonmail.com&gt;.
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="27">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        yjs（13.6.24）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            The MIT License (MIT)
                            <br>
                            <br>
                            Copyright (c) 2023<br>
                            - Kevin Jahns &lt;kevin.jahns&#64;protonmail.com&gt;.<br>
                            - Chair of Computer Science 5 (Databases & Information Systems), RWTH Aachen University,
                            Germany
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="28">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        quill&（2.0.3）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            BSD-3-Clause license
                            Copyright (c) 2017-2024, Slab
                            Copyright (c) 2014, Jason Chen
                            Copyright (c) 2013, salesforce.com
                            All rights reserved.
                            <br>
                            <br>
                            Redistribution and use in source and binary forms, with or without
                            modification, are permitted provided that the following conditions
                            are met:
                            <br>
                            <br>
                            1. Redistributions of source code must retain the above copyright
                            notice, this list of conditions and the following disclaimer.
                            <br>
                            <br>
                            2. Redistributions in binary form must reproduce the above copyright
                            notice, this list of conditions and the following disclaimer in the
                            documentation and/or other materials provided with the distribution.
                            <br>
                            <br>
                            3. Neither the name of the copyright holder nor the names of its
                            contributors may be used to endorse or promote products derived from
                            this software without specific prior written permission.
                            <br>
                            <br>
                            THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS
                            IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED
                            TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A
                            PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
                            HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
                            SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
                            LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
                            DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
                            THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
                            (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
                            OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="29">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        mui-player（1.8.1）
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            MIT License
                            <br>
                            <br>
                            Copyright (c) 2019 saucxs
                            <br>
                            <br>
                            Permission is hereby granted, free of charge, to any person obtaining a copy
                            of this software and associated documentation files (the "Software"), to deal
                            in the Software without restriction, including without limitation the rights
                            to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                            copies of the Software, and to permit persons to whom the Software is
                            furnished to do so, subject to the following conditions:
                            <br>
                            <br>
                            The above copyright notice and this permission notice shall be included in all
                            copies or substantial portions of the Software.
                            <br>
                            <br>
                            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                            IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                            FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                            AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                            LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                            OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                            SOFTWARE.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="30">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        Material Symbols
                    </p-accordion-header>
                    <p-accordion-content>
                        <div class="flex flex-col items-center"
                             style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            <span> Apache License </span>
                            <span> Version 2.0, January 2004 </span>
                            <span> http://www.apache.org/licenses/ </span>
                        </div>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
                            <br>
                            <br>
                            1. Definitions.
                            <br>
                            <br>
                            "License" shall mean the terms and conditions for use, reproduction,
                            and distribution as defined by Sections 1 through 9 of this document.
                            <br>
                            <br>
                            "Licensor" shall mean the copyright owner or entity authorized by
                            the copyright owner that is granting the License.
                            <br>
                            <br>
                            "Legal Entity" shall mean the union of the acting entity and all
                            other entities that control, are controlled by, or are under common
                            control with that entity. For the purposes of this definition,
                            "control" means (i) the power, direct or indirect, to cause the
                            direction or management of such entity, whether by contract or
                            otherwise, or (ii) ownership of fifty percent (50%) or more of the
                            outstanding shares, or (iii) beneficial ownership of such entity.
                            <br>
                            <br>
                            "You" (or "Your") shall mean an individual or Legal Entity
                            exercising permissions granted by this License.
                            <br>
                            <br>
                            "Source" form shall mean the preferred form for making modifications,
                            including but not limited to software source code, documentation
                            source, and configuration files.
                            <br>
                            <br>
                            "Object" form shall mean any form resulting from mechanical
                            transformation or translation of a Source form, including but
                            not limited to compiled object code, generated documentation,
                            and conversions to other media types.
                            <br>
                            <br>
                            "Work" shall mean the work of authorship, whether in Source or
                            Object form, made available under the License, as indicated by a
                            copyright notice that is included in or attached to the work
                            (an example is provided in the Appendix below).
                            <br>
                            <br>
                            "Derivative Works" shall mean any work, whether in Source or Object
                            form, that is based on (or derived from) the Work and for which the
                            editorial revisions, annotations, elaborations, or other modifications
                            represent, as a whole, an original work of authorship. For the purposes
                            of this License, Derivative Works shall not include works that remain
                            separable from, or merely link (or bind by name) to the interfaces of,
                            the Work and Derivative Works thereof.
                            <br>
                            <br>
                            "Contribution" shall mean any work of authorship, including
                            the original version of the Work and any modifications or additions
                            to that Work or Derivative Works thereof, that is intentionally
                            submitted to Licensor for inclusion in the Work by the copyright owner
                            or by an individual or Legal Entity authorized to submit on behalf of
                            the copyright owner. For the purposes of this definition, "submitted"
                            means any form of electronic, verbal, or written communication sent
                            to the Licensor or its representatives, including but not limited to
                            communication on electronic mailing lists, source code control systems,
                            and issue tracking systems that are managed by, or on behalf of, the
                            Licensor for the purpose of discussing and improving the Work, but
                            excluding communication that is conspicuously marked or otherwise
                            designated in writing by the copyright owner as "Not a Contribution."
                            <br>
                            <br>
                            "Contributor" shall mean Licensor and any individual or Legal Entity
                            on behalf of whom a Contribution has been received by Licensor and
                            subsequently incorporated within the Work.
                            <br>
                            <br>
                            2. Grant of Copyright License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            copyright license to reproduce, prepare Derivative Works of,
                            publicly display, publicly perform, sublicense, and distribute the
                            Work and such Derivative Works in Source or Object form.
                            <br>
                            <br>
                            3. Grant of Patent License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            (except as stated in this section) patent license to make, have made,
                            use, offer to sell, sell, import, and otherwise transfer the Work,
                            where such license applies only to those patent claims licensable
                            by such Contributor that are necessarily infringed by their
                            Contribution(s) alone or by combination of their Contribution(s)
                            with the Work to which such Contribution(s) was submitted. If You
                            institute patent litigation against any entity (including a
                            cross-claim or counterclaim in a lawsuit) alleging that the Work
                            or a Contribution incorporated within the Work constitutes direct
                            or contributory patent infringement, then any patent licenses
                            granted to You under this License for that Work shall terminate
                            as of the date such litigation is filed.
                            <br>
                            <br>
                            4. Redistribution. You may reproduce and distribute copies of the
                            Work or Derivative Works thereof in any medium, with or without
                            modifications, and in Source or Object form, provided that You
                            meet the following conditions:

                            (a) You must give any other recipients of the Work or
                            Derivative Works a copy of this License; and
                            <br>
                            <br>
                            (b) You must cause any modified files to carry prominent notices
                            stating that You changed the files; and
                            <br>
                            <br>
                            (c) You must retain, in the Source form of any Derivative Works
                            that You distribute, all copyright, patent, trademark, and
                            attribution notices from the Source form of the Work,
                            excluding those notices that do not pertain to any part of
                            the Derivative Works; and
                            <br>
                            <br>
                            (d) If the Work includes a "NOTICE" text file as part of its
                            distribution, then any Derivative Works that You distribute must
                            include a readable copy of the attribution notices contained
                            within such NOTICE file, excluding those notices that do not
                            pertain to any part of the Derivative Works, in at least one
                            of the following places: within a NOTICE text file distributed
                            as part of the Derivative Works; within the Source form or
                            documentation, if provided along with the Derivative Works; or,
                            within a display generated by the Derivative Works, if and
                            wherever such third-party notices normally appear. The contents
                            of the NOTICE file are for informational purposes only and
                            do not modify the License. You may add Your own attribution
                            notices within Derivative Works that You distribute, alongside
                            or as an addendum to the NOTICE text from the Work, provided
                            that such additional attribution notices cannot be construed
                            as modifying the License.
                            <br>
                            <br>
                            You may add Your own copyright statement to Your modifications and
                            may provide additional or different license terms and conditions
                            for use, reproduction, or distribution of Your modifications, or
                            for any such Derivative Works as a whole, provided Your use,
                            reproduction, and distribution of the Work otherwise complies with
                            the conditions stated in this License.
                            <br>
                            <br>
                            5. Submission of Contributions. Unless You explicitly state otherwise,
                            any Contribution intentionally submitted for inclusion in the Work
                            by You to the Licensor shall be under the terms and conditions of
                            this License, without any additional terms or conditions.
                            Notwithstanding the above, nothing herein shall supersede or modify
                            the terms of any separate license agreement you may have executed
                            with Licensor regarding such Contributions.
                            <br>
                            <br>
                            6. Trademarks. This License does not grant permission to use the trade
                            names, trademarks, service marks, or product names of the Licensor,
                            except as required for reasonable and customary use in describing the
                            origin of the Work and reproducing the content of the NOTICE file.
                            <br>
                            <br>
                            7. Disclaimer of Warranty. Unless required by applicable law or
                            agreed to in writing, Licensor provides the Work (and each
                            Contributor provides its Contributions) on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
                            implied, including, without limitation, any warranties or conditions
                            of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
                            PARTICULAR PURPOSE. You are solely responsible for determining the
                            appropriateness of using or redistributing the Work and assume any
                            risks associated with Your exercise of permissions under this License.
                            <br>
                            <br>
                            8. Limitation of Liability. In no event and under no legal theory,
                            whether in tort (including negligence), contract, or otherwise,
                            unless required by applicable law (such as deliberate and grossly
                            negligent acts) or agreed to in writing, shall any Contributor be
                            liable to You for damages, including any direct, indirect, special,
                            incidental, or consequential damages of any character arising as a
                            result of this License or out of the use or inability to use the
                            Work (including but not limited to damages for loss of goodwill,
                            work stoppage, computer failure or malfunction, or any and all
                            other commercial damages or losses), even if such Contributor
                            has been advised of the possibility of such damages.
                            <br>
                            <br>
                            9. Accepting Warranty or Additional Liability. While redistributing
                            the Work or Derivative Works thereof, You may choose to offer,
                            and charge a fee for, acceptance of support, warranty, indemnity,
                            or other liability obligations and/or rights consistent with this
                            License. However, in accepting such obligations, You may act only
                            on Your own behalf and on Your sole responsibility, not on behalf
                            of any other Contributor, and only if You agree to indemnify,
                            defend, and hold each Contributor harmless for any liability
                            incurred by, or claims asserted against, such Contributor by reason
                            of your accepting any such warranty or additional liability.
                            <br>
                            <br>
                            END OF TERMS AND CONDITIONS
                            <br>
                            <br>
                            APPENDIX: How to apply the Apache License to your work.
                            <br>
                            <br>
                            To apply the Apache License to your work, attach the following
                            boilerplate notice, with the fields enclosed by brackets "[]"
                            replaced with your own identifying information. (Don't include
                            the brackets!) The text should be enclosed in the appropriate
                            comment syntax for the file format. We also recommend that a
                            file or class name and description of purpose be included on the
                            same "printed page" as the copyright notice for easier
                            identification within third-party archives.
                            <br>
                            <br>
                            Copyright [yyyy] [name of copyright owner]
                            <br>
                            <br>
                            Licensed under the Apache License, Version 2.0 (the "License");
                            you may not use this file except in compliance with the License.
                            You may obtain a copy of the License at
                            <br>
                            <br>
                            http://www.apache.org/licenses/LICENSE-2.0
                            <br>
                            <br>
                            Unless required by applicable law or agreed to in writing, software
                            distributed under the License is distributed on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
                            See the License for the specific language governing permissions and
                            limitations under the License.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="31">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        Material Symbols Light
                    </p-accordion-header>
                    <p-accordion-content>
                        <div class="flex flex-col items-center"
                             style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            <span> Apache License </span>
                            <span> Version 2.0, January 2004 </span>
                            <span> http://www.apache.org/licenses/ </span>
                        </div>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
                            <br>
                            <br>
                            1. Definitions.
                            <br>
                            <br>
                            "License" shall mean the terms and conditions for use, reproduction,
                            and distribution as defined by Sections 1 through 9 of this document.
                            <br>
                            <br>
                            "Licensor" shall mean the copyright owner or entity authorized by
                            the copyright owner that is granting the License.
                            <br>
                            <br>
                            "Legal Entity" shall mean the union of the acting entity and all
                            other entities that control, are controlled by, or are under common
                            control with that entity. For the purposes of this definition,
                            "control" means (i) the power, direct or indirect, to cause the
                            direction or management of such entity, whether by contract or
                            otherwise, or (ii) ownership of fifty percent (50%) or more of the
                            outstanding shares, or (iii) beneficial ownership of such entity.
                            <br>
                            <br>
                            "You" (or "Your") shall mean an individual or Legal Entity
                            exercising permissions granted by this License.
                            <br>
                            <br>
                            "Source" form shall mean the preferred form for making modifications,
                            including but not limited to software source code, documentation
                            source, and configuration files.
                            <br>
                            <br>
                            "Object" form shall mean any form resulting from mechanical
                            transformation or translation of a Source form, including but
                            not limited to compiled object code, generated documentation,
                            and conversions to other media types.
                            <br>
                            <br>
                            "Work" shall mean the work of authorship, whether in Source or
                            Object form, made available under the License, as indicated by a
                            copyright notice that is included in or attached to the work
                            (an example is provided in the Appendix below).
                            <br>
                            <br>
                            "Derivative Works" shall mean any work, whether in Source or Object
                            form, that is based on (or derived from) the Work and for which the
                            editorial revisions, annotations, elaborations, or other modifications
                            represent, as a whole, an original work of authorship. For the purposes
                            of this License, Derivative Works shall not include works that remain
                            separable from, or merely link (or bind by name) to the interfaces of,
                            the Work and Derivative Works thereof.
                            <br>
                            <br>
                            "Contribution" shall mean any work of authorship, including
                            the original version of the Work and any modifications or additions
                            to that Work or Derivative Works thereof, that is intentionally
                            submitted to Licensor for inclusion in the Work by the copyright owner
                            or by an individual or Legal Entity authorized to submit on behalf of
                            the copyright owner. For the purposes of this definition, "submitted"
                            means any form of electronic, verbal, or written communication sent
                            to the Licensor or its representatives, including but not limited to
                            communication on electronic mailing lists, source code control systems,
                            and issue tracking systems that are managed by, or on behalf of, the
                            Licensor for the purpose of discussing and improving the Work, but
                            excluding communication that is conspicuously marked or otherwise
                            designated in writing by the copyright owner as "Not a Contribution."
                            <br>
                            <br>
                            "Contributor" shall mean Licensor and any individual or Legal Entity
                            on behalf of whom a Contribution has been received by Licensor and
                            subsequently incorporated within the Work.
                            <br>
                            <br>
                            2. Grant of Copyright License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            copyright license to reproduce, prepare Derivative Works of,
                            publicly display, publicly perform, sublicense, and distribute the
                            Work and such Derivative Works in Source or Object form.
                            <br>
                            <br>
                            3. Grant of Patent License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            (except as stated in this section) patent license to make, have made,
                            use, offer to sell, sell, import, and otherwise transfer the Work,
                            where such license applies only to those patent claims licensable
                            by such Contributor that are necessarily infringed by their
                            Contribution(s) alone or by combination of their Contribution(s)
                            with the Work to which such Contribution(s) was submitted. If You
                            institute patent litigation against any entity (including a
                            cross-claim or counterclaim in a lawsuit) alleging that the Work
                            or a Contribution incorporated within the Work constitutes direct
                            or contributory patent infringement, then any patent licenses
                            granted to You under this License for that Work shall terminate
                            as of the date such litigation is filed.
                            <br>
                            <br>
                            4. Redistribution. You may reproduce and distribute copies of the
                            Work or Derivative Works thereof in any medium, with or without
                            modifications, and in Source or Object form, provided that You
                            meet the following conditions:
                            <br>
                            <br>
                            (a) You must give any other recipients of the Work or
                            Derivative Works a copy of this License; and
                            <br>
                            <br>
                            (b) You must cause any modified files to carry prominent notices
                            stating that You changed the files; and
                            <br>
                            <br>
                            (c) You must retain, in the Source form of any Derivative Works
                            that You distribute, all copyright, patent, trademark, and
                            attribution notices from the Source form of the Work,
                            excluding those notices that do not pertain to any part of
                            the Derivative Works; and
                            <br>
                            <br>
                            (d) If the Work includes a "NOTICE" text file as part of its
                            distribution, then any Derivative Works that You distribute must
                            include a readable copy of the attribution notices contained
                            within such NOTICE file, excluding those notices that do not
                            pertain to any part of the Derivative Works, in at least one
                            of the following places: within a NOTICE text file distributed
                            as part of the Derivative Works; within the Source form or
                            documentation, if provided along with the Derivative Works; or,
                            within a display generated by the Derivative Works, if and
                            wherever such third-party notices normally appear. The contents
                            of the NOTICE file are for informational purposes only and
                            do not modify the License. You may add Your own attribution
                            notices within Derivative Works that You distribute, alongside
                            or as an addendum to the NOTICE text from the Work, provided
                            that such additional attribution notices cannot be construed
                            as modifying the License.
                            <br>
                            <br>
                            You may add Your own copyright statement to Your modifications and
                            may provide additional or different license terms and conditions
                            for use, reproduction, or distribution of Your modifications, or
                            for any such Derivative Works as a whole, provided Your use,
                            reproduction, and distribution of the Work otherwise complies with
                            the conditions stated in this License.
                            <br>
                            <br>
                            5. Submission of Contributions. Unless You explicitly state otherwise,
                            any Contribution intentionally submitted for inclusion in the Work
                            by You to the Licensor shall be under the terms and conditions of
                            this License, without any additional terms or conditions.
                            Notwithstanding the above, nothing herein shall supersede or modify
                            the terms of any separate license agreement you may have executed
                            with Licensor regarding such Contributions.
                            <br>
                            <br>
                            6. Trademarks. This License does not grant permission to use the trade
                            names, trademarks, service marks, or product names of the Licensor,
                            except as required for reasonable and customary use in describing the
                            origin of the Work and reproducing the content of the NOTICE file.
                            <br>
                            <br>
                            7. Disclaimer of Warranty. Unless required by applicable law or
                            agreed to in writing, Licensor provides the Work (and each
                            Contributor provides its Contributions) on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
                            implied, including, without limitation, any warranties or conditions
                            of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
                            PARTICULAR PURPOSE. You are solely responsible for determining the
                            appropriateness of using or redistributing the Work and assume any
                            risks associated with Your exercise of permissions under this License.
                            <br>
                            <br>
                            8. Limitation of Liability. In no event and under no legal theory,
                            whether in tort (including negligence), contract, or otherwise,
                            unless required by applicable law (such as deliberate and grossly
                            negligent acts) or agreed to in writing, shall any Contributor be
                            liable to You for damages, including any direct, indirect, special,
                            incidental, or consequential damages of any character arising as a
                            result of this License or out of the use or inability to use the
                            Work (including but not limited to damages for loss of goodwill,
                            work stoppage, computer failure or malfunction, or any and all
                            other commercial damages or losses), even if such Contributor
                            has been advised of the possibility of such damages.
                            <br>
                            <br>
                            9. Accepting Warranty or Additional Liability. While redistributing
                            the Work or Derivative Works thereof, You may choose to offer,
                            and charge a fee for, acceptance of support, warranty, indemnity,
                            or other liability obligations and/or rights consistent with this
                            License. However, in accepting such obligations, You may act only
                            on Your own behalf and on Your sole responsibility, not on behalf
                            of any other Contributor, and only if You agree to indemnify,
                            defend, and hold each Contributor harmless for any liability
                            incurred by, or claims asserted against, such Contributor by reason
                            of your accepting any such warranty or additional liability.
                            <br>
                            <br>
                            END OF TERMS AND CONDITIONS
                            <br>
                            <br>
                            APPENDIX: How to apply the Apache License to your work.
                            <br>
                            <br>
                            To apply the Apache License to your work, attach the following
                            boilerplate notice, with the fields enclosed by brackets "[]"
                            replaced with your own identifying information. (Don't include
                            the brackets!) The text should be enclosed in the appropriate
                            comment syntax for the file format. We also recommend that a
                            file or class name and description of purpose be included on the
                            same "printed page" as the copyright notice for easier
                            identification within third-party archives.
                            <br>
                            <br>
                            Copyright [yyyy] [name of copyright owner]
                            <br>
                            <br>
                            Licensed under the Apache License, Version 2.0 (the "License");
                            you may not use this file except in compliance with the License.
                            You may obtain a copy of the License at
                            <br>
                            <br>
                            http://www.apache.org/licenses/LICENSE-2.0
                            <br>
                            <br>
                            Unless required by applicable law or agreed to in writing, software
                            distributed under the License is distributed on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
                            See the License for the specific language governing permissions and
                            limitations under the License.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="32">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        Google Material Icons（v1.0.32）
                    </p-accordion-header>
                    <p-accordion-content>
                        <div class="flex flex-col items-center"
                             style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            <span> Apache License </span>
                            <span> Version 2.0, January 2004 </span>
                            <span> http://www.apache.org/licenses/ </span>
                        </div>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
                            <br>
                            <br>
                            1. Definitions.
                            <br>
                            <br>
                            "License" shall mean the terms and conditions for use, reproduction,
                            and distribution as defined by Sections 1 through 9 of this document.
                            <br>
                            <br>
                            "Licensor" shall mean the copyright owner or entity authorized by
                            the copyright owner that is granting the License.
                            <br>
                            <br>
                            "Legal Entity" shall mean the union of the acting entity and all
                            other entities that control, are controlled by, or are under common
                            control with that entity. For the purposes of this definition,
                            "control" means (i) the power, direct or indirect, to cause the
                            direction or management of such entity, whether by contract or
                            otherwise, or (ii) ownership of fifty percent (50%) or more of the
                            outstanding shares, or (iii) beneficial ownership of such entity.
                            <br>
                            <br>
                            "You" (or "Your") shall mean an individual or Legal Entity
                            exercising permissions granted by this License.
                            <br>
                            <br>
                            "Source" form shall mean the preferred form for making modifications,
                            including but not limited to software source code, documentation
                            source, and configuration files.
                            <br>
                            <br>
                            "Object" form shall mean any form resulting from mechanical
                            transformation or translation of a Source form, including but
                            not limited to compiled object code, generated documentation,
                            and conversions to other media types.
                            <br>
                            <br>
                            "Work" shall mean the work of authorship, whether in Source or
                            Object form, made available under the License, as indicated by a
                            copyright notice that is included in or attached to the work
                            (an example is provided in the Appendix below).
                            <br>
                            <br>
                            "Derivative Works" shall mean any work, whether in Source or Object
                            form, that is based on (or derived from) the Work and for which the
                            editorial revisions, annotations, elaborations, or other modifications
                            represent, as a whole, an original work of authorship. For the purposes
                            of this License, Derivative Works shall not include works that remain
                            separable from, or merely link (or bind by name) to the interfaces of,
                            the Work and Derivative Works thereof.
                            <br>
                            <br>
                            "Contribution" shall mean any work of authorship, including
                            the original version of the Work and any modifications or additions
                            to that Work or Derivative Works thereof, that is intentionally
                            submitted to Licensor for inclusion in the Work by the copyright owner
                            or by an individual or Legal Entity authorized to submit on behalf of
                            the copyright owner. For the purposes of this definition, "submitted"
                            means any form of electronic, verbal, or written communication sent
                            to the Licensor or its representatives, including but not limited to
                            communication on electronic mailing lists, source code control systems,
                            and issue tracking systems that are managed by, or on behalf of, the
                            Licensor for the purpose of discussing and improving the Work, but
                            excluding communication that is conspicuously marked or otherwise
                            designated in writing by the copyright owner as "Not a Contribution."
                            <br>
                            <br>
                            "Contributor" shall mean Licensor and any individual or Legal Entity
                            on behalf of whom a Contribution has been received by Licensor and
                            subsequently incorporated within the Work.
                            <br>
                            <br>
                            2. Grant of Copyright License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            copyright license to reproduce, prepare Derivative Works of,
                            publicly display, publicly perform, sublicense, and distribute the
                            Work and such Derivative Works in Source or Object form.
                            <br>
                            <br>
                            3. Grant of Patent License. Subject to the terms and conditions of
                            this License, each Contributor hereby grants to You a perpetual,
                            worldwide, non-exclusive, no-charge, royalty-free, irrevocable
                            (except as stated in this section) patent license to make, have made,
                            use, offer to sell, sell, import, and otherwise transfer the Work,
                            where such license applies only to those patent claims licensable
                            by such Contributor that are necessarily infringed by their
                            Contribution(s) alone or by combination of their Contribution(s)
                            with the Work to which such Contribution(s) was submitted. If You
                            institute patent litigation against any entity (including a
                            cross-claim or counterclaim in a lawsuit) alleging that the Work
                            or a Contribution incorporated within the Work constitutes direct
                            or contributory patent infringement, then any patent licenses
                            granted to You under this License for that Work shall terminate
                            as of the date such litigation is filed.
                            <br>
                            <br>
                            4. Redistribution. You may reproduce and distribute copies of the
                            Work or Derivative Works thereof in any medium, with or without
                            modifications, and in Source or Object form, provided that You
                            meet the following conditions:
                            <br>
                            <br>
                            (a) You must give any other recipients of the Work or
                            Derivative Works a copy of this License; and
                            <br>
                            <br>
                            (b) You must cause any modified files to carry prominent notices
                            stating that You changed the files; and
                            <br>
                            <br>
                            (c) You must retain, in the Source form of any Derivative Works
                            that You distribute, all copyright, patent, trademark, and
                            attribution notices from the Source form of the Work,
                            excluding those notices that do not pertain to any part of
                            the Derivative Works; and
                            <br>
                            <br>
                            (d) If the Work includes a "NOTICE" text file as part of its
                            distribution, then any Derivative Works that You distribute must
                            include a readable copy of the attribution notices contained
                            within such NOTICE file, excluding those notices that do not
                            pertain to any part of the Derivative Works, in at least one
                            of the following places: within a NOTICE text file distributed
                            as part of the Derivative Works; within the Source form or
                            documentation, if provided along with the Derivative Works; or,
                            within a display generated by the Derivative Works, if and
                            wherever such third-party notices normally appear. The contents
                            of the NOTICE file are for informational purposes only and
                            do not modify the License. You may add Your own attribution
                            notices within Derivative Works that You distribute, alongside
                            or as an addendum to the NOTICE text from the Work, provided
                            that such additional attribution notices cannot be construed
                            as modifying the License.
                            <br>
                            <br>
                            You may add Your own copyright statement to Your modifications and
                            may provide additional or different license terms and conditions
                            for use, reproduction, or distribution of Your modifications, or
                            for any such Derivative Works as a whole, provided Your use,
                            reproduction, and distribution of the Work otherwise complies with
                            the conditions stated in this License.
                            <br>
                            <br>
                            5. Submission of Contributions. Unless You explicitly state otherwise,
                            any Contribution intentionally submitted for inclusion in the Work
                            by You to the Licensor shall be under the terms and conditions of
                            this License, without any additional terms or conditions.
                            Notwithstanding the above, nothing herein shall supersede or modify
                            the terms of any separate license agreement you may have executed
                            with Licensor regarding such Contributions.
                            <br>
                            <br>
                            6. Trademarks. This License does not grant permission to use the trade
                            names, trademarks, service marks, or product names of the Licensor,
                            except as required for reasonable and customary use in describing the
                            origin of the Work and reproducing the content of the NOTICE file.
                            <br>
                            <br>
                            7. Disclaimer of Warranty. Unless required by applicable law or
                            agreed to in writing, Licensor provides the Work (and each
                            Contributor provides its Contributions) on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
                            implied, including, without limitation, any warranties or conditions
                            of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
                            PARTICULAR PURPOSE. You are solely responsible for determining the
                            appropriateness of using or redistributing the Work and assume any
                            risks associated with Your exercise of permissions under this License.
                            <br>
                            <br>
                            8. Limitation of Liability. In no event and under no legal theory,
                            whether in tort (including negligence), contract, or otherwise,
                            unless required by applicable law (such as deliberate and grossly
                            negligent acts) or agreed to in writing, shall any Contributor be
                            liable to You for damages, including any direct, indirect, special,
                            incidental, or consequential damages of any character arising as a
                            result of this License or out of the use or inability to use the
                            Work (including but not limited to damages for loss of goodwill,
                            work stoppage, computer failure or malfunction, or any and all
                            other commercial damages or losses), even if such Contributor
                            has been advised of the possibility of such damages.
                            <br>
                            <br>
                            9. Accepting Warranty or Additional Liability. While redistributing
                            the Work or Derivative Works thereof, You may choose to offer,
                            and charge a fee for, acceptance of support, warranty, indemnity,
                            or other liability obligations and/or rights consistent with this
                            License. However, in accepting such obligations, You may act only
                            on Your own behalf and on Your sole responsibility, not on behalf
                            of any other Contributor, and only if You agree to indemnify,
                            defend, and hold each Contributor harmless for any liability
                            incurred by, or claims asserted against, such Contributor by reason
                            of your accepting any such warranty or additional liability.
                            <br>
                            <br>
                            END OF TERMS AND CONDITIONS
                            <br>
                            <br>
                            APPENDIX: How to apply the Apache License to your work.
                            <br>
                            <br>
                            To apply the Apache License to your work, attach the following
                            boilerplate notice, with the fields enclosed by brackets "[]"
                            replaced with your own identifying information. (Don't include
                            the brackets!) The text should be enclosed in the appropriate
                            comment syntax for the file format. We also recommend that a
                            file or class name and description of purpose be included on the
                            same "printed page" as the copyright notice for easier
                            identification within third-party archives.
                            <br>
                            <br>
                            Copyright [yyyy] [name of copyright owner]
                            <br>
                            <br>
                            Licensed under the Apache License, Version 2.0 (the "License");
                            you may not use this file except in compliance with the License.
                            You may obtain a copy of the License at
                            <br>
                            <br>
                            http://www.apache.org/licenses/LICENSE-2.0
                            <br>
                            <br>
                            Unless required by applicable law or agreed to in writing, software
                            distributed under the License is distributed on an "AS IS" BASIS,
                            WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
                            See the License for the specific language governing permissions and
                            limitations under the License.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>

                <p-accordion-panel value="33">
                    <p-accordion-header
                        style='font-size: 1rem !important; font-weight: normal !important; font-family: v-sans, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";'>
                        Material Design Icons
                    </p-accordion-header>
                    <p-accordion-content>
                        <p class="m-0"
                           style="font-family: v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace;">
                            Pictogrammers Free License
                            <br>
                            --------------------------
                            <br>
                            <br>
                            This icon collection is released as free, open source, and GPL friendly by
                            <br>
                            the [Pictogrammers](http://pictogrammers.com/) icon group. You may use it
                            <br>
                            for commercial projects, open source projects, or anything really.
                            <br>
                            <br>
                            # Icons: Apache 2.0 (https://www.apache.org/licenses/LICENSE-2.0)
                            <br>
                            Some of the icons are redistributed under the Apache 2.0 license. All other
                            <br>
                            icons are either redistributed under their respective licenses or are
                            <br>
                            distributed under the Apache 2.0 license.
                            <br>
                            <br>
                            # Fonts: Apache 2.0 (https://www.apache.org/licenses/LICENSE-2.0)
                            <br>
                            All web and desktop fonts are distributed under the Apache 2.0 license. Web
                            <br>
                            and desktop fonts contain some icons that are redistributed under the Apache
                            <br>
                            2.0 license. All other icons are either redistributed under their respective
                            <br>
                            licenses or are distributed under the Apache 2.0 license.
                            <br>
                            <br>
                            # Code: MIT (https://opensource.org/licenses/MIT)
                            <br>
                            The MIT license applies to all non-font and non-icon files.
                        </p>
                    </p-accordion-content>
                </p-accordion-panel>
            </p-accordion>
        </div>
    `
})
export class CopyrightPageInHelp implements OnInit {
    constructor(private titleService: Title) {
    }

    ngOnInit(): void {
        this.titleService.setTitle('版权页 - Storyline');
    }
}
