# lib/ のライセンス

このフォルダのファイルは、外部のオープンソースのライブラリを、そのままコピーして同梱したものです（ネットからは読み込みません）。
ライブラリはどちらも MIT ライセンスなので、下の著作権表示とライセンス文を残せば、自由に使えます（有料アプリでも可）。フォントは SIL Open Font License 1.1 です（下の表と `fonts/OFL.txt`）。

| ファイル | ライブラリ | バージョン | 入手元 | ライセンス |
|---|---|---|---|---|
| `astronomy.browser.min.js` | astronomy-engine | 2.1.19 | npm `astronomy-engine`（https://github.com/cosinekitty/astronomy） | MIT |
| `three.module.js`、`three.core.js` | three.js | 0.187.0 | npm `three`（https://github.com/mrdoob/three.js） | MIT |
| `../fonts/ZenMaruGothic-{Medium,Bold,Black}.woff2` | Zen Maru Gothic（フォント） | google/fonts の ofl/zenmarugothic（2026-12-06 取得の TTF を woff2 に変換。字形はそのまま） | https://github.com/googlefonts/zen-marugothic | SIL Open Font License 1.1（全文は `fonts/OFL.txt`） |

フォントは SIL Open Font License 1.1 です。アプリに同梱・再配布してよく（有料アプリでも可）、ライセンス文（`fonts/OFL.txt`）を一緒に置きます。フォントだけを単体で売ることはできません。

更新するときは、npm から新しい版を取ってきて差し替え、この表のバージョンを書き換えてください。

---

## astronomy-engine

```
MIT License

Copyright (c) 2019-2023 Don Cross <cosinekitty@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## three.js

```
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
