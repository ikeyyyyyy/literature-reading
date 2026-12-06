# 截图目录（占位说明）

本仓库**尚未包含实际截图**：构建环境中无法下载 Chromium（下载三次均超时），因此没有生成界面截图。
为避免"README 说有截图、仓库里却没有"的失真，这里只保留命名约定与取图步骤。

## 取图步骤（任选其一）

**方式 A：浏览器自带**

1. `npm run dev`，打开 http://localhost:5173
2. F12 打开开发者工具 → `Ctrl+Shift+P` → 输入 `Capture full size screenshot`
3. 按下面命名保存到本目录

**方式 B：Playwright**

```bash
npx playwright install chromium
npx playwright screenshot --full-page --viewport-size=1440,900 http://localhost:5173 01-home.png
# 点击"一键体验整部作品"后再次截图 → 02-whole.png
```

**方式 C：agent-browser（如已安装）**

```bash
agent-browser open http://localhost:5173
agent-browser screenshot --full-page
agent-browser close
```

## 命名约定

| 文件 | 内容 |
| --- | --- |
| `01-home.png` | 首页：Hero 插画 + 三种模式卡 + 左侧参数面板 |
| `02-whole.png` | 整部作品模式结果（时间线 / 关键转折 / 人物表） |
| `03-close.png` | 细读模式结果（修辞"程序实测"条目标记 / 节奏 / 文本统计折叠区） |
| `04-compare.png` | 比较阅读矩阵（建议截 3 部作品、含"证据缺口"的状态） |
| `05-mobile.png` | 移动端布局（≤640px，可用 DevTools 设备模拟） |

截图建议使用浅色主题（IDE/系统均为浅色），与页面设计一致。
