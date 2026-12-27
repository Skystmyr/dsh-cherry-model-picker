# dsh-cherry-model-picker

**Cherry Studio 风格的 DeepSeek Harness（DSH）模型选择器**：按模型家族自动分组、能力标签筛选、版本号倒序、自定义分组，并内置智能体团队协作（agent-team）开关。

## 功能

- **自动家族分组**：按模型家族/品牌自动归组（DeepSeek、Gemini、Claude、GPT/OpenAI、Qwen、GLM、Kimi、MiniMax、Grok、Doubao、Llama、Mistral、Hunyuan、StepFun…），未知品牌按名字前缀自动成组；渠道以后更新新模型时，会自动落入对应分组，不再默认堆在最下面。
- **按名称后缀分组（默认）**：按模型显示名最后一个 `·`、`・`、`•` 或 `∙` 后面的文字自动分组，并以该文字命名，例如 `Gemini Helium · Gemini Web` 归入「Gemini Web」。后缀比较不区分大小写，连续空格视为一个空格；没有后缀的模型归入「其他模型」。
- **模型品牌图标**：从模型名称或 ID 识别品牌，在各分组模式下显示对应标志。图标来自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，随插件一起加载。
- **其他分组模式**：按家族、按渠道、自定义关键词规则。分组可折叠并显示模型数量。
- **分组自定义排序**：点击模式栏右侧「排序」进入精简分组列表，支持拖动 `⋮⋮`（含边缘自动滚动）或点击置顶 / 上移 / 下移调整顺序；按名称后缀、按家族、按渠道各自记忆顺序，自定义分组直接同步规则顺序。新出现的分组会自动排在已排序分组之后（若「其他模型」或家族模式的 `Other` 在末尾则排在其前）；前三种模式支持二次确认「恢复默认排序」。
- **能力标签筛选**：视觉 / 音频 / 视频 / 推理 / 工具 / 联网 / 免费，可多选。
- **版本号倒序**：点分版本逐段比较（`GLM-5.10` 排在 `GLM-5.9` 之上），同族归并、忽略厂商路径与日期/倍率后缀。
- **搜索、收藏、键盘导航**：`↑` `↓` `Home` `End` `Enter` `Esc`；收藏置顶 + 「仅看收藏」。
- **打开自动居中当前模型**：再次打开菜单时，当前选中的模型会滚到列表中间显示，上下都有其他模型方便继续选，不再回到首位。
- **模型名与思考等级统一文字**：模型按钮和推理强度都用同号文字显示（13px）；窄宽度下不再把模型切成图标。
- **主题自适应与可读性**：模型和推理强度按钮跟随 DSH 主题配色，使用不透明底色，并检查普通及悬停状态的文字对比度；切换主题时自动更新。
- **推理强度（Effort）**：紧挨模型按钮的档位下拉，菜单被 Portal 到 `document.body`，不会被输入栏裁切。
- **智能体团队协作（agent-team）**：内置入口行 + 设置面板与开关（读取同一个 `agentTeam` 会话投影，调用同一个 `remote.agentTeams.setEnabled` 接口；关闭前有确认提示）。
- **偏好只存本地**：分组模式、分组顺序、折叠状态、收藏、自定义分组保存到浏览器 `localStorage`（`dsh-cherry-model-picker.prefs`），不修改任何渠道配置。

## 安装

要求 DSH `>=0.3.0-rc.4`（`engines.dsh` 为 `>=0.3.0-rc.4`）。

```sh
dsh plugin --profile desktop add github:Skystmyr/dsh-cherry-model-picker
```

- 桌面端用 `--profile desktop`，Web 用 `--profile web`（换成你正在用的 profile 即可）。
- 装完重启 DSH（或刷新页面），输入框下方的模型按钮就会变成新的分组选择器。
- 卸载：`dsh plugin --profile desktop remove dsh-cherry-model-picker`

## 使用

- **切换分组方式**：打开选择器，在顶部选择「按名称后缀 / 按家族 / 按渠道 / 自定义分组」。已保存的分组偏好继续生效。
- **自定义分组规则**：点底部「配置分组规则」，填分组名 + 关键词（逗号分隔，如 `claude, deepseek, codex`）；之后渠道更新的新模型命中关键词就自动归入该组，没命中的归入「其他（自动归类）」。
- **能力筛选**：点顶部的能力胶囊（视觉 / 推理 / 工具 / 联网 / 免费…）。
- **收藏**：点模型左侧 ☆；收藏会出现在「常用收藏」分组。
- **智能体团队协作**：点菜单底部「智能体团队协作」进入设置面板，开关即可。

## 原理 / 注意事项

- 本插件接管 `conversation.input.model` 单槽位（`priority: -1000`），直接读全局 model catalog（`modelDirectories.catalog.store`），不注册任何 provider。
- 因为独占该槽位，**不能与其他模型选择器插件同时启用**（例如 `dsh-model-sorter`，请先停用）。
- 其它依赖内置 `conversation.input.model.options` / `conversation.input.model.pane` 子槽位的扩展项在本插件启用时不会显示；`agent-team` 的入口与面板已在本插件内实现。
- 数据（group/filter/favorite）仅保存在浏览器本地；卸载插件后恢复原生选择器。

## 文件结构

```
client.js         浏览器半（模型选择器、分组、筛选、agent-team 开关）
index.js          Host 半（空实现，不注册 provider）
cordis.patch.yml  插件 patch 行
locale/           中英文插件描述（meta.title / meta.description）
icon.svg          插件图标
```

## License

[MIT](./LICENSE)
