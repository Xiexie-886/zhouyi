# AGENTS.md

## 项目定位
**周易** —— 纯本地离线的每日算卦应用（无外接大模型、无网络依赖），内置六大传统与现代占卜体系的完整算法与离线详断：
- 周易六十四卦（写实古铜钱摇卦、全 64 卦大象传、朱熹变占法）
- 梅花易数（时间/报数起卦、月令旺衰、体用生克、万物类象）
- 小六壬（农历/三数起课、三宫流转、五行脉络、六维实断）
- 大六壬（十二宫天地盘、四课、九宗门三传、十二天将、旬空）
- 每日灵签（摇筒求签、典故签诗、解曰、宜忌、仙机六断）
- 塔罗占卜（22 张大阿卡纳雕刻版画中文卡组、正逆位、单牌/三牌阵）

## 平台与通用适配
- **Android 通用适配**：Capacitor 封装原生 Android 工程（包名 `com.zhouyi.daily`，应用名 `周易`，支持 Android 8.0+ / API 26+ 全机型）。
  - `EdgeToEdge` 沉浸式全面屏，并通过原生 `WindowInsets` 动态注入 `--safe-top / --safe-bottom / --safe-left / --safe-right`，兼容各类挖孔屏、刘海屏、水滴屏、折叠屏、手势导航条与传统三键虚拟导航栏。
  - 系统返回键在非首页自动回到「今日」页。
  - 支持原生触感震动反馈（设置页可一键关闭）与摇一摇起占（可关闭）。
- **iPhone / iPad 支持**：
  - 内置完整 PWA 离线支持（`manifest.webmanifest`、`sw.js`、`apple-touch-icon.png`、iOS 13+ 运动传感器权限引导），支持 Safari 添加到主屏幕离线使用。
  - 内置 Capacitor iOS 配置与 GitHub Actions 云端自动编译 `.ipa` 工作流。
- **隐私与存储**：所有占卜记录与「所问」备忘均仅保存在本机 `localStorage`。

## 视觉与设计原则（极简风）
- **整体风格**：极简玻璃风，默认保持**宣纸黛青·典雅白**纯白卡片与低饱和深黛青点缀（设置页支持手动切换深墨蓝）。
- **App 图标**：偏蓝调白底 + 简洁竖向圆角矩形 + 竖排「周易」二字。
- **克制排版**：
  - 不使用冗余的顶部大 Title 栏。
  - 底部固定 4 栏悬浮玻璃导航（今日 / 占卜 / 记录 / 设置），导航图标统一使用极简单色线性 SVG。
  - 占卜页顶部 6 大体系单行横向滑动；「所问」记事功能统一放在「记录」页内联编辑。
  - 摇卦使用写实古铜钱镂空素材；卦象采用古典矢量 SVG 卦画；塔罗采用午夜蓝香槟金雕刻版画中文 SVG 卡组。

## 常用命令
- 运行引擎测试：`npm test`
- 重新生成图标：`npm run icons`
- 同步前端到 Android：`npx cap copy android`
- 编译固定签名 Release APK（使用 Android Studio 内置 JBR，依赖本机 gitignored 的 `android/keystore.properties` 与 `android/keystore/zhouyi-release.jks`）：
  ```powershell
  Set-Location android
  $env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
  .\gradlew.bat assembleRelease --no-daemon
  ```
  > 注：本机 `debug` 与 `release` 构建均自动复用同一把 Release 签名证书，确保不同工具（AGY / Codex）与 GitHub Actions 云端发布包签名完全一致，支持直接覆盖更新。
