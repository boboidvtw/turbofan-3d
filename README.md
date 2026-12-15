# 航空渦扇發動機 3D 互動模型

[開啟 3D 互動模型](https://boboidvtw.github.io/turbofan-3d/) · [觀看 76 秒 YouTube 動畫](https://youtu.be/cgh64F5nCqA) · [下載可編輯的 GLB 動畫](https://github.com/boboidvtw/turbofan-3d/raw/refs/heads/main/assets/turbofan.glb)

一具渦扇發動機裡，風扇和高壓壓縮機如何各自以不同的速度旋轉？切換到「雙軸」，剖開橘色高壓外軸，就能看到穿過它的青色低壓內軸。

[![渦扇發動機剖面與多級葉列，點圖觀看 76 秒動畫](assets/cover.jpg)](https://youtu.be/cgh64F5nCqA)

## 探索模型

| 模式 | 觀察重點 |
| --- | --- |
| 整機 | 從進氣唇口沿著短艙轉到尾錐，調整外殼開口 |
| 剖視 | 對照多級壓縮機、環形燃燒室以及兩段渦輪 |
| 拆解 | 拖曳滑桿，把主軸與各模組分開，再逐步復位 |
| 氣流 | 追蹤外涵道氣流、核心氣流與高溫燃氣 |
| 雙軸 | 分辨低壓內軸與高壓外軸連接的轉子 |

點選模型或從 11 組零件中選擇一組。風扇可單獨顯示一片葉片，壓縮機與渦輪可拆成單級，對照動葉和靜葉。播放 76 秒自動導覽可依序看完 12 段示範。

- 拖曳旋轉，滾輪或雙指縮放，Shift 加拖曳可平移。
- 空白鍵切換播放與暫停，左右方向鍵切換零件或章節，Esc 返回整機。
- 離線使用時請下載並開啟 [docs/index.html](docs/index.html)。互動模式使用 WebGL 2，無法啟用時會顯示預先渲染的靜態視圖。
- [assets/turbofan.glb](assets/turbofan.glb) 內含 16 秒的整機運轉、分離與復位動畫，可匯入支援 glTF 2.0 的編輯器。

## 開發與建置

網頁的幾何、材質、動作和文字都已收在單一 HTML，使用者不需要啟動伺服器。修改原始碼時，請使用 Node.js 22.13 以上版本及 npm。

```sh
npm install
npm run build
npm run model
npm test
```

| 路徑 | 內容 |
| --- | --- |
| `src/engine.mjs`、`src/light.mjs` | 參數化葉片、旋轉體、零件分群與金屬材質 |
| `src/scenes.mjs`、`src/motion.mjs` | 剖面、拆解位移、攝影機、氣流和動畫時間軸 |
| `src/panel.mjs`、`src/app.mjs`、`src/webgl.mjs` | 視角、操作及即時繪圖 |
| `src/gltf.mjs` | 產生 GLB 幾何、材質和動畫軌 |
| `src/render.cpp`、`src/movie.mjs`、`src/sound.py` | 影片渲染、繁體中文標示及合成音效 |
| `tests/` | GLB 載入、幾何、控制項狀態及無 WebGL 時的替代畫面測試 |

若修改了模型，可先執行 `npm run thumbnails`，接著執行 `npm run build` 更新零件縮圖和網頁。縮圖產生器需要 C++17、Bash 及支援 WebP 的 Python Pillow。

### 選用的影片輸出

影片製作使用 macOS 的蘋方繁體與 Avenir Next 系統字型。準備 C++17、Python 3、NumPy、Pillow 及支援 libx264 和 AAC 的 FFmpeg，再執行 `npm run movie`。影片會輸出到 `dist/turbofan.mp4`，格式為 1920 × 1080、每秒 30 格、立體聲。其他平台可在 `src/font.py` 指定當地可用的字型與字型索引。

GitHub Pages 使用 `main` 分支下的 `/docs` 目錄。更新互動模型時，請一併提交建置後的 HTML。

## 模型範圍與原理參考

本專案以民航雙軸高涵道比渦扇為例。幾何、級數、葉片數、轉速、配管和氣流均為教學示意。流線僅表示氣流路徑，未進行流體力學模擬，模型也未對應特定量產機型。

- [NASA Glenn · 渦扇發動機](https://www.grc.nasa.gov/www/k-12/BGP/aturbf.html)
- [NASA Glenn · 軸流壓縮機](https://www.grc.nasa.gov/www/k-12/airplane/caxial.html)
- [NASA Glenn · 燃燒室](https://www.grc.nasa.gov/www/k-12/airplane/burnth.html)
- [NASA Glenn · 渦輪](https://www.grc.nasa.gov/www/K-12/BGP/powturb.html)
