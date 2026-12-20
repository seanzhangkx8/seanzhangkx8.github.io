# Sean Zhang · 杭州西湖

React + TypeScript + Vite 个人主页。使用 Node.js 24，运行 `npm ci` 和 `npm run dev` 即可本地浏览。`npm run build` 执行类型检查并生成 `dist/`。现有 GitHub Actions 工作流负责将主分支构建到 GitHub Pages。

## 内容和互动

- 个人介绍、论文、经历和照片在 [Portfolio.tsx](src/components/Portfolio.tsx)，社交链接在 [Socials.tsx](src/components/Socials.tsx)。
- 点雷峰塔切换昼夜，点船读诗，点湖面看锦鲤，点猫有提示。音乐由 Web Audio 在本机合成，默认静音。
- [Lake.tsx](src/components/Lake.tsx) 使用 [public/lake](public/lake) 里的横竖屏昼夜插画。左下角时间为杭州当地时间，昼夜主题由访客自行选择。
- 诗文与逐句英文释义保留在 [src/data](src/data)，每首诗内附出处。

## 启用访客足迹

未配置服务时，地球只在本机按浏览器时区估算当前访问地区。可以手动调整，不会上传选择或写入公共数据。无法读取时区时等待用户选择。共享服务不可用时也会明确显示本机模式。

GitHub Pages 托管静态页面。跨访客累计由 [visits/worker.js](visits/worker.js) 和一个 SQLite Durable Object 完成。无需另建数据库。

1. 在项目根目录运行 `npx wrangler@4 deploy --config visits/wrangler.toml`，按提示登录 Cloudflare。记录返回的 Worker HTTPS 根地址。
2. 打开 GitHub 仓库的 Settings → Secrets and variables → Actions → Variables，新增仓库变量 `VITE_VISITS_URL`，值为上一步的根地址。该变量会公开写入前端，请只填地址，勿填令牌或密码。
3. 在 Actions 中重新运行 **Deploy site to GitHub Pages** 工作流，或在下次主分支发布时生效。打开网站并点击地球，列表应显示按地区汇总的次数。更改网站域名后，同步修改 [wrangler.toml](visits/wrangler.toml) 中的 `ALLOWED_ORIGINS` 并重新部署 Worker。

Worker 读取边缘网络提供的 [国家或地区代码](https://developers.cloudflare.com/workers/runtime-apis/request/#incomingrequestcfproperties)。每次页面加载发一个空的 POST，数据库仅保存地区代码与累计浏览次数。重新加载会增加次数，站内跳转不重复计数。访问量不等于独立访客人数，代理、自动程序和网络出口可能影响结果。圆点位于各地区的代表位置。应用不请求 GPS，也不把 IP、设备标识或个人访问时间写入数据库。平台本身仍会处理网络请求。

在项目根目录运行 `node --test visits/worker.test.js` 验证计数、来源限制和未知地区处理。部署方式参见 [Cloudflare Durable Objects 文档](https://developers.cloudflare.com/durable-objects/get-started/)。

## 素材

- 像素字体为 [缝合像素字体](https://github.com/TakWolf/fusion-pixel-font) 12px 简体中文比例版的网页子集，保留[字体授权](public/fonts/LICENSES.txt)。添加的字符如不在子集内，会使用系统字体。
- 地球的 [陆地数据](src/data/land.json) 来自 [Natural Earth / world-atlas](https://github.com/topojson/world-atlas) 的 land-110m，按每度两格保存横向区间，附[许可证](public/lake/world-atlas-LICENSE.txt)。[地区表](src/data/regions.json) 使用公开的 IANA tzdb 2026c zone.tab，部分地区采用手动调整的代表坐标。
