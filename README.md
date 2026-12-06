# 陆仁贾PD · 技术博客

一个纯静态的个人技术博客，直接基于模板 20「深海收藏馆」（`templates/20-deep-sea-archive-2007`）改造：

- 固定 **1080px** 桌面外壳，IE 窗口栏、aqua 渐变面板、旧式导航和密集侧栏；
- 深海气泡、光束、水母与深蓝底；
- 小字号、访客计数器、88×31 徽章、Webring；
- 6 张 Frutiger Aero 壁纸定时轮换，也可以手动切换；
- 文章使用 Markdown 渲染，无后端。

- **作者**：陆仁贾PD
- **身份**：计算机科学与技术学生，喜欢探索计算机技术
- **技术**：HTML / CSS / 原生 JavaScript / Markdown
- **后端**：无
- **部署**：GitHub Pages、Cloudflare Pages 或任意静态托管

![博客首页](assets/img/preview-home.jpg)

![文章页](assets/img/preview-article.jpg)

## 本地预览

在 `myweb` 根目录运行：

```bash
npm start
```

打开 <http://127.0.0.1:4173/myblog/>。

也可以单独在 `myblog` 目录启动一个静态服务器：

```bash
python -m http.server 8080
```

打开 <http://127.0.0.1:8080>。

## 页面

| 文件 | 作用 |
|---|---|
| `index.html` | 首页：最新文章、站点介绍 |
| `posts.html` | 文章列表：全站搜索、按文件夹分组 |
| `article.html?path=<相对路径>` | 文章页：按文件路径定位，Markdown 渲染、目录、上一篇/下一篇 |
| `about.html` | 关于页外壳；正文由 `pages/about.md` 渲染 |
| `404.html` | 404 页面 |
| `posts/posts.json` | 由脚本生成的 Markdown 文章索引 |
| `posts/<目录>/*.md` | Markdown 文章正文，元数据写在 frontmatter |
| `pages/about.md` | 关于页正文，与文章目录分开维护 |

## 目录结构

```text
myblog/
├─ index.html
├─ posts.html
├─ article.html
├─ about.html
├─ 404.html
├─ POSTS.md            # 文章更新指南
├─ package.json        # build:posts / watch:posts
├─ .nojekyll
├─ assets/
│  ├─ css/
│  │  ├─ base.css       # 共享重置
│  │  ├─ oldweb.css     # 旧网组件：计数器、徽章、Webring
│  │  ├─ aero-old.css   # 模板 20 的 Aero 旧网页面板系统
│  │  ├─ style.css      # 从模板 20 复制的深海皮肤
│  │  └─ blog.css       # 本博客的布局、文章、侧栏、背景条
│  ├─ img/favicon.svg
│  └─ js/
│     ├─ aero-old.js   # 模板 20 的气泡生成
│     ├─ app.js        # 背景轮播、背景状态、页脚年份
│     ├─ markdown.js   # 轻量 Markdown 渲染器
│     └─ blog.js       # 文章目录、归档、文章页、关于页渲染
├─ posts/
│  ├─ posts.json       # 由 scripts/build-posts.mjs 生成
│  ├─ docker/
│  │  └─ docker-commands.md
│  └─ 408考试/
│     └─ 2015-exam.md
├─ pages/
│  ├─ about.md         # 关于页正文，与文章分开
│  └─ site.json        # 窗口栏、kicker、副标题、H1、跑马灯、介绍、版权
├─ scripts/
│  ├─ build-posts.mjs  # 递归扫描 Markdown 并生成文章索引
│  └─ watch-posts.mjs  # 监听文章和子目录，自动重建索引
└─ images/
   ├─ avatar-480.jpg
   ├─ bg-1.jpg ... bg-6.jpg
   └─ 1.jpg ... 6.jpg, avatar.jpg   # 原始图片
```

## 新增一篇文章

### 1. 新建 Markdown

更完整的操作步骤见根目录的 [POSTS.md](POSTS.md)。

在目标文件夹下新建文件，例如 `posts/docker/docker-commands.md`。文件夹只负责组织文件，不会生成额外的分类配置；中文文件名也可以，但正式部署更推荐 ASCII 文件名。

在文件顶部写 frontmatter：

```markdown
---
title: Docker 常用指令
slug: docker-commands
reading: 8
accent: "#5ce1e6"
cover: "</>"
---

# Docker 常用指令

正文从这里开始。
```

### 2. 生成文章索引

在 `myweb` 根目录运行：

```bash
npm run build:posts
```

脚本会递归扫描 `posts/**/*.md`，生成 `posts/posts.json`，并把相对目录写入 `folder`。以后新增文章只需要改 Markdown，不需要手动维护 JSON。

博客仓库根目录（`myblog/`）直接运行上面的命令即可。外层模板目录的 `npm start` 会先执行一次构建；两者不要混用。

开发时如果想保存 Markdown 后自动重建索引，另开一个终端运行：

```bash
npm run watch:posts
```

这个进程递归监听 `posts/**/*.md`，不会重启服务器。刷新浏览器即可看到新文章。

字段说明：

| 字段 | 说明 |
|---|---|
| `title` | 文章标题；不写时取第一个 `#` 标题 |
| `date` | 可选；不写时取该文件第一次 Git 提交日期，未提交则用构建当天 |
| `slug` | 可选别名，用于兼容旧的 `?post=` 链接；文章详情默认按文件路径定位 |
| `reading` | 预计阅读时间，单位分钟；不写时按字数估算 |
| `accent` | 文章封面的强调色 |
| `cover` | 封面上的大号代码符号 |

`posts.json` 现在是生成产物，不要手改；改完 Markdown 后重新运行脚本即可。刷新页面能看到新文章。

## 站点文案

站点级文案统一放在 `pages/site.json`：

```json
{
  "name": "陆仁贾PD",
  "text": "右侧栏的自我介绍",
  "marquee": "全站跑马灯文案",
  "copyright": "页脚版权",
  "windowTitle": {
    "home": "首页窗口栏标题",
    "posts": "归档页窗口栏标题",
    "article": "文章页窗口栏标题",
    "about": "关于页窗口栏标题",
    "404": "404 页窗口栏标题"
  },
  "kicker": {
    "home": "首页 kicker",
    "posts": "归档页 kicker",
    "article": "文章页 kicker",
    "about": "关于页 kicker",
    "404": "404 页 kicker"
  },
  "subtitle": {
    "home": "",
    "posts": "",
    "article": "文章页副标题",
    "about": "",
    "404": "404 页副标题"
  }
}
```

- 窗口栏标题、kicker 和副标题按页面键维护；
- H1 使用 `name`；
- 跑马灯使用 `marquee`；
- 右侧栏标题、正文和页脚版权也来自同一份文件；
- `app.js` 按 `body[data-page]` 自动填充，不需要改各页 HTML。

## 全站搜索

所有页面导航下方都有搜索框：

- 在首页、文章页、关于页、404 页输入关键词后提交，会跳到 `posts.html?q=关键词`；
- 在归档页输入时会直接实时筛选，不需要刷新；
- 搜索范围是文章标题和所在文件夹。

页面不显示文章数量、文件夹数量、加载占位或空结果提示。

## 目录组织

文件夹只负责组织文件，不会生成分类配置：

```text
posts/
├─ docker/
│  └─ docker-commands.md
└─ exam/
   └─ 2015-exam.md
```

- 归档页默认只显示文件夹名称，例如 `docker`、`408考试`，名称不带 `/`；
- 点击文件夹后才进入文章列表，避免一次显示太多文章；
- 直接放在 `posts/` 根目录的文章显示在归档页的“根目录”下；
- 搜索仍然可用，会跨文件夹查找标题；
- 文章 URL 使用相对文件路径，例如 `article.html?path=docker/docker-commands.md`；
- 旧的 `article.html?post=slug` 仍然兼容，会自动切换到路径 URL；
- 支持多层目录，例如 `posts/cs/network/tcp.md`；
- 不需要 `columns.json`，也没有分类筛选或分类徽章；
- 文件夹改名或移动后，监听脚本会重建索引，归档页刷新即可。

## Markdown 支持范围

这是为博客内容写的小型渲染器，不追求完整的 CommonMark：

- 标题 `##` / `###`
- 段落、粗体、斜体、删除线
- 有序 / 无序列表、任务列表 `- [x]`
- 引用 `>`
- 围栏代码块 ` ```语言 `，带轻量语法高亮（Python / JavaScript / Bash / CSS / JSON / HTML）
- 行内代码
- 链接、图片
- 表格
- 分隔线

不支持原始 HTML、脚注、数学公式和嵌套列表。文章里的 HTML 会被转义显示，不会执行。

图片使用标准 Markdown：`![说明](图片地址)`。渲染器会给图片加 `referrerpolicy="no-referrer"`，避免 Gitee 等图床把带 Referer 的请求拦成占位图；如果源站直接 404，只能重新上传或换图。

## 背景切换

`images/` 中有 6 张背景图。页面会：

- 每 **9 秒**自动切换一次；
- 顶部的「壁纸」条提供圆点、上一张、暂停/继续、下一张；
- 手机端自动换行，仍然保持同一套控制；
- 记住上次停留的背景（`localStorage`）；
- 当系统开启“减少动态效果”时，默认暂停自动轮播；
- 页面切到后台时暂停计时；
- 背景气泡持续上浮，鼠标靠近时会以鼠标位置为中心向四周散开。

背景配置在 `assets/js/app.js` 的 `backgrounds` 数组：

```js
const backgrounds = [
  { src: "images/bg-1.jpg" },
  // ...
];
```

壁纸不设置昵称，页面只显示 `01 / 06` 这样的编号和缩略圆点。替换图片时保持文件名或同步修改这里即可。原始大图保留在 `images/1.jpg`—`6.jpg`；页面实际加载的是压缩后的 `bg-*.jpg`（约 2MB 总量）。

## 关于页

关于页正文单独放在 `pages/about.md`，不放进 `posts/`，也不参与文章归档。

- `about.html` 只保留页面外壳、侧栏和 Markdown 容器；
- 正文按 `##` 分类维护，例如“现在在做什么”“这个博客”“技术栈与兴趣”“联系与进度”；
- 修改后刷新页面即可，不需要改 HTML，也不需要构建。

## 自定义

- **站点文案**：修改 `pages/site.json`，统一维护窗口栏、kicker、副标题、H1、跑马灯、介绍和版权。
- **关于页正文**：只修改 `pages/about.md`，不要放进 `posts/`；页面会直接渲染这份 Markdown。
- **头像**：替换 `images/avatar-480.jpg`，并保留文件名；原始头像为 `images/avatar.jpg`。
- **联系信息**：把 `pages/about.md` 里的 GitHub 和邮箱替换成你的真实地址。
- **宽度与字号**：`assets/css/blog.css` 末尾的 Readability pass 统一控制 1080px 外壳、侧栏宽度、字号和面板透明度。
- **配色**：修改 `assets/css/style.css` 顶部的深海颜色变量，以及 `assets/css/blog.css` 里的博客主题色。
- **网站标题 / 描述**：修改各页面 `<title>` 和 `<meta name="description">`。

## 部署到 GitHub Pages

1. 新建一个 GitHub 仓库，例如 `myblog`。
2. 把 `myblog/` 里的全部文件推送到仓库根目录。
3. 在仓库 **Settings → Pages** 中选择 `Deploy from a branch`，分支 `main`，目录 `/ (root)`。
4. 等待构建完成，访问 `https://<username>.github.io/myblog/`。

已经包含：

- `.nojekyll`：跳过 Jekyll 处理；
- 所有路径均为相对路径，支持部署在子目录；
- 没有构建步骤、没有 Node 依赖、没有服务端。

如果使用自定义域名，在仓库根目录添加 `CNAME` 文件并配置 DNS。

## 说明

- 所有文章内容为示例文章，人物、邮箱、GitHub 用户名和项目均为占位信息，发布前请替换成你的真实资料。
- 头像与背景图片由站点所有者提供；头像中的角色版权归原作者所有，请仅在合适范围内使用。
- 文章在浏览器端渲染，因此禁用 JavaScript 时文章列表和正文不会显示。
- 推荐使用近两年的 Chrome / Edge / Firefox / Safari。
