# Literature Reading & Comparative Reading Guide

> 文学阅读与比较阅读指南 —— 面向语文 / 文学课堂的阅读指南生成器。
> 输入一部作品、一首诗、一段节选，或 2–3 部作品，得到**可教、可查、可讨论**的背景资料卡、阅读地图、比较矩阵、阅读任务与评价量规。

<p>
<a href="https://ikeyyyyyy.github.io/literature-reading/"><img alt="live demo" src="https://img.shields.io/badge/demo-online-059669" /></a>
<img alt="license" src="https://img.shields.io/badge/license-MIT-1d4ed8" />
<img alt="react" src="https://img.shields.io/badge/React-18-0f766e" />
<img alt="vite" src="https://img.shields.io/badge/Vite-5-2563eb" />
<img alt="tests" src="https://img.shields.io/badge/tests-60%20passed-059669" />
</p>

**在线演示**：<https://ikeyyyyyy.github.io/literature-reading/> ｜ **源码**：<https://github.com/ikeyyyyyy/literature-reading>

> 打开即可用，无需配置任何 API Key（默认走本地模板模式，分析深度受限但结构完整）。

---

## 目录

- [项目简介](#项目简介)
- [三种分析模式](#三种分析模式)
- [功能一览](#功能一览)
- [5 分钟本地运行](#5-分钟本地运行)
- [构建与测试](#构建与测试)
- [可选配置：DeepSeek / 检索 API](#可选配置deepseek--检索-api)
- [示例使用流程](#示例使用流程)
- [截图与界面说明](#截图与界面说明)
- [技术栈与目录结构](#技术栈与目录结构)
- [GitHub Pages 部署](#github-pages-部署)
- [GitHub 发布步骤](#github-发布步骤)
- [隐私与版权声明](#隐私与版权声明)
- [设计假设](#设计假设)
- [已知限制](#已知限制)
- [验收演示说明（三种模式）](#验收演示说明三种模式)
- [测试覆盖](#测试覆盖)

---

## 项目简介

教师备课时最耗时的不是"找到一篇解读"，而是**判断哪条解读能落到文本上**。本项目把这件事拆成可执行的流程：

1. **先建档**：作者、时代、体裁、版本、关键争议，逐条标注「原文事实 / 二手解读 / 模型推断」。
2. **再画图**：整部作品给出转折点、时间线、人物关系；具体篇章给出修辞、节奏、视角、意象。
3. **后对照**：2–3 部作品在 9 个维度上逐格取证，每格独立，不允许用一部作品的证据顶替另一部。
4. **落到课堂**：读前/读中/读后问题、小组任务、写作提示、差异化建议、四维评价量规。

核心原则是**不编造**：

- 没有原文 → 修辞、节奏等"文本层"结论直接标注「待核验」，不做推测性断言；
- 没有联网 → 全部背景信息标注「未联网核验」，并列出待核验项；
- 没有内置档案 → 只给框架与问题，不虚构情节、人物、页码、引文。

同时它**在没有 API Key 的情况下也能完整跑通三种模式**，因为细读分析的真凭实据来自程序对用户原文的真实统计（句长分布、人称代词、意象频次、复沓短语、修辞标记检出）。

---

## 三种分析模式

| 模式 | 输入 | 输出重点 | 示例 |
| --- | --- | --- | --- |
| **整部作品总体阅读** | 作品名 + 作者 +（可选）原文 | 关键转折点、故事时间与叙事顺序、人物性格与关系网、结构、主题、冲突、结局 | *The Great Gatsby*（Fitzgerald, 1925） |
| **具体篇章细读** | 作品名 + 篇章/诗歌名 + 原文片段 | 修辞手法与效果、句长与节奏、写作策略、叙述视角、语气变化、意象与结构安排 | “The Story of an Hour”（Chopin, 1894，**收录公版全文**） |
| **比较阅读** | 2–3 部作品/篇章 | 9 维比较矩阵（主题、叙事手法、体裁、人物塑造、视角、结构、语言风格、文化语境、价值取向）+ 证据均衡检查 | “The Story of an Hour” × “The Yellow Wallpaper” |

> 三篇示例均为**英文小说且已进入公有领域**；中文解读 + 英文原文短引，适合英语文学课、比较文学通识课与双语阅读课。

三张模式卡在页面顶部可直接切换；每个模式都有「一键体验」按钮，预置示例可直接看到完整结果。

---

## 功能一览

**输入与资料管理**

- 作品名、作者、篇章/节选、体裁、时代/版本、阅读目标、学生水平、输出语言、分析深度
- **中英双语文本统计**：中文按“字”、英文按“词”计算句长与人称（英文断句自动跳过 Mr. / Mrs. 一类缩写，不会被切碎）
- 原文上传：**PDF（pdf.js）/ DOCX（mammoth.js）/ TXT**，全部在浏览器端解析，不上传服务器
- 解析结果进入可编辑文本框，允许手动修正/粘贴兜底
- 扫描版 PDF（无文字层）会明确提示"请改用文字版或手动粘贴"，不会假装解析成功
- 支持粘贴参考资料、书评、学术观点与 URL 列表，作为"用户提供资料"参与生成

**检索与来源规范**

- 可选接入 **Tavily / Serper**（Key 仅存 localStorage）
- 未配置检索或调用失败 → 明确标注「未联网核验」，**不会声称已联网**
- 来源列表逐条给出：编号、名称、类别（原文事实/二手解读/模型推断）、链接、访问日期、核验状态
- 检索结果按权威度排序（.edu / .gov / 学术机构 / 出版机构优先），低质来源靠后并保留供教师判断

**分析与增强**

- 固定维度必备：背景信息、主题、结构、人物/叙述者、语言与风格、关键转折/节奏、阅读难点、阅读任务
- **自动补充 2–4 个维度**并说明理由（历史语境、象征系统、人物关系网、叙事视角、空间/环境、互文性、版本/翻译、批评争议、伦理议题、跨文化比较、声音与朗读…）
- 配置 DeepSeek 后增强「维度扩展 / 比较矩阵 / 讨论问题」，Prompt 强制要求"基于用户资料 + 检索来源 + 原文证据"
- 调用失败自动回退本地模板模式，并在结果顶部说明原因

**输出**

- 8 个模块：作品档案、背景资料卡、阅读地图、比较矩阵、补充维度、阅读支持、评价量规、来源与不确定性
- 每个模块可单独复制为 Markdown；整份可一键导出 `.md`
- 中文 / English / 双语三种输出语言

---

## 5 分钟本地运行

环境要求：**Node.js ≥ 18**（推荐 20/22）、npm ≥ 9。

```bash
# 1. 获取代码
git clone https://github.com/ikeyyyyyy/literature-reading.git
cd literature-reading

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
# 浏览器打开 http://localhost:5173

# 4. （可选）先跑一遍测试，确认环境正常
npm test
```

**不需要任何 API Key**，页面打开后点顶部「一键体验整部作品 / 体验细读 / 体验比较阅读」即可看到完整结果。

---

## 构建与测试

```bash
npm run build      # 类型检查 + 生产构建，产物在 dist/
npm run preview    # 本地预览构建产物（http://localhost:4173）
npm test           # 运行单元测试（Vitest，60 个用例）
npm run typecheck  # 仅类型检查
```

> `npm run build` 会先执行 `tsc --noEmit`，类型错误会直接中断构建。

---

## 可选配置：DeepSeek / 检索 API

所有 Key **只在浏览器 localStorage** 中保存，不进入代码、不进入构建产物、不上传到任何服务器（本项目没有后端）。

### DeepSeek（增强分析）

1. 页面左侧「增强配置（DeepSeek / 检索）」展开；
2. 填入 `sk-...`；模型默认 `deepseek-chat`；
3. 点击「生成阅读指南」。

- 接口：`POST https://api.deepseek.com/chat/completions`，`response_format: json_object`；
- 模型返回非法 JSON、超时（90s）或 HTTP 错误 → **自动回退本地模板模式**，并在结果顶部写明失败原因；
- 比较矩阵合并时校验"单元格数量 = 作品数量"，不匹配则丢弃模型矩阵、保留本地矩阵，避免证据错位。

### Tavily / Serper（联网检索）

1. 选择服务商并填入 Key；
2. 生成时会用「标题 + 作者 + 创作背景 / 主题 / 学术研究」构造检索式；
3. 结果写入来源列表（标记"检索命中，未逐条核读"）。

> ⚠️ 浏览器直连第三方 API 可能被 **CORS** 拦截。被拦截时界面会提示"检索失败，已回退为未联网核验"，不会伪造来源。若需稳定检索，建议自建一个极简代理（如 Cloudflare Worker）转发请求，并在 `src/services/search.ts` 中替换 `fetch` 地址。

---

## 示例使用流程

### 流程 A：整部作品（30 秒）

1. 点顶部 **「一键体验整部作品」**（载入 Fitzgerald *The Great Gatsby*）；
2. 结果包含：作品档案 → 4 条背景卡（禁酒令、东卵/西卵、限知叙述者、版本）→ 5 段时间线（顺叙 / 倒叙插叙 / 转述 / 预叙）→ 4 个关键转折 → 人物（Gatsby、Nick、Daisy、Tom、Jordan）→ 四段式结构 → 主题/冲突/结局；
3. 把「学段」从"高中"改为"初中"，重新生成 → 问题措辞与量规说明随之变化。

### 流程 B：细读（1 分钟）

1. 点 **「体验细读」**（载入 Chopin “The Story of an Hour” 公版全文，1,012 词 / 68 句）；
2. 观察「阅读地图 · 细读」：修辞表中标着 **程序实测** 的条目，是程序从原文中真实检出的（比喻 / 拟人 / 反问 / 对比 / 夸张 / 通感 / 反复），证据是**保留英文原样的短引**；
3. 展开底部「文本统计（程序实测）」：词数、句数、平均句长（14.9 词）、长短句占比、人称代词频次（he/she/they 117 次 vs I 3 次）、复沓短语（free ×5）；
4. 想试自己的文本：把任意一段英文小说/诗歌粘进「原文 / 节选」框，重新生成即可；中文文本会自动切回“按字统计”。

### 流程 C：比较阅读（1 分钟）

1. 点 **「体验比较阅读」**（“The Story of an Hour” × “The Yellow Wallpaper”）；
2. 查看 9 维矩阵：每格 = 该作品的判断 + 独立证据（收录全文的作品标“可逐字复核”，另一部标“转述 · 未联网核验”）；表格底部有"证据均衡检查"说明；
3. 点「+ 增加第 3 部作品」，填入任意作品名（如未收录的作者）→ 矩阵扩为 3 列，缺证据的格子明确标为「证据缺口」，并计入 balanceNote；
4. 点模块右上角「复制本模块」，或左下「导出 Markdown」拿到整份文档。

---

## 截图与界面说明

> 以下截图由本地运行版本实拍（`agent-browser` 驱动 Chromium，桌面 1280×900、移动 390×844），已随仓库提交，位于 `docs/screenshots/`。
>
> 重拍命令：
>
> 1. `npm run dev` → 浏览器打开 `http://localhost:5173`，按 F12 → Ctrl+Shift+P → 输入 `Capture full size screenshot`；
> 2. 或安装 Playwright 后：`npx playwright screenshot --full-page http://localhost:5173 docs/screenshots/01-home.png`。

| 文件 | 内容 |
| --- | --- |
| `docs/screenshots/01-home.png` | 首页：Hero 插画、三种模式卡、示例说明、左侧参数面板 |
| `docs/screenshots/02-whole.png` | 整部作品模式：《The Great Gatsby》档案（作者/时代/体裁/文本状态/许可） |
| `docs/screenshots/03-close.png` | 细读模式：修辞表（比喻/拟人/反问/对比/夸张，**程序实测** + 英文短引） |
| `docs/screenshots/04-compare.png` | 比较阅读矩阵：9 维 × 2 部作品，每格带证据标签 |
| `docs/screenshots/05-mobile.png` | 移动端（390×844）单列布局 |

![首页](docs/screenshots/01-home.png)
![细读：修辞实测](docs/screenshots/03-close.png)

**界面结构**

```
顶栏（品牌 / 锚点导航）
├─ Hero：一句话定位 + 3 个一键体验按钮 + 内联 SVG 插画（书 / 候鸟 / 放大镜）
├─ 三张模式卡（整部 / 细读 / 比较）
├─ 工作区
│  ├─ 左：模式说明 → 作品卡片（含上传/解析）→ 参数设置 → 参考资料 → 增强配置 → 生成/导出
│  └─ 右：结果区（元信息 chips → 生成说明 → 8 个可复制模块）
├─ 设计假设与已知限制 / 隐私与版权
└─ 页脚
```

配色为**蓝（结构、理性）+ 绿（阅读、生长）**，浅色主题；移动端（≤640px）单列，面板不再吸顶。

---

## 技术栈与目录结构

| 层 | 选型 | 说明 |
| --- | --- | --- |
| 构建 | **Vite 5** | 冷启动快，`base: './'` 直接适配 Pages 子路径 |
| 框架 | **React 18 + TypeScript（strict）** | 组件化、类型约束，无运行时框架依赖 |
| 解析 | **pdfjs-dist 4**（懒加载 worker）、**mammoth 1.13** | 全部在浏览器端，文件不出本机 |
| 测试 | **Vitest 2**（node 环境） | 纯函数引擎，无需 DOM |
| 样式 | 原生 CSS（CSS 变量 + 网格） | 无 UI 框架，便于审计与二次改色 |

```
literature-reading/
├─ .github/workflows/deploy.yml   # Pages 自动部署（构建 + 类型检查 + 测试）
├─ docs/screenshots/              # 界面截图
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts                 # base:'./' + vitest 配置
├─ LICENSE                        # MIT（标准全文）
├─ NOTICE.md                      # 示例文本版权状态与引用规则
├─ src/
│  ├─ main.tsx / App.tsx          # 入口与状态编排（来源构建、检索、增强、回退）
│  ├─ App.test.ts                 # 首屏冒烟渲染（无 DOM 环境）
│  ├─ types.ts                    # 领域模型：GuideResult / SourceRef / ReadingMap…
│  ├─ styles/app.css              # 蓝绿主题、响应式、表格/时间线/卡片
│  ├─ data/samples.ts             # 英文公版教学档案（Gatsby / Chopin / Gilman）+ 收录全文
│  ├─ engine/
│  │  ├─ textAnalysis.ts          # 句长/人称/意象/复沓/修辞检出（纯函数）
│  │  ├─ localGenerator.ts        # 本地模板引擎：三模式 × 学段 × 深度 × 语言
│  │  ├─ markdown.ts              # 整份/单模块 Markdown 导出
│  │  ├─ lang.ts                  # 中/英/双语渲染
│  │  ├─ textAnalysis.test.ts     # 26 个用例
│  │  └─ generator.test.ts        # 31 个用例
│  ├─ services/
│  │  ├─ extract.ts               # PDF / DOCX / TXT 浏览器端解析
│  │  ├─ llm.ts                   # DeepSeek Prompt、JSON 提取、结果合并与校验
│  │  └─ search.ts                # Tavily / Serper、权威度排序
│  ├─ components/
│  │  ├─ Illustrations.tsx        # Hero / 空状态 / 模式图标（内联 SVG）
│  │  ├─ Controls.tsx             # Field / Input / Segmented / Badge
│  │  ├─ WorkEditor.tsx           # 作品卡片 + 拖拽上传 + 解析提示
│  │  ├─ SettingsPanel.tsx        # 参数、参考资料、API 配置、生成/导出
│  │  └─ ResultPanel.tsx          # 8 个结果模块 + 模块级复制
│  └─ hooks/useLocalStorage.ts
└─ dist/                          # 构建产物（已 gitignore）
```

---

## GitHub Pages 部署

### 方式一：GitHub Actions（推荐，仓库已内置）

1. 把代码推到 GitHub 的 `main` 分支；
2. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（**必须先做这一步**，否则 `deploy-pages` 会报 `Resource not accessible by integration`）；
3. 推送后 Actions 会自动执行 `npm ci` → `typecheck` → `test` → `build` → 发布；
4. 访问 `https://ikeyyyyyy.github.io/literature-reading/`（仓库 Settings → Pages 里的实际地址为准）。

> `vite.config.ts` 中 `base: './'` 使用相对路径，**无需**改成 `/<repo>/`，部署在项目子路径或自定义域名根路径都可以。

> Pages 仅在 **Actions 首次运行成功 + Pages Source 设为 GitHub Actions** 后才可访问；在此之前该地址会返回 404，属正常现象。

### 方式二：手动发布 dist

```bash
npm run build
npx gh-pages -d dist          # 或手动把 dist/ 内容推到 gh-pages 分支
```

### 方式三：任意静态托管

`dist/` 是纯静态文件，可直接拖到 Netlify / Vercel / Cloudflare Pages / 对象存储。

---

## GitHub 发布步骤

本仓库地址：**<https://github.com/ikeyyyyyy/literature-reading>**（已推送 `main` 分支）。

```bash
git clone https://github.com/ikeyyyyyy/literature-reading.git
cd literature-reading
npm install && npm run dev
```

若你要 fork 到自己账号重新发布：

```bash
# 1. 在 GitHub 新建空仓库（不要勾选 README/LICENSE）
#    假设仓库地址为 https://github.com/<your-name>/literature-reading.git

# 2. 关联远程并推送
git remote add origin https://github.com/<your-name>/literature-reading.git
git branch -M main
git push -u origin main

# 3. 开启 Pages（见上一节），等待 Actions 首次运行完成
```

提交前自检：

```bash
git status                 # 确认 node_modules / dist 未被跟踪
git ls-files | grep -iE "\.env|key|secret"   # 应无输出
npm test && npm run build  # 全绿再推
```

> 如果你没有 GitHub 账号权限或无法实际推送，请只完成本地仓库与全部文件，并如实说明"尚未推送"——**不要声称已发布**。

---

## 隐私与版权声明

**隐私**

- 无后端、无数据库、无埋点统计。原文解析（PDF/DOCX）全部在浏览器内存中完成，不会上传。
- API Key 只写入 `localStorage`（键名 `lrg.deepseek.key` / `lrg.search.key`），清除浏览器数据即删除；页面明确提示该存储方式的风险（公用电脑请勿保存）。
- 生成的指南只存在于当前页面与你的剪贴板/下载文件中。

**版权**

- 仅可上传**你拥有使用权**的材料。
- 本工具**不输出长段受版权保护的原文**：引用一律为短引（中文 ≤40 字 / 英文 ≤16 词）并标注位置；无原文时只给转述。
- 示例使用（三篇均为公有领域英文小说）：
  - *The Great Gatsby*（Fitzgerald, 1925；作者 1940 年去世，中国 / 美国 / 欧盟均已公版）：**不含原文**，仅人工整理的教学元信息（结构、人物、转折、常见争议）；
  - “The Story of an Hour”（Chopin, 1894）：**收录全文**（据 Kate Chopin International Society 校勘文本，1895 年 *St. Louis Life* 重刊版），故细读统计与短引可逐字复核；
  - “The Yellow Wallpaper”（Gilman, 1892）：**不含全文**（约 6,000 词，建议课堂使用完整版本），仅元信息与转述。
- 生成内容可能包含模型推断，用于命题、发表或正式出版前必须人工核验。
- 许可与逐条版权说明见 [LICENSE](LICENSE)（MIT，覆盖源代码与教学整理文字）与 [NOTICE.md](NOTICE.md)（示例文本版权状态）。

---

## 设计假设

1. **"整部作品"模式默认没有原文**（教师通常不会上传整本书），因此结构/人物/背景来自内置教学档案与模型知识，全部标注为"模型推断 / 待核验"，不提供页码。
2. **细读模式的价值在于可复核**：所有文本层结论都能回到句长、人称、意象频次、修辞标记等可重算的统计，因此优先输出"程序实测"而非感想。
3. **比较阅读的公平性优先于丰富度**：宁可留空并标"证据缺口"，也不让一部作品的证据填进另一部作品的格子。
4. **中英统计单位不同**：中文按字、英文按词（阈值同为“短句 ≤8、长句 ≥30”），避免英文长句被误算成“一句话几百字”；英文断句会屏蔽 Mr./Mrs./Dr. 等缩写与人名缩写。
5. **本地模板模式的中英分工**：英文覆盖任务、问题、量规、提示语等"生成性文本"；人物、结构、背景等作品专有内容保留中文源文本，便于与原文对照。需要全英文输出时配置 DeepSeek。
6. **不引入 UI 框架**：项目需要长期被教研团队二次修改，原生 CSS 变量比组件库更容易改配色与排版。
7. **不做账号体系**：课堂场景下"打开即用"比"登录后同步"更重要；需要留存时导出 Markdown。

---

## 已知限制

- **内置档案只覆盖 3 部英文小说**（1 部仅元信息 + 1 部收录全文 + 1 部仅元信息）。未收录作品只给框架，不编造情节；也可直接粘贴原文，走统计路径。
- **统计式分析不等于细读**：程序能告诉你"平均句长 14.2 字、复沓'她说'3 次"，但不能替代你对反讽的判断。
- **扫描版 PDF 无文字层**：需要先 OCR，或手动粘贴关键段落。
- **浏览器直连第三方 API 可能被 CORS 拦截**（Tavily / Serper / DeepSeek）。失败会明确回退，不会伪造来源；稳定使用建议自建代理。
- **比较矩阵的"洞察"列是程序化的课堂切入口**，不是对两篇文本关系的断言——后者需要教师基于证据自行提炼。
- **未实现的功能**：多用户协作、历史记录、PDF 导出、图片/图表自动生成、繁体/其他语种界面。
- **移动端**大表格需要横向滚动（已加 sticky 首列）。

---

## 验收演示说明（三种模式）

| 验收项 | 如何验证 |
| --- | --- |
| 5 分钟内本地运行 | 见 [5 分钟本地运行](#5-分钟本地运行)：`git clone` → `npm install` → `npm run dev` |
| 三种模式均可演示 | 顶部三个「一键体验」按钮，分别载入整部作品 / 细读 / 比较阅读的完整结果 |
| 背景信息有来源列表或明确"未联网核验" | 结果第 01、02、08 模块；顶部 chips 显示「未联网核验」 |
| 无编造来源、页码、引文 | 测试 `不编造页码与引文` 断言全文不含"第 N 页 / p.N"；来源表 URL 为空时显示 `—` |
| 比较阅读有矩阵且每部作品有证据 | 第 04 模块 9 维 × N 列，每格含「证据：…」；3 部作品时缺口标为「证据缺口」 |
| 细读确实分析修辞/节奏/写作策略 | 第 03 模块「修辞与写作策略」中标 **程序实测** 的条目 + 「视角、语气与节奏」+ 可展开的文本统计 |
| 整部作品确实分析关键转折/时间顺序/人物性格 | 第 03 模块「时间线与叙事顺序」「关键转折」「人物性格与关系」 |
| 改学段/深度/比较对象后结果变化 | 学段：问题措辞 + 量规标注学段；深度：条目与问题数量（3/4/6）；比较对象：矩阵列数与缺口数 |
| 无 Key 仍可运行并标注模板模式 | 顶部 chip「本地模板模式」+ 生成说明第一条 |
| 页面无严重布局问题 | 桌面两栏 / 平板单栏 / 手机单列；表格横向滚动 + sticky 首列 |
| 仓库无密钥、无隐私、无侵权素材 | `.gitignore` 排除 `.env`；示例为三篇**英文公版**作品（1 篇收录公版全文，2 篇仅元信息） |

---

## 测试覆盖

```bash
npm test
```

`60 passed`，覆盖三块：

**`textAnalysis.test.ts`（26）** — 中英语言判定；中文断句与英文断句（含 Mr./Mrs. 缩写不被切断）；字/词计数；英文人称判定与“零星 I 不算交织”；英文按词统计的句长区间；意象（window/door/sky）与复数覆盖；中文复沓与英文反复（free ×5）、虚词组合不被当成复沓；英文比喻短引保留空格；无特征文本不硬造结果；段落占比切分。

**`generator.test.ts`（31）** — 三模式结构完整性；Great Gatsby 的时间线/转折/人物；未知作品只给框架；细读的修辞实测与"无原文不伪造"；比较矩阵 2 部/3 部的取证与缺口；收录全文的作品证据标注；深度与学段改变输出；中/英/双语切换；检索关闭时不得声称联网；Markdown 导出（统计单位为“词”）；DeepSeek 合并的合法/非法/错位校验。

**`App.test.ts`（3）** — 用 `react-dom/server` 做首屏冒烟渲染，确保在无 DOM 环境下不会白屏，并断言首屏不出现"已联网检索"。

---

## Roadmap

- [ ] 内置档案扩充为可导入的 YAML（教研组自维护）
- [ ] 课堂模式：把问题投射成逐页幻灯片
- [ ] 导出 DOCX / 打印样式
- [ ] 为比较矩阵增加"证据均衡度"自动评分
- [ ] 繁体中文与日文界面

---

<p align="center"><sub>MIT License · 生成内容需人工核验 · 请勿上传无权使用的材料</sub></p>
