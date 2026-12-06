# 文章更新指南

这是博客仓库根目录的文章维护说明。

## 1. 新建文章

在 `posts/` 下按文件夹组织 Markdown：

```text
posts/
├─ docker/
│  └─ docker-commands.md
├─ 408考试/
│  └─ 2015-exam.md
└─ 你的文件夹/
   └─ 你的文章.md
```

文件名建议使用 ASCII、数字和连字符，例如：

```text
posts/linux/terminal-tools.md
```

中文文件名也能正常访问，但部署到不同平台时 ASCII 文件名更稳。

## 2. Frontmatter

文章顶部写：

```md
---
title: 文章标题
slug: optional-slug
reading: 8
accent: "#5ce1e6"
cover: "</>"
---

正文从这里开始。
```

- `title`：必填，文章标题
- `slug`：可选，仅用于兼容旧的 `?post=` 链接；新链接按文件路径定位
- `reading`：可选，预计阅读分钟数
- `accent`：可选，封面强调色
- `cover`：可选，封面符号
- 不需要 `excerpt`、标签或分类配置

## 3. 日期

日期不需要手动维护。

- 如果 frontmatter 写了 `date`，以它为准；
- 否则读取该文件在 Git 中第一次提交的日期；
- 如果文件还没有提交，则使用构建当天。

所以正常流程是：写文章 → 构建 → 提交并推送。Git 会把提交日期作为文章日期。

## 4. 构建索引

在博客仓库根目录运行：

```bash
npm run build:posts
```

会重新生成：

```text
posts/posts.json
```

不要手动编辑 `posts.json`。

写作过程中可以另开终端运行：

```bash
npm run watch:posts
```

保存 Markdown 后会自动重建索引。

## 5. 提交并发布

```bash
git add -A
git commit -m "post: 文章标题"
git push
```

GitHub Pages 会自动重新部署。

## 6. 路径规则

- 文件夹决定归档页中的分组，不会产生额外的“分类配置”
- 文章详情 URL 使用相对路径：

```text
article.html?path=你的文件夹/你的文章.md
```

- 图片建议放在 `images/` 下，并在 Markdown 中写站点根相对路径：

```md
![说明](images/posts/example.png)
```

不要写 `./example.png`，它会按根目录解析。
