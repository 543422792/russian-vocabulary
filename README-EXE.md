# EXE 打包说明

这个项目已添加 Electron 桌面壳，可以打包为 Windows 可执行版本。

## 新增内容

- `package.json`: Electron 依赖和打包脚本
- `electron/main.js`: 桌面窗口入口，加载现有静态网站

## 本地调试

先安装依赖：

```bash
npm install
```

启动桌面版：

```bash
npm start
```

## 打包 Windows 版本

```bash
npm run pack:win
```

输出目录：

```text
release/RussianVocabularyStudy-win32-x64/
```

其中会包含可直接运行的 `RussianVocabularyStudy.exe`。

## 重要说明

- 这个项目目前是静态网站桌面化，不依赖后端服务。
- 用户数据仍然保存在本地 Electron 环境的存储里。
- 俄语发音依赖系统语音引擎；在 Windows 上建议先确认系统已安装俄语语音包。
- 在 macOS 上执行 `pack:win` 可能因为平台工具链差异失败；如果失败，建议在 Windows 机器上运行同样的打包命令，或使用 Windows CI 打包。
