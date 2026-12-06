# 界面截图

本目录包含由本地运行版本**实拍**的界面截图（`agent-browser` 驱动 Chromium；桌面视口 1280×620，移动视口 390×844 @2x）。所有截图均为当前版本的浅色主题，示例作品为三篇英文公版小说。

| 文件 | 内容 |
| --- | --- |
| `01-home.png` | 首页：Hero 插画 + 三种模式卡 + 示例说明 + 左侧参数面板（整页） |
| `02-whole.png` | 整部作品模式：*The Great Gatsby* 作品档案（作者 / 时代 / 体裁 / 文本状态 / 许可） |
| `03-close.png` | 细读模式：修辞与写作策略表（比喻 / 拟人 / 反问 / 对比 / 夸张，标 **程序实测**，证据为英文短引） |
| `04-compare.png` | 比较阅读矩阵：“The Story of an Hour” × “The Yellow Wallpaper”，每格带证据标签 |
| `05-mobile.png` | 移动端（390×844）单列布局 |

## 重拍命令

```bash
npm run dev     # 另开终端

agent-browser open http://localhost:5173
agent-browser screenshot docs/screenshots/01-home.png --full        # 整页
agent-browser eval "document.querySelectorAll('.hero__cta button')[0].click()"   # 整部作品
agent-browser screenshot docs/screenshots/02-whole.png              # 视口截图
agent-browser eval "document.querySelectorAll('.hero__cta button')[1].click()"   # 细读
agent-browser eval "(()=>{const el=[...document.querySelectorAll('h4')].find(e=>e.textContent.includes('修辞'));window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-150);return 'ok'})()"
agent-browser screenshot docs/screenshots/03-close.png
agent-browser set viewport 390 844 2                                # 移动端
agent-browser open http://localhost:5173
agent-browser screenshot docs/screenshots/05-mobile.png --full
```

或用 Playwright：`npx playwright screenshot --full-page --viewport-size=1440,900 http://localhost:5173 01-home.png`。
