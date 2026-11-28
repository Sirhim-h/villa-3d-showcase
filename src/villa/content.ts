export type Vec3 = [number, number, number];

export type ZoneInfo = {
  id: string;
  tag: string;
  title: string;
  desc: string;
  specs: [string, string][];
  cam: Vec3;
  tgt: Vec3;
  interior?: boolean;
};

export const ZONES: Record<string, ZoneInfo> = {
  overview: {
    id: "overview",
    tag: "总览",
    title: "现代豪宅微缩沙盘",
    desc: "正方形底座上的双层极简住宅。石材翼、落地玻璃客厅、悬挑屋顶与前庭、泳池、车库在同一张总图里。",
    specs: [
      ["底座", "100 × 100"],
      ["建筑", "两层 · 悬挑屋面"],
      ["庭院", "泳池 / 球场 / 花园 / BBQ"],
    ],
    cam: [32, 16, 34],
    tgt: [1, 4.2, -1],
  },
  floor1: {
    id: "floor1",
    tag: "建筑",
    title: "一楼",
    desc: "入口门廊、客厅、开放厨房与餐厅。前立面打开后可以看到层高、楼板和楼梯。",
    specs: [
      ["层高", "3.3 m"],
      ["客厅", "整幅玻璃"],
      ["厨房", "中岛 + 餐厅"],
    ],
    cam: [8, 6, 18],
    tgt: [1, 1.6, -2],
    interior: true,
  },
  floor2: {
    id: "floor2",
    tag: "建筑",
    title: "二楼",
    desc: "主卧在石材翼内，次卧与健身房朝向露台。屋顶拿掉后，房间关系仍然留在楼板上。",
    specs: [
      ["主卧", "石材翼"],
      ["健身房", "东侧"],
      ["露台", "玻璃栏杆"],
    ],
    cam: [6, 11, 20],
    tgt: [1, 5.2, -2],
    interior: true,
  },
  living: {
    id: "living",
    tag: "室内",
    title: "客厅",
    desc: "沙发组对着石材电视墙，茶几与地毯落在橡木地板上，南侧是整幅落地玻璃。",
    specs: [
      ["沙发", "三人 + 单椅"],
      ["影音", "电视墙"],
      ["地面", "橡木"],
    ],
    cam: [2, 4.2, 16],
    tgt: [0.5, 1.4, -1],
    interior: true,
  },
  kitchen: {
    id: "kitchen",
    tag: "室内",
    title: "厨房与餐厅",
    desc: "沿背墙的橱柜、石材中岛，旁边是六人餐桌。",
    specs: [
      ["橱柜", "到顶"],
      ["中岛", "石材台面"],
      ["餐厅", "六人桌"],
    ],
    cam: [14, 5.5, 12],
    tgt: [7, 1.5, -4],
    interior: true,
  },
  bedroom: {
    id: "bedroom",
    tag: "室内",
    title: "主卧室",
    desc: "二楼西翼主卧：床、床头柜、整面衣柜，外侧通向露台。",
    specs: [
      ["床", "双人"],
      ["收纳", "衣柜"],
      ["朝向", "南侧露台"],
    ],
    cam: [-6, 8.5, 16],
    tgt: [-8, 5.2, -2],
    interior: true,
  },
  gym: {
    id: "gym",
    tag: "室内",
    title: "健身房",
    desc: "二楼东侧：两台跑步机、哑铃架、卧推凳和瑜伽垫，朝向庭院。",
    specs: [
      ["有氧", "跑步机 × 2"],
      ["力量", "哑铃架 · 卧推"],
      ["地面", "橡胶垫"],
    ],
    cam: [16, 9, 14],
    tgt: [8, 5.2, -3],
    interior: true,
  },
  rooftop: {
    id: "rooftop",
    tag: "建筑",
    title: "屋顶露台",
    desc: "深色屋面板之上留出木平台、玻璃栏杆和两只种植箱。楼梯间突出屋面，打断平板轮廓。",
    specs: [
      ["屋面", "深灰石板"],
      ["露台", "木平台"],
      ["栏杆", "玻璃 + 金属"],
    ],
    cam: [18, 18, 22],
    tgt: [2, 8, -2],
  },
  pool: {
    id: "pool",
    tag: "庭院",
    title: "游泳池",
    desc: "下沉池体、浅色池底、入水台阶和波动水面。池畔是躺椅和遮阳伞。",
    specs: [
      ["水面", "波纹"],
      ["池岸", "石材铺装"],
      ["家具", "躺椅 · 伞"],
    ],
    cam: [-42, 16, 20],
    tgt: [-28, 1, 2],
  },
  jacuzzi: {
    id: "jacuzzi",
    tag: "庭院",
    title: "按摩浴缸",
    desc: "泳池北侧的圆形水疗池，独立池沿、水面和四只喷口。",
    specs: [
      ["形式", "圆形"],
      ["喷口", "四只"],
      ["位置", "泳池北侧"],
    ],
    cam: [-36, 10, 22],
    tgt: [-28, 0.8, 12],
  },
  court: {
    id: "court",
    tag: "庭院",
    title: "篮球场",
    desc: "半场：边线、罚球区、三分弧、玻璃篮板和篮网，场边有围网。",
    specs: [
      ["场地", "半场"],
      ["篮架", "玻璃篮板"],
      ["围护", "金属围网"],
    ],
    cam: [-8, 16, -18],
    tgt: [-18, 1.2, -36],
  },
  bbq: {
    id: "bbq",
    tag: "庭院",
    title: "BBQ",
    desc: "木格栅凉棚下的石材烧烤台、六人餐桌和吊灯。",
    specs: [
      ["炉具", "石岛 + 钢罩"],
      ["餐桌", "六人"],
      ["遮阳", "木格栅"],
    ],
    cam: [28, 12, 28],
    tgt: [16, 1.4, 16],
  },
  garden: {
    id: "garden",
    tag: "庭院",
    title: "花园",
    desc: "圆冠、松形和细干乔木混植，花坛、绿篱、景石和庭院灯围合前院。",
    specs: [
      ["乔木", "三种树形"],
      ["花坛", "木框"],
      ["边界", "绿篱"],
    ],
    cam: [-8, 18, 42],
    tgt: [-2, 1, 18],
  },
  lounge: {
    id: "lounge",
    tag: "庭院",
    title: "户外休闲",
    desc: "前院木平台上的户外沙发、茶几和遮阳伞。",
    specs: [
      ["沙发", "L 形"],
      ["茶几", "石材"],
      ["遮阳", "圆伞"],
    ],
    cam: [12, 8, 32],
    tgt: [2, 1, 20],
  },
  garage: {
    id: "garage",
    tag: "车库",
    title: "车库",
    desc: "与主宅同一屋面语言。卷帘门抬起，能看到环氧地面、工具柜和顶灯。",
    specs: [
      ["门", "分段卷帘，半开"],
      ["地面", "深色环氧"],
      ["内部", "工具柜 · 顶灯"],
    ],
    cam: [48, 12, 8],
    tgt: [33, 2, -6],
  },
  supercar: {
    id: "supercar",
    tag: "车库",
    title: "豪华跑车",
    desc: "低趴楔形车身、深色玻璃座舱、五辐轮毂、灯组和尾翼。停在车库前的展示位。",
    specs: [
      ["车型", "双门"],
      ["漆面", "金属赭红"],
      ["轮毂", "五辐"],
    ],
    cam: [26, 4.5, 22],
    tgt: [30, 0.8, 13],
  },
  suv: {
    id: "suv",
    tag: "车库",
    title: "SUV",
    desc: "高车身、深色玻璃、行李架和更大的轮拱，与跑车并排。",
    specs: [
      ["车型", "SUV"],
      ["漆面", "珍珠白"],
      ["车顶", "行李架"],
    ],
    cam: [42, 5, 22],
    tgt: [37, 1, 13],
  },
  "view-front": {
    id: "view-front",
    tag: "视角",
    title: "正面",
    desc: "南立面：门廊、石材翼和玻璃客厅。",
    specs: [["观察", "入口与玻璃"]],
    cam: [1, 6.2, 26],
    tgt: [1, 4.4, -2],
  },
  "view-back": {
    id: "view-back",
    tag: "视角",
    title: "背面",
    desc: "北立面与篮球场的关系。",
    specs: [["观察", "背立面完整"]],
    cam: [2, 10, -46],
    tgt: [0, 4, -4],
  },
  "view-left": {
    id: "view-left",
    tag: "视角",
    title: "左侧",
    desc: "西侧石材翼与泳池。",
    specs: [["观察", "侧向层次"]],
    cam: [-46, 12, 0],
    tgt: [-2, 4, -2],
  },
  "view-right": {
    id: "view-right",
    tag: "视角",
    title: "右侧",
    desc: "东侧与车库、车道的衔接。",
    specs: [["观察", "车库关系"]],
    cam: [50, 12, 4],
    tgt: [4, 3, -2],
  },
  "view-top": {
    id: "view-top",
    tag: "视角",
    title: "顶部",
    desc: "屋顶平面、露台和庭院总图。",
    specs: [["观察", "屋面完整"]],
    cam: [0.4, 72, 0.4],
    tgt: [0, 0, 0],
  },
};

export const NAV: { title: string; items: { id: string; label: string; icon: string }[] }[] = [
  { title: "总览", items: [{ id: "overview", label: "总览全景", icon: "home" }] },
  {
    title: "建筑",
    items: [
      { id: "floor1", label: "一楼", icon: "layers" },
      { id: "floor2", label: "二楼", icon: "building" },
      { id: "living", label: "客厅", icon: "sofa" },
      { id: "kitchen", label: "厨房", icon: "kitchen" },
      { id: "bedroom", label: "卧室", icon: "bed" },
      { id: "gym", label: "健身房", icon: "gym" },
      { id: "rooftop", label: "屋顶露台", icon: "roof" },
    ],
  },
  {
    title: "庭院",
    items: [
      { id: "pool", label: "游泳池", icon: "pool" },
      { id: "jacuzzi", label: "按摩浴缸", icon: "bath" },
      { id: "court", label: "篮球场", icon: "court" },
      { id: "bbq", label: "BBQ 烧烤区", icon: "bbq" },
      { id: "garden", label: "花园", icon: "trees" },
      { id: "lounge", label: "户外休闲区", icon: "lounge" },
    ],
  },
  {
    title: "车库",
    items: [
      { id: "garage", label: "车库", icon: "garage" },
      { id: "supercar", label: "豪华跑车", icon: "car" },
      { id: "suv", label: "SUV", icon: "suv" },
    ],
  },
  {
    title: "视角",
    items: [
      { id: "view-front", label: "正面", icon: "eye" },
      { id: "view-back", label: "背面", icon: "eye" },
      { id: "view-left", label: "左侧", icon: "eye" },
      { id: "view-right", label: "右侧", icon: "eye" },
      { id: "view-top", label: "顶部", icon: "eye" },
    ],
  },
];

export const ENVS = [
  { id: "day", label: "白天", icon: "sun" },
  { id: "dusk", label: "黄昏", icon: "sunset" },
  { id: "night", label: "夜晚", icon: "moon" },
] as const;

export type EnvName = (typeof ENVS)[number]["id"];
