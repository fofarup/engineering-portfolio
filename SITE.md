# 作品网站维护

[线上首页](https://fofarup.github.io/engineering-portfolio/) 由本仓库 `main` 分支下的 `docs/` 直接发布。静态页面、字体、图片和视频都在这个目录里。离线浏览时，保留目录结构，打开 `docs/index.html`。访问 GitHub 工程和原片下载链接需要联网。

## 新增一件作品

1. 在 [projects.mjs](projects.mjs) 的 `projects` 数组里增加一条记录。可参照 `pov` 的图文结构，视频项目参照 `car`。`id` 用作图片前缀，`slug` 决定分享地址。保留已发布项目的 `slug`，旧链接就能继续使用。
2. 把封面放在 `docs/media/<id>-cover.webp`，建议 1200 × 744。`gallery` 每项填图片名和图注，图片名省略扩展名。视频用网页可播放的 H.264 MP4，文件名对应 `<movie.file>-demo.mp4`，章节起点按秒递增。
3. 填好个人职责、技术难点、实现过程和可查阅的项目材料。团队奖项写入 `event` 和 `award`，个人分工写入 `role` 和 `blocks`。只有一篇笔记或一个小实验时，也可以只加在 `shelf`。
4. 在仓库根目录运行下列命令。本站使用 Node.js 内置模块，无须安装第三方包。

```sh
node scripts/build.mjs
node scripts/check.mjs
node scripts/preview.mjs
```

在 [本地预览](http://127.0.0.1:8428/) 核对电脑和手机宽度下的图文，试播视频并跳转章节。`check.mjs` 检查站内路径、锚点、图片、章节、奖项和站点地图。外部仓库及下载地址需要联网复核。

## 修改布局和发布

- HTML 模板在 [scripts/build.mjs](scripts/build.mjs)。样式和交互直接修改 [docs/style.css](docs/style.css) 与 [docs/site.js](docs/site.js)。重新生成会覆盖首页和项目 HTML。
- 纸纹、山水图和印章在 `docs/art/`。中文字体采用 [Zhi Mang Xing](docs/fonts/OFL-ZhiMangXing.txt) 和 [Noto Serif SC](docs/fonts/OFL-NotoSerifSC.txt) 的本地子集。新增字符可回退到系统字体。
- 将内容、媒体和构建后的 `docs/` 一起提交，同步更新 [仓库首页](README.md) 的导航。发布后在 GitHub Actions 查看 Pages 构建结果，并打开线上页面核对。需要回退时，对对应提交执行 `git revert` 并推送，保留后续提交记录。
