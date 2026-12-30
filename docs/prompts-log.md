# Blender MCP 實戰建房 Prompt 與技術驗證紀錄（prompts-log.md）

> 實測環境：macOS (arm64) + **Blender 5.2.1 LTS** + **Antigravity Blender MCP (addon v2.11, protocol v23)**
> 費用驗證：**0 點數 / $0**（全程僅使用 `get_addon_status`、`get_scene_info`、`execute_blender_code`、`search_assets`、`import_asset`、`look` 與本機 `BLENDER_EEVEE` 渲染）

---

## Step 3：連線與開啟免費素材庫驗證

### 使用者端操作發現（已納入第 3 章必教重點）
1. 初次未啟動 Server 時，`get_addon_status` 回傳：
   `Could not connect to Blender at localhost:9876. Make sure Blender is open and the addon's server is started (3D Viewport sidebar → MCP for Blender → Connect to MCP server).`
2. 連線成功後，預設所有外部素材庫皆為 `"off"`：
   `"libraries": { "polyhaven": "off", "sketchfab": "off", "polypizza": "off" }`
   呼叫 `search_assets` 會收到明確提示：
   `Poly Haven is switched off. Ask the user to tick it in the MCP for Blender sidebar in Blender (press N in the 3D Viewport).`
3. 在 Blender 右側欄勾選 **Poly Haven** 後無須 API Key 即可搜尋與匯入 CC0 模型。

### 驗證 Prompt（給學員複製）
```text
請幫我檢查 Blender MCP 的連線狀態、目前使用的 Blender 版本、確認 Poly Haven 免費素材庫是否已開啟，並列出目前場景裡所有的物件。
```

---

## Step 6a：建立 4×4m 房間外殼（地板、兩面牆、窗洞、窗框）

### 定稿 Prompt
```text
請先清空預設場景，幫我建立一個 4×4 公尺、牆高 2.8 公尺的小房間角落：
1. 地板：深淺交錯的溫潤木條地板，上表面貼齊 Z = 0。
2. 牆壁：後方（+Y）與左側（-X）兩面奶油米色牆壁，底部加上白色踢腳板。
3. 窗戶：在左牆中央偏上挖出一個 1.6×1.3 公尺的真實窗洞（不要只貼方塊在牆上），加上白色窗框、十字窗欞與窗台板。
完成後請先架設一盞基本日光與相機拍一張預覽給我看。
```

### 技術細節與 Blender 5.2 踩坑筆記
- 渲染引擎枚舉值在 Blender 5.2.1 為 `('BLENDER_EEVEE', 'BLENDER_WORKBENCH', 'CYCLES')`。
- 輸出格式枚舉位於 `scene.render.image_settings.bl_rna.properties["file_format"]`（而非 `RenderSettings`）。
- 材質顏色必須透過 `next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")` 設定（不可用節點名稱，避免語系問題）。
- 窗外若有發光背景板（`Window_Sky_Backdrop`），需設 `visible_shadow = False`，否則會擋住窗外斜射進來的太陽光。
- 產出截圖：`public/img/lessons/06a-room-shell.png`

---

## Step 6b：搜尋並匯入 Poly Haven 免費家具 + 比例接地校正

### 定稿 Prompt
```text
請從 Poly Haven 免費素材庫搜尋並匯入以下 1k 解析度家具，建立各自的父物件方便之後微調，並依照 world_bounding_box 把所有家具貼齊地板或桌面（不可浮空或穿牆）：
1. 一張木框單人扶手椅，放在窗邊地毯上，微朝房間中心旋轉。
2. 一張木頭小邊桌，放在扶手椅左側靠窗位置（離牆至少 25 公分）。
3. 一盞工業風小檯燈與一個橘色馬克杯組，精準貼齊放在小邊桌桌面上。
4. 一座木製九宮格展示書架，背面貼齊後牆踢腳板，並在三個格子內整齊擺放約 15 本書，書架頂端放一盆小型多肉植物。
5. 一盆中型陶盆植物放在左前方陽光角落，再幫窗戶加上鼠尾草綠窗簾、地毯與後牆簡約畫框。
```

### 實際採用的 Poly Haven CC0 素材清單
| 角色 | Poly Haven ID | 原始尺寸 (W × D × H) | 授權 |
| --- | --- | --- | --- |
| 單人扶手椅 | `modern_arm_chair_01` | 0.82m × 0.99m × 1.02m | CC0 |
| 木質小邊桌 | `side_table_01` | 0.55m × 0.45m × 0.55m | CC0 |
| 九宮格木書架 | `wooden_display_shelves_01` | 1.08m × 0.37m × 1.56m | CC0 |
| 中型觀葉盆栽 | `potted_plant_02` | 0.70m × 0.66m × 0.84m | CC0 |
| 小型多肉盆栽 | `potted_plant_04` | 0.17m × 0.19m × 0.27m | CC0 |
| 關節小檯燈 | `industrial_pipe_lamp` | 0.18m × 0.26m × 0.36m | CC0 |
| 裝飾書本組 | `decorative_book_set_01` | 精簡保留 15 本排入書架格（Z = 0.41 / 0.79 / 1.17m） | CC0 |

- 搭配 `execute_blender_code` 自建低多邊形配件：雙色編織地毯（`Rug_Border` / `Rug_Center`）、鼠尾草綠百褶窗簾（`Curtain_*`）、Blender 橘陶瓷咖啡杯盤組（`Cup_Root`）、木框太陽掛畫（`Wall_Art_*`）。
- 產出截圖：`public/img/lessons/06b-furniture-placed.png`

---

## Step 7 素材：刻意保留的「AI 初版常見錯誤」對照

為了讓第 0 章與第 7 章能真實展示 AI 初版常犯的三種空間錯誤，實際在同場景拍攝了錯誤對照圖：
1. **浮空問題**：扶手椅未扣除地毯與自身最低點，懸浮於地面上方 30 cm。
2. **穿模與比例失真**：邊桌卡入左牆（`X = -1.92`）、中型盆栽放大 1.85 倍擋在畫面正中央、書本散落地面。
3. **生硬冷光**：單一冷白點光源（`Cold_Test_Light`）造成死黑陰影。
- 產出截圖：`public/img/lessons/07-before-mistakes.png`

---

## Step 6c & 6d：暖色自然窗光、材質補光與相機構圖

### 定稿 Prompt
```text
目前只有一盞太陽燈，室內陰影太暗。請幫我調整成溫暖療癒的午後咖啡廳光線並架好相機：
1. 窗外主光（Sun）：暖金色（約 3500K），斜射進左窗。
2. 窗戶補光（Area Light）：在窗洞內側加一盞 1.5×1.2m 的暖白區域光往室內柔和補光。
3. 室內環境漫射：在天花板與相機側各加一盞大面積低強度柔和補光，消除死黑陰影但保留立體感。
4. 檯燈點光：在檯燈燈泡位置加一盞暖橘色 Point Light 並讓燈泡微發光。
5. 相機：設為 36mm 焦距，從右前方往窗邊扶手椅角落拍，讓畫面剛好填滿房間內景，不要拍到地板外的黑邊。
```

### 最終產出檔案驗證
- 步驟 6c 燈光圖（1280×720）：`public/img/lessons/06c-lighting-materials.png`
- 步驟 6d 近景特寫（1200×1000）：`public/img/lessons/06d-camera-closeup.png`
- 第 2 章四視角教學圖：`public/img/lessons/02-four-angles.png`、`public/img/lessons/02-solid-viewport.png`
- 畢業作品主渲染圖（1600×1000, Eevee 64 samples）：`public/img/final-render.png`
- Blender 原始專案檔：`docs/cozy-room.blend`
- 網頁通用 3D 模型檔：`public/models/room.glb`
