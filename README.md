# Anime Villa 3D

现代豪宅交互式微缩沙盘。写实建筑可视化，不是动漫卡通。

## 场景

- 100×100 分层正方形底座
- 双层极简住宅：石材翼、落地玻璃、悬挑屋面、二楼露台、屋顶露台
- 室内：客厅、厨房餐厅、楼梯、主卧、次卧、卫生间、健身房
- 庭院：泳池（水面波动）、按摩浴缸、篮球场、BBQ、花园、户外沙发
- 车库与两辆车：金属红跑车、珍珠色 SUV
- 白天 / 黄昏 / 夜晚平滑切换
- 点选区域飞入镜头；室内模式隐藏前立面和屋顶

## 操作

左键旋转，滚轮缩放，右键平移。左侧导航切换区域和环境，右侧面板可关闭。

## 运行

需要 Node.js 22+。

```bash
npm install
npm run dev
```

Windows 可双击 `start.bat`，会安装依赖并启动开发服务器。

## 不能做成单个 HTML 的原因

这个应用跑在 TanStack Start 上，页面、路由和预览都依赖开发服务器打包后的模块。Three.js 场景本身不访问外网模型，但运行时仍要由本地服务器把脚本发给浏览器。双击一个 HTML 文件无法带上这套服务端壳，所以没有假装交付 `dist/index.html` 单文件版。

## 目录

```text
src/villa/materials.ts    材质与水面
src/villa/props.ts        门窗、车、树、家具
src/villa/buildScene.ts   建筑、庭院、车库
src/villa/world.ts        相机、光照、环境
src/components/VillaShell.tsx
src/routes/index.tsx
```
